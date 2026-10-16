import type { DomainSlug, LearningDecision } from '@lpa/contracts';
import { pythonPack, seedContent } from '@lpa/content';
import { CurriculumGraph } from '@lpa/curriculum';
import { DEFAULT_DECISION_POLICY, DecisionEngine } from '@lpa/intelligence';
import { LearnerStateService } from '@lpa/learner-state';
import { UnitOfWork, inMemoryDataStoreFactory, type DataStore } from '@lpa/persistence';
import { fixedClock, newId, sequenceRandomHex, type IdPrefix } from '@lpa/shared-kernel';
import { FIXTURE_INSTANT, testDeps } from '@lpa/test-support';
import { beforeEach, describe, expect, it } from 'vitest';

import { LearningFlowService } from './activity-service.js';
import { buildDomainPlan } from './plan.js';

/**
 * The closed loop, end to end and without a model.
 *
 * `enroll → decide → activity → answer → evidence → state → decide again`
 *
 * These tests assert the properties the architecture actually promises: state
 * moves only through evidence, the decision changes as evidence accumulates, a
 * blocked prerequisite is remediated rather than skipped, the teaching-loop state
 * machine only walks legal transitions, and the policy can hold.
 */

const LEARNER = 'lrn_learning-flow-test';
const PYTHON: DomainSlug = 'python';

interface Harness {
  readonly service: LearningFlowService;
  readonly store: DataStore;
  readonly stateService: LearnerStateService;
  readonly engine: DecisionEngine;
  readonly idGenerator: (prefix: IdPrefix) => string;
  now(): Date;
  decide(domainSlug: DomainSlug): Promise<LearningDecision>;
}

async function harness(): Promise<Harness> {
  const store = await inMemoryDataStoreFactory().connect();
  await seedContent(store);
  const unitOfWork = new UnitOfWork({ store });
  const deps = testDeps();
  const clock = fixedClock(FIXTURE_INSTANT);
  const policyVersion = DEFAULT_DECISION_POLICY.policy_version;
  const stateService = new LearnerStateService({
    store,
    unitOfWork,
    clock,
    idGenerator: deps.idGenerator,
    policyVersion,
  });
  const engine = new DecisionEngine({ idGenerator: deps.idGenerator });
  const service = new LearningFlowService({
    store,
    unitOfWork,
    stateService,
    clock,
    idGenerator: deps.idGenerator,
    policyVersion,
  });

  const decide = async (domainSlug: DomainSlug): Promise<LearningDecision> => {
    let state = await stateService.getState(LEARNER);
    if (!state.ok) {
      const enrolled = await service.enroll({
        learner_id: LEARNER,
        domain_slug: domainSlug,
        now: new Date(FIXTURE_INSTANT),
      });
      if (!enrolled.ok) throw new Error(`enrollment failed: ${enrolled.error.message}`);
      state = { ok: true, value: enrolled.value.state };
    }
    const context = await service.decisionContext(LEARNER, domainSlug);
    const decided = engine.decide({
      learnerId: LEARNER,
      state: state.value,
      now: clock.now(),
      domainSlug,
      recentEvidence: context.recentEvidence,
      aspectsBySkill: context.aspectsBySkill,
      repeatedFailures: context.repeatedFailures,
      prerequisiteStatusBySkill: context.prerequisiteStatusBySkill,
      remediationServed: context.remediationServed,
    });
    if (!decided.ok) throw new Error(`decision failed: ${decided.error.message}`);
    await unitOfWork.run(async (tx) => {
      await tx.store.decisions.save(decided.value.decision);
    });
    return decided.value.decision;
  };

  return {
    service,
    store,
    stateService,
    engine,
    idGenerator: deps.idGenerator,
    now: () => clock.now(),
    decide,
  };
}

/** Enrolls and returns the state, so `decide` never runs against missing state. */
async function bootstrap(service: LearningFlowService, domainSlug: DomainSlug) {
  const enrolled = await service.enroll({
    learner_id: LEARNER,
    domain_slug: domainSlug,
    now: new Date(FIXTURE_INSTANT),
  });
  if (!enrolled.ok) throw new Error(`enrollment failed: ${enrolled.error.message}`);
  return enrolled.value.state;
}

/** Starts the activity a decision calls for, throwing on an unexpected failure. */
async function start(h: Harness, decision: LearningDecision) {
  const started = await h.service.startActivity({
    learner_id: LEARNER,
    decision_id: decision.decision_id,
    now: h.now(),
  });
  if (!started.ok) throw new Error(`start failed: ${started.error.message}`);
  return started.value;
}

/** Answers the served activity, choosing the accepted response for a question. */
async function answer(h: Harness, started: Extract<Awaited<ReturnType<LearningFlowService['startActivity']>>, { ok: true }>['value'], response: string) {
  if (started.kind !== 'started') throw new Error('activity is not answerable');
  return h.service.submitAnswer({
    learner_id: LEARNER,
    activity_id: started.started.activity_id,
    response,
    now: h.now(),
  });
}

describe('learning flow', () => {
  let h: Harness;
  beforeEach(async () => {
    h = await harness();
  });

  it('creates state on enrollment and is idempotent afterwards', async () => {
    const first = await h.service.enroll({
      learner_id: LEARNER,
      domain_slug: PYTHON,
      now: h.now(),
      goal_statement: 'Write a first script',
    });
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    expect(first.value.created).toBe(true);
    expect(first.value.state.goals[0]?.statement).toBe('Write a first script');
    expect(first.value.state.domains[PYTHON]?.skills).toEqual({});
    // The plan covers every unit of the Python pack, however many the pack declares.
    expect(first.value.plan.units.length).toBe(pythonPack.units.length);
    expect(first.value.plan.prerequisite_status_by_skill['skl_py-variables']).toBe('blocked');
    expect(first.value.plan.prerequisite_status_by_skill['skl_py-values']).toBe('not_applicable');

    const second = await h.service.enroll({ learner_id: LEARNER, domain_slug: PYTHON, now: h.now() });
    expect(second.ok).toBe(true);
    if (!second.ok) return;
    expect(second.value.created).toBe(false);
    expect(second.value.state.snapshot_version).toBe(first.value.state.snapshot_version);
  });

  it('starts with an assessment decision when nothing is known', async () => {
    await bootstrap(h.service, PYTHON);
    const decision = await h.decide(PYTHON);

    expect(decision.action_type).toBe('assessment');
    expect(decision.target_skill_id).toBeNull();
    expect(decision.provenance.method).toBe('deterministic');

    const outcome = await start(h, decision);
    expect(outcome.kind).toBe('started');
    if (outcome.kind !== 'started') return;

    const { context, presentation } = outcome.started;
    expect(context.unit_id).toBe('unt_py-values');
    expect(context.skill_id).toBe('skl_py-values');
    expect(presentation.kind).toBe('question');
    expect(context.target_rule).toBe('D1.decision_target');
  });

  it('moves state only through evidence and never on starting an activity', async () => {
    await bootstrap(h.service, PYTHON);
    const decision = await h.decide(PYTHON);
    await start(h, decision);

    const before = await h.stateService.getState(LEARNER);
    expect(before.ok && before.value.domains[PYTHON]?.skills).toEqual({});
    expect(await h.store.evidence.listByLearner(LEARNER)).toEqual([]);
  });

  it('raises mastery on a correct answer and records the evidence', async () => {
    await bootstrap(h.service, PYTHON);
    const decision = await h.decide(PYTHON);
    const outcome = await start(h, decision);
    if (outcome.kind !== 'started') throw new Error('expected a started activity');

    const presentation = outcome.started.presentation;
    // Options are shuffled, so answer with the stored expected answer rather than the first option.
    const version = presentation.kind === 'question' ? await h.store.questions.getVersion(presentation.version_id) : undefined;
    const response = version?.expected_answer ?? 'float';
    const answered = await answer(h, outcome, response);
    expect(answered.ok).toBe(true);
    if (!answered.ok) return;

    expect(answered.value.feedback.correctness).toBe('correct');
    expect(answered.value.movement.previous_mastery).toBe(0);
    expect(answered.value.movement.mastery).toBeGreaterThan(0.5);
    expect(answered.value.movement.evidence_count).toBe(1);
    expect(answered.value.movement.trend).toBe('improving');
    // practice → observe → feedback → check → continue, all legal transitions.
    expect(answered.value.activity.stage).toBe('continue');
    expect(answered.value.activity.status).toBe('completed');
    expect(answered.value.activity.evidence_refs).toHaveLength(1);

    const evidence = await h.store.evidence.listByLearner(LEARNER);
    expect(evidence).toHaveLength(1);
    expect(evidence[0]?.observations[0]?.target_skill_id).toBe('skl_py-values');
    expect(evidence[0]?.activity_ref).toBe(outcome.started.activity_id);
  });

  it('gives deterministic feedback with a hint and adaptation on a wrong answer', async () => {
    await bootstrap(h.service, PYTHON);
    const decision = await h.decide(PYTHON);
    const outcome = await start(h, decision);
    if (outcome.kind !== 'started') throw new Error('expected a started activity');

    const answered = await answer(h, outcome, 'I do not know');
    expect(answered.ok).toBe(true);
    if (!answered.ok) return;

    expect(answered.value.feedback.correctness).toBe('incorrect');
    expect(answered.value.feedback.hint).not.toBeNull();
    expect(answered.value.feedback.expected_answer.length).toBeGreaterThan(0);
    // A failed check routes the loop to adaptation, not continuation.
    expect(answered.value.activity.stage).toBe('adapt');
    expect(answered.value.movement.mastery).toBe(0);
    expect(answered.value.movement.evidence_count).toBe(1);
  });

  it('counts repeated failures so the next decision re-models instead of re-explaining', async () => {
    await bootstrap(h.service, PYTHON);

    for (let attempt = 0; attempt < 2; attempt += 1) {
      const decision = await h.decide(PYTHON);
      const outcome = await start(h, decision);
      if (outcome.kind !== 'started') throw new Error('expected a started activity');
      const answered = await answer(h, outcome, 'no idea');
      expect(answered.ok).toBe(true);
    }

    const context = await h.service.decisionContext(LEARNER, PYTHON);
    expect(context.repeatedFailures['skl_py-values']).toBe(2);

    const decision = await h.decide(PYTHON);
    expect(decision.action_type).toBe('worked_example');
    expect(decision.rationale.some((reason) => reason.detail.includes('R4.regression_or_repeated_failure'))).toBe(
      true,
    );
  });

  it('serves the blocking prerequisite instead of skipping past an unproven foundation', async () => {
    await bootstrap(h.service, PYTHON);
    const decision = await h.decide(PYTHON);
    const outcome = await start(h, decision);
    if (outcome.kind !== 'started') throw new Error('expected a started activity');
    await answer(h, outcome, correctAnswerFor(h, outcome.started.presentation));

    // A decision that targets the *dependent* skill must not skip its gate.
    const targeted: LearningDecision = {
      ...decision,
      decision_id: h.idGenerator('dec'),
      target_skill_id: 'skl_py-variables',
      action_type: 'independent_practice',
    };
    await new UnitOfWork({ store: h.store }).run(async (tx) => {
      await tx.store.decisions.save(targeted);
    });

    const remediation = await start(h, targeted);
    expect(remediation.kind).toBe('started');
    if (remediation.kind !== 'started') return;

    expect(remediation.started.remediation).not.toBeNull();
    expect(remediation.started.context.target_rule).toBe('R1.prerequisite_blocked');
    expect(remediation.started.teaches_skill_id).toBe('skl_py-values');
    expect(remediation.started.remediation?.blocked_skill_id).toBe('skl_py-variables');
    // The blocker is only one answer along, so the served difficulty sits in the
    // practice band and the activity is a question, not re-reading theory.
    expect(remediation.started.presentation.kind).toBe('question');
  });

  it('passes the mastery gate after consistent evidence and advances the plan', async () => {
    await bootstrap(h.service, PYTHON);
    let completed = false;

    for (let attempt = 0; attempt < 8 && !completed; attempt += 1) {
      const decision = await h.decide(PYTHON);
      const outcome = await start(h, decision);
      if (outcome.kind === 'unavailable') {
        // The policy holds when nothing is urgent enough; the plan has not
        // advanced, so no amount of looping changes it.
        break;
      }
      const answered = await answer(h, outcome, correctAnswerFor(h, outcome.started.presentation));
      expect(answered.ok).toBe(true);
      if (!answered.ok) return;
      completed = answered.value.unit_completed;
      expect(answered.value.plan).not.toBeNull();
    }

    expect(completed).toBe(true);
    const plan = await h.service.plan(LEARNER, PYTHON);
    expect(plan.ok).toBe(true);
    if (!plan.ok) return;
    expect(plan.value.completed_unit_ids).toContain('unt_py-values');
    expect(plan.value.prerequisite_status_by_skill['skl_py-variables']).toBe('satisfied');
    expect(plan.value.prerequisite_status_by_skill['skl_py-conditionals']).toBe('blocked');
  });

  it('holds when nothing is urgent and reports it as a policy hold', async () => {
    await bootstrap(h.service, PYTHON);
    // Four consistent correct answers complete the first unit; afterwards the
    // remaining candidates sit below the policy floor, so the honest next action
    // is to hold rather than interrupt the learner without a reason (phase 01 §17).
    for (let attempt = 0; attempt < 4; attempt += 1) {
      const decision = await h.decide(PYTHON);
      const outcome = await start(h, decision);
      if (outcome.kind === 'unavailable') throw new Error('unexpected hold before the unit completed');
      const answered = await answer(h, outcome, correctAnswerFor(h, outcome.started.presentation));
      expect(answered.ok).toBe(true);
    }

    const plan = await h.service.plan(LEARNER, PYTHON);
    expect(plan.ok).toBe(true);
    if (!plan.ok) return;
    expect(plan.value.completed_unit_ids).toContain('unt_py-values');

    const held = await h.decide(PYTHON);
    expect(held.action_type).toBe('hold');

    const outcome = await start(h, held);
    expect(outcome.kind).toBe('unavailable');
    if (outcome.kind !== 'unavailable') return;
    expect(outcome.presentation.code).toBe('policy_hold');
  });

  it('re-serves the oldest item instead of dead-ending when a skill is exhausted', async () => {
    await bootstrap(h.service, PYTHON);
    const seen: string[] = [];

    // Fail items on the first skill until the pool is exhausted. Repeated
    // failures redirect the loop to a worked example (R4), which is material and
    // unanswerable, so those turns are skipped without recording anything; the
    // next assessment turn keeps rotating the same pool.
    for (let attempt = 0; attempt < 8; attempt += 1) {
      const decision = await h.decide(PYTHON);
      const outcome = await start(h, decision);
      if (outcome.kind === 'unavailable') {
        expect(outcome.presentation.code).not.toBe('no_content');
        break;
      }
      if (outcome.started.presentation.kind !== 'question') continue;
      seen.push(outcome.started.presentation.version_id);
      const answered = await answer(h, outcome, 'wrong on purpose');
      if (!answered.ok) throw new Error('answer failed');
    }

    expect(seen.length).toBeGreaterThanOrEqual(4);
    expect(new Set(seen.slice(0, 3)).size).toBe(3);
    expect(seen[3]).toBe(seen[0]);
  });

  it('refuses to answer another learner’s activity, or the same one twice', async () => {
    await bootstrap(h.service, PYTHON);
    const decision = await h.decide(PYTHON);
    const outcome = await start(h, decision);
    if (outcome.kind !== 'started') throw new Error('expected a started activity');
    const activityId = outcome.started.activity_id;
    const response = correctAnswerFor(h, outcome.started.presentation);

    const foreign = await h.service.submitAnswer({
      learner_id: 'lrn_someone-else',
      activity_id: activityId,
      response,
      now: h.now(),
    });
    expect(foreign.ok).toBe(false);
    if (!foreign.ok) expect(foreign.error.code).toBe('CONFLICT');

    const first = await h.service.submitAnswer({
      learner_id: LEARNER,
      activity_id: activityId,
      response,
      now: h.now(),
    });
    expect(first.ok).toBe(true);

    const second = await h.service.submitAnswer({
      learner_id: LEARNER,
      activity_id: activityId,
      response: 'float',
      now: h.now(),
    });
    expect(second.ok).toBe(false);
    if (!second.ok) expect(second.error.code).toBe('CONFLICT');
    // Exactly one evidence record: a replay must not double-count the observation.
    expect(await h.store.evidence.listByLearner(LEARNER)).toHaveLength(1);
  });

  it('plans a domain without any learner state at all', () => {
    const graph = h.service.libraryInstance().graph(PYTHON);
    expect(graph).toBeDefined();
    if (graph === undefined) return;

    const empty = {
      learner_id: LEARNER,
      snapshot_version: 1,
      domains: {},
      goals: [],
      state_updated_at: FIXTURE_INSTANT,
      status: 'active' as const,
      schema_version: '1.0.0',
      created_at: FIXTURE_INSTANT,
      provenance: { produced_by: 'test', producer_version: '0.0.0', method: 'deterministic' as const },
    };
    const plan = buildDomainPlan(new CurriculumGraph(graph.units), empty, PYTHON);
    expect(plan.current_unit_id).toBe('unt_py-values');
    expect(plan.completed_unit_ids).toEqual([]);
    expect(plan.units.filter((unit) => unit.available)).toHaveLength(1);
    expect(h.idGenerator('evd').startsWith('evd_')).toBe(true);
    expect(newId('evd', sequenceRandomHex(7)).startsWith('evd_')).toBe(true);
    void h.engine;
  });
});

/** Chooses a response the deterministic scorer will accept for the served item. */
function correctAnswerFor(
  h: Harness,
  presentation: { readonly kind: string; readonly version_id?: string; readonly options?: readonly string[] },
): string {
  if (presentation.kind !== 'question') return 'float';
  const question = questionFor(h, presentation.version_id ?? '');
  return question?.expected ?? 'float';
}

function questionFor(h: Harness, versionId: string): { expected: string } | undefined {
  const library = h.service.libraryInstance();
  for (const skill of library.allUnits().flatMap((unit) => unit.skill_ids)) {
    const found = library.questionsFor(skill).find((entry) => entry.version.version_id === versionId);
    if (found !== undefined) return { expected: found.version.expected_answer };
  }
  return undefined;
}
