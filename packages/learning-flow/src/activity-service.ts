import { activitySpec, nextStage, type TeachingLoopEvent } from '@lpa/activities';
import { deterministicScoringEngine, type ScoringKpiEngine } from '@lpa/assessment';
import type {
  ActivityType,
  CapabilityAspect,
  DomainSlug,
  LearningActivity,
  LearningDecision,
  LearningEvidence,
  LearnerState,
  PrerequisiteStatus,
  TeachingLoopStage,
} from '@lpa/contracts';
import { teacherAgentIdForDomain } from '@lpa/contracts';
import { ContentLibrary, defaultContentLibrary, seedContent } from '@lpa/content';
import { CurriculumGraph } from '@lpa/curriculum';
import type { LearnerStateService } from '@lpa/learner-state';
import type { DataStore, UnitOfWork } from '@lpa/persistence';
import {
  clamp01,
  conflict,
  isErr,
  lpaError,
  notFound,
  ok,
  roundTo,
  type Clock,
  type IdPrefix,
  type Result,
} from '@lpa/shared-kernel';

import { buildDomainPlan, firstBlocker, type DomainPlan } from './plan.js';
import { buildReviewSchedule, buildSessionPlan, type ReviewSchedule, type SessionPlan } from './review.js';
import type {
  ActivityContext,
  ActivityPresentation,
  AnswerFeedback,
  RemediationNote,
  SkillMovement,
  StartedActivity,
  UnavailablePresentation,
} from './presentation.js';

/**
 * Activity execution — phase 03 §17 (`Objective → Teach → Practice → Observe →
 * Feedback → Check → Continue/Adapt`) wired to the canonical state boundary.
 *
 * This is the application service behind the experience plane. It:
 *   1. resolves *what* to teach from the decision plus the curriculum readiness
 *      projection (never from a model),
 *   2. serves authored content or a question from the bank,
 *   3. records the answer as evidence and lets `@lpa/learner-state` be the only
 *      writer of canonical state,
 *   4. advances the teaching-loop state machine through its legal transitions.
 *
 * It owns no scoring formula (that is `@lpa/assessment`) and no state estimation
 * (that is `@lpa/learner-state`).
 */

export interface LearningFlowDependencies {
  readonly store: DataStore;
  readonly unitOfWork: UnitOfWork;
  readonly stateService: LearnerStateService;
  readonly clock: Clock;
  readonly idGenerator: (prefix: IdPrefix) => string;
  readonly policyVersion: string;
  readonly library?: ContentLibrary;
  readonly scoring?: ScoringKpiEngine;
}

export interface EnrollInput {
  readonly learner_id: string;
  readonly domain_slug: DomainSlug;
  readonly now: Date;
  readonly goal_statement?: string;
  readonly target_capability?: number;
  readonly session_minutes?: number;
}

export interface Enrollment {
  readonly state: LearnerState;
  readonly created: boolean;
  readonly plan: DomainPlan;
}

export interface StartActivityInput {
  readonly learner_id: string;
  readonly decision_id: string;
  readonly now: Date;
}

export type StartActivityOutcome =
  | { readonly kind: 'started'; readonly started: StartedActivity }
  | {
      readonly kind: 'unavailable';
      readonly context: ActivityContext;
      readonly presentation: UnavailablePresentation;
    };

export interface SubmitAnswerInput {
  readonly learner_id: string;
  readonly activity_id: string;
  readonly response: string;
  readonly now: Date;
  readonly duration_seconds?: number;
}

export interface AnswerOutcome {
  readonly activity: LearningActivity;
  readonly feedback: AnswerFeedback;
  readonly movement: SkillMovement;
  readonly evidence_id: string;
  readonly snapshot_version: number;
  readonly state_signals: readonly string[];
  /** Null when the domain has no curriculum graph, which should not happen. */
  readonly plan: DomainPlan | null;
  readonly unit_completed: boolean;
}

export interface DecisionContext {
  readonly recentEvidence: readonly LearningEvidence[];
  readonly repeatedFailures: Readonly<Record<string, number>>;
  readonly aspectsBySkill: Readonly<Record<string, Partial<Record<CapabilityAspect, number>>>>;
  readonly prerequisiteStatusBySkill: Readonly<Record<string, PrerequisiteStatus>>;
  /** Skills whose failure streak already had re-modelling material served. */
  readonly remediationServed: Readonly<Record<string, boolean>>;
  readonly answeredVersionIds: readonly string[];
}

const SCHEMA_VERSION = '1.0.0';

/** Evidence type produced by each activity type (phase 03 §16, master §P2). */
const EVIDENCE_TYPE_BY_ACTIVITY: Readonly<Record<ActivityType, LearningEvidence['evidence_type']>> = {
  explain: 'explanation',
  worked_example: 'teacher_interaction',
  guided_practice: 'practical_task',
  independent_practice: 'practical_task',
  problem_solving: 'problem_solving',
  debugging: 'practical_task',
  retrieval_practice: 'revision_performance',
  review: 'retention_check',
  assessment: 'assessment_result',
};

/** Formats preferred when a skill's weakness is in a particular aspect. */
const FORMAT_PREFERENCE_BY_ASPECT: Readonly<Record<CapabilityAspect, readonly string[]>> = {
  knowledge: ['multiple_choice', 'short_answer'],
  conceptual_understanding: ['short_answer', 'free_response'],
  practical_skill: ['code', 'short_answer'],
  problem_solving: ['multiple_choice', 'free_response'],
  debugging: ['debugging_scenario', 'code'],
  application: ['multiple_choice', 'short_answer'],
  mastery: ['free_response', 'short_answer'],
  retention: ['short_answer', 'multiple_choice'],
  transfer: ['free_response', 'problem_solving'],
};

export class LearningFlowService {
  private readonly deps: LearningFlowDependencies;
  private readonly library: ContentLibrary;
  private readonly scoring: ScoringKpiEngine;

  public constructor(deps: LearningFlowDependencies) {
    this.deps = deps;
    this.library = deps.library ?? defaultContentLibrary;
    this.scoring = deps.scoring ?? deterministicScoringEngine;
  }

  public libraryInstance(): ContentLibrary {
    return this.library;
  }

  /**
   * Creates or extends a learner's state for a domain.
   *
   * Enrollment is the one place a learner-state record is created without
   * evidence: nothing is known yet, so the state carries empty skill state rather
   * than a fabricated estimate (phase 04 §17).
   */
  public async enroll(input: EnrollInput): Promise<Result<Enrollment>> {
    const graph = this.graphFor(input.domain_slug);
    if (graph === undefined) return { ok: false, error: notFound('curriculum', input.domain_slug) };

    const existing = await this.deps.store.learnerStates.getCurrent(input.learner_id);
    const now = input.now.toISOString();

    if (existing !== undefined && existing.domains[input.domain_slug] !== undefined) {
      return ok({ state: existing, created: false, plan: buildDomainPlan(graph, existing, input.domain_slug) });
    }

    const base: LearnerState =
      existing ?? {
        learner_id: input.learner_id,
        snapshot_version: 1,
        domains: {},
        goals: [],
        state_updated_at: now,
        status: 'active',
        schema_version: SCHEMA_VERSION,
        created_at: now,
        provenance: {
          produced_by: 'learning-flow.enroll',
          producer_version: '0.1.0',
          method: 'deterministic',
        },
        audit_ref: { audit_id: `enroll:${input.learner_id}`, actor: input.learner_id, recorded_at: now },
      };

    const next: LearnerState = {
      ...base,
      snapshot_version: base.snapshot_version + 1,
      domains: {
        ...base.domains,
        [input.domain_slug]: base.domains[input.domain_slug] ?? {
          domain_slug: input.domain_slug,
          skills: {},
          mastery_projection: 0,
          confidence_projection: 0,
          active_plan_ref: null,
        },
      },
      goals: [
        ...base.goals.filter((goal) => !goal.target_domains.includes(input.domain_slug)),
        {
          goal_id: `goal_${input.domain_slug}`,
          statement: input.goal_statement ?? `Reach working mastery in ${input.domain_slug}`,
          target_domains: [input.domain_slug],
          target_capability: input.target_capability ?? 0.8,
          goal_relevance_weights: { [input.domain_slug]: 1 },
          status: 'active',
        },
      ],
      ...(input.session_minutes === undefined
        ? {}
        : {
            preferences: {
              preferred_activity_types: base.preferences?.preferred_activity_types ?? [],
              session_minutes: input.session_minutes,
              difficulty_bias: base.preferences?.difficulty_bias ?? 0,
              language: base.preferences?.language ?? 'en',
            },
          }),
      state_updated_at: now,
      updated_at: now,
    };

    await this.deps.unitOfWork.run(async (tx) => {
      await tx.store.learnerStates.saveSnapshot(next);
    });

    return ok({ state: next, created: true, plan: buildDomainPlan(graph, next, input.domain_slug) });
  }

  public async plan(learnerId: string, domainSlug: DomainSlug): Promise<Result<DomainPlan>> {
    const graph = this.graphFor(domainSlug);
    if (graph === undefined) return { ok: false, error: notFound('curriculum', domainSlug) };
    const state = await this.deps.stateService.getState(learnerId);
    if (isErr(state)) return state;
    return ok(buildDomainPlan(graph, state.value, domainSlug));
  }

  /**
   * The spaced-review queue for one domain (phase 02 §17): which evidenced
   * skills the unit review policies say are due, and why.
   */
  public async reviewSchedule(learnerId: string, domainSlug: DomainSlug): Promise<Result<ReviewSchedule>> {
    const graph = this.graphFor(domainSlug);
    if (graph === undefined) return { ok: false, error: notFound('curriculum', domainSlug) };
    const state = await this.deps.stateService.getState(learnerId);
    if (isErr(state)) return state;
    return ok(
      buildReviewSchedule({
        graph,
        state: state.value,
        domainSlug,
        now: this.deps.clock.now(),
        recentEvidence: await this.evidenceHistory(learnerId),
      }),
    );
  }

  /**
   * The next session, sized by the active plan's pacing (phase 02 §16):
   * review debt first, then the next available units.
   */
  public async sessionPlan(learnerId: string, domainSlug: DomainSlug): Promise<Result<SessionPlan>> {
    const graph = this.graphFor(domainSlug);
    if (graph === undefined) return { ok: false, error: notFound('curriculum', domainSlug) };
    const state = await this.deps.stateService.getState(learnerId);
    if (isErr(state)) return state;
    const plan = await this.deps.store.plans.getActive(learnerId);
    return ok(
      buildSessionPlan({
        graph,
        state: state.value,
        domainSlug,
        now: this.deps.clock.now(),
        recentEvidence: await this.evidenceHistory(learnerId),
        plan: plan ?? null,
      }),
    );
  }

  private async evidenceHistory(learnerId: string): Promise<readonly LearningEvidence[]> {
    return this.deps.store.evidence.listByLearner(learnerId, { limit: 200 });
  }

  /**
   * Starts the activity a decision calls for.
   *
   * When the decision targets a skill whose foundation is not yet proven, the
   * activity serves the *blocking prerequisite's* material instead — which is
   * exactly what activity-selection rule `R1.prerequisite_blocked` asks for — and
   * records that retargeting as a remediation note rather than hiding it.
   */
  public async startActivity(input: StartActivityInput): Promise<Result<StartActivityOutcome>> {
    const decision = await this.deps.store.decisions.get(input.decision_id);
    if (decision === undefined) return { ok: false, error: notFound('decision', input.decision_id) };
    if (decision.learner_id !== input.learner_id) {
      return { ok: false, error: conflict('decision belongs to a different learner') };
    }

    const stateResult = await this.deps.stateService.getState(input.learner_id);
    if (isErr(stateResult)) return stateResult;
    const state = stateResult.value;

    // A `hold` decision asks the platform to *not* interact, so there is no
    // activity to start. Diagnostic actions are served by the assessment activity
    // type, which is the teachable form of "measure capability" (phase 03 §16).
    if (decision.action_type === 'hold') {
      return ok({
        kind: 'unavailable',
        context: unavailableContext(decision, this.library),
        presentation: {
          kind: 'unavailable',
          code: 'policy_hold',
          reason: decision.rationale[0]?.detail ?? 'the policy decided to hold: no action is scheduled',
        },
      });
    }

    const domainSlug = decision.target_domain;
    const graph = this.graphFor(domainSlug);
    if (graph === undefined) return { ok: false, error: notFound('curriculum', domainSlug) };
    const plan = buildDomainPlan(graph, state, domainSlug);

    const target = resolveTarget(decision, plan);
    if (target === undefined) {
      return ok({
        kind: 'unavailable',
        context: unavailableContext(decision, this.library),
        presentation: {
          kind: 'unavailable',
          code: 'no_target_skill',
          reason: 'no unit is available to teach in this domain yet',
        },
      });
    }

    const now = input.now.toISOString();
    const activityType = teachableActivityType(decision.action_type);
    const spec = activitySpec(activityType);
    const targetUnit = plan.units.find((unit) => unit.unit_id === target.unit_id);

    // Remediation: teach the blocked prerequisite's material before the skill that
    // is waiting on it. The decision is not overridden — it is *satisfied*, and
    // the retargeting is recorded on the activity.
    let teaches = target.skill_id;
    let remediation: RemediationNote | null = null;
    if (targetUnit !== undefined && targetUnit.blocked_by.length > 0) {
      const blocker = firstBlocker(targetUnit, plan.units);
      const blockerSkill = blocker?.skill_ids[0];
      if (blocker !== undefined && blockerSkill !== undefined) {
        teaches = blockerSkill;
        remediation = {
          blocked_skill_id: target.skill_id,
          assigned_skill_id: blockerSkill,
          blocked_by_unit_id: blocker.unit_id,
          reason:
            `prerequisite unit ${blocker.unit_id} has not passed its mastery gate: ` +
            `${blocker.gate.reasons[0] ?? 'no passing evidence yet'}`,
        };
      }
    }

    const material = this.library.material(teaches);
    const skillState = state.domains[domainSlug]?.skills[teaches];
    const context: ActivityContext = {
      skill_id: teaches,
      skill_label: this.library.skill(teaches)?.label ?? teaches,
      unit_id: targetUnit?.unit_id ?? null,
      unit_title: targetUnit?.title ?? null,
      activity_type: activityType,
      aspect: spec.primary_aspect,
      difficulty: clamp01((skillState?.mastery ?? 0) + 0.15),
      target_rule: remediation === null ? 'D1.decision_target' : 'R1.prerequisite_blocked',
    };

    const stage: TeachingLoopStage =
      activityType === 'explain' || activityType === 'worked_example'
        ? 'teach'
        : activityType === 'assessment'
          ? 'check'
          : 'practice';

    const base = {
      learner_id: input.learner_id,
      domain_slug: domainSlug,
      unit_id: targetUnit?.unit_id ?? null,
      plan_id: null,
      decision_ref: decision.decision_id,
      activity_type: activityType,
      teacher_agent_id: teacherAgentIdForDomain(domainSlug),
      objective: targetUnit?.objective ?? decision.expected_outcome.statement,
      stage,
      difficulty: context.difficulty,
      started_at: now,
      duration_seconds: null,
      evidence_refs: [],
      status: 'in_progress' as const,
      schema_version: SCHEMA_VERSION,
      created_at: now,
      provenance: {
        produced_by: 'learning-flow.startActivity',
        producer_version: '0.1.0',
        method: 'deterministic' as const,
      },
      audit_ref: { audit_id: `activity:${decision.decision_id}`, actor: input.learner_id, recorded_at: now },
    };

    if (activityType === 'explain' || activityType === 'worked_example') {
      if (material === undefined) {
        return ok({
          kind: 'unavailable',
          context,
          presentation: { kind: 'unavailable', code: 'no_content', reason: `no authored material for ${teaches}` },
        });
      }
      const activity: LearningActivity = {
        ...base,
        activity_id: this.deps.idGenerator('act'),
        content_ref: this.library.contentUnitRef(teaches, activityType === 'explain' ? 0 : 1),
      };
      await this.deps.unitOfWork.run(async (tx) => {
        await tx.store.activities.save(activity);
      });

      const presentation: ActivityPresentation =
        activityType === 'explain'
          ? {
              kind: 'explanation',
              title: `${material.label}: the idea`,
              explanation: material.explanation,
              key_points: material.key_points,
            }
          : {
              kind: 'worked_example',
              title: `${material.label}: worked example`,
              worked_example: material.worked_example,
              explanation: material.explanation,
            };

      return ok({
        kind: 'started',
        started: { activity_id: activity.activity_id, context, presentation, teaches_skill_id: teaches, remediation },
      });
    }

    // Everything else is answered, so it needs an item from the bank.
    const answered = await this.answeredVersionIds(input.learner_id);
    const selected = this.library.selectQuestion({
      skill_id: teaches,
      target_difficulty: context.difficulty,
      prefer_formats: FORMAT_PREFERENCE_BY_ASPECT[spec.primary_aspect],
      exclude_version_ids: answered,
    });
    if (selected === undefined) {
      return ok({
        kind: 'unavailable',
        context,
        presentation: {
          kind: 'unavailable',
          code: 'no_content',
          reason: `no validated item exists for ${teaches}`,
        },
      });
    }

    const activity: LearningActivity = {
      ...base,
      activity_id: this.deps.idGenerator('act'),
      content_ref: selected.version.version_id,
    };
    await this.deps.unitOfWork.run(async (tx) => {
      await tx.store.activities.save(activity);
    });

    return ok({
      kind: 'started',
      started: {
        activity_id: activity.activity_id,
        context: { ...context, difficulty: selected.version.difficulty },
        presentation: {
          kind: 'question',
          title: context.skill_label,
          prompt: selected.version.prompt,
          question_id: selected.question.question_id,
          version_id: selected.version.version_id,
          format: selected.question.format,
          capability_level: selected.question.capability_level,
          options: selected.options,
        },
        teaches_skill_id: teaches,
        remediation,
      },
    });
  }

  /**
   * What a mentor needs to explain a missed question: the skill, the stem, the
   * expected answer and the authored material. Read-only: it never changes
   * activity, evidence or learner state.
   */
  public async explainContext(
    learnerId: string,
    activityId: string,
  ): Promise<
    Result<{
      readonly skill_id: string;
      readonly prompt: string;
      readonly expected_answer: string;
      readonly material: {
        readonly explanation: string;
        readonly key_points: readonly string[];
        readonly misconception_hint: string;
      } | null;
    }>
  > {
    const activity = await this.deps.store.activities.get(activityId);
    if (activity === undefined) return { ok: false, error: notFound('activity', activityId) };
    if (activity.learner_id !== learnerId) return { ok: false, error: conflict('activity belongs to a different learner') };
    if (activity.content_ref === null || !activity.content_ref.startsWith('qvr_')) {
      return {
        ok: false,
        error: lpaError('VALIDATION_FAILED', 'this activity carries material, not a question', { retryable: false }),
      };
    }
    const version = await this.deps.store.questions.getVersion(activity.content_ref);
    if (version === undefined) return { ok: false, error: notFound('question version', activity.content_ref) };
    const question = await this.deps.store.questions.getQuestion(version.question_id);
    if (question === undefined) return { ok: false, error: notFound('question', version.question_id) };
    const skillId = this.library.skillForObjective(question.objective_id);
    if (skillId === undefined) return { ok: false, error: notFound('skill for objective', question.objective_id) };
    const material = this.library.material(skillId);
    return {
      ok: true,
      value: {
        skill_id: skillId,
        prompt: version.prompt,
        expected_answer: version.expected_answer,
        material:
          material === undefined
            ? null
            : {
                explanation: material.explanation,
                key_points: material.key_points,
                misconception_hint: material.misconception_hint,
              },
      },
    };
  }

  /**
   * Records an answer: score → evidence → canonical state → feedback.
   *
   * The answer never becomes state directly. It becomes an evidence record, and
   * the state service is the only component allowed to turn that evidence into a
   * new snapshot version (master §8, phase 04 §16).
   */
  public async submitAnswer(input: SubmitAnswerInput): Promise<Result<AnswerOutcome>> {
    const activity = await this.deps.store.activities.get(input.activity_id);
    if (activity === undefined) return { ok: false, error: notFound('activity', input.activity_id) };
    if (activity.learner_id !== input.learner_id) {
      return { ok: false, error: conflict('activity belongs to a different learner') };
    }
    if (activity.status !== 'in_progress') {
      return { ok: false, error: conflict(`activity ${activity.activity_id} is ${activity.status}`) };
    }
    if (activity.content_ref === null || !activity.content_ref.startsWith('qvr_')) {
      return {
        ok: false,
        error: lpaError('VALIDATION_FAILED', 'this activity carries material, not a question', { retryable: false }),
      };
    }

    // The bank is filled from authored content on first use, so the service is
    // usable in any process without a separate seeding step. Seeding is
    // idempotent and skips versions that already exist (phase 13 §17).
    const seeded = await seedContent(this.deps.store, { library: this.library });
    void seeded;

    const version = await this.deps.store.questions.getVersion(activity.content_ref);
    if (version === undefined) return { ok: false, error: notFound('question version', activity.content_ref) };
    const question = await this.deps.store.questions.getQuestion(version.question_id);
    if (question === undefined) return { ok: false, error: notFound('question', version.question_id) };

    const skillId = this.library.skillForObjective(question.objective_id);
    if (skillId === undefined) {
      return { ok: false, error: notFound('skill for objective', question.objective_id) };
    }

    const scored = this.scoring.score({
      question,
      version,
      response: input.response,
      answer_id: this.deps.idGenerator('ans'),
    });
    if (isErr(scored)) return scored;

    const spec = activitySpec(activity.activity_type);
    const now = input.now.toISOString();
    const evidence: LearningEvidence = {
      evidence_id: this.deps.idGenerator('evd'),
      learner_id: input.learner_id,
      evidence_type: EVIDENCE_TYPE_BY_ACTIVITY[activity.activity_type],
      target: { domain_slug: activity.domain_slug, skill_id: skillId },
      observations: [
        {
          outcome: outcomeFor(scored.value.correctness),
          score: scored.value.score,
          weight: 1,
          aspect: spec.primary_aspect,
          target_skill_id: skillId,
          raw: {
            question_id: question.question_id,
            question_version_id: version.version_id,
            activity_id: activity.activity_id,
            correctness: scored.value.correctness,
            response: input.response,
          },
        },
      ],
      observed_at: now,
      source_ref: version.version_id,
      activity_ref: activity.activity_id,
      status: 'recorded',
      schema_version: SCHEMA_VERSION,
      created_at: now,
      provenance: {
        produced_by: 'learning-flow.submitAnswer',
        producer_version: '0.1.0',
        method: 'deterministic',
      },
      audit_ref: { audit_id: `evidence:${activity.activity_id}`, actor: input.learner_id, recorded_at: now },
    };

    const ingested = await this.deps.stateService.ingestEvidence(evidence);
    if (isErr(ingested)) return ingested;

    const updatedSkill = ingested.value.state.domains[activity.domain_slug]?.skills[skillId];
    const movement: SkillMovement = {
      skill_id: skillId,
      label: this.library.skill(skillId)?.label ?? skillId,
      previous_mastery: updatedSkill?.previous_mastery ?? null,
      mastery: updatedSkill?.mastery ?? 0,
      confidence: updatedSkill?.confidence ?? 0,
      evidence_count: updatedSkill?.evidence_count ?? 0,
      trend: updatedSkill?.trend ?? 'unknown',
    };

    const graph = this.graphFor(activity.domain_slug);
    const plan = graph === undefined ? null : buildDomainPlan(graph, ingested.value.state, activity.domain_slug);
    const unitReadiness = plan?.units.find((unit) => unit.unit_id === activity.unit_id);
    const unitCompleted = unitReadiness?.gate.passed ?? false;

    // Advance the teaching loop through legal transitions only. A practice item
    // runs practice → observe → feedback → check, and then either continues or
    // adapts; an assessment item enters directly at check.
    const events: readonly TeachingLoopEvent[] =
      activity.stage === 'check'
        ? [scored.value.correctness === 'incorrect' ? 'check_failed' : 'check_passed']
        : [
            'practice_completed',
            'evidence_recorded',
            'feedback_delivered',
            scored.value.correctness === 'incorrect' ? 'check_failed' : 'check_passed',
          ];
    const stage = advanceLoop(activity.stage, events);

    const completedActivity: LearningActivity = {
      ...activity,
      stage,
      status: 'completed',
      completed_at: now,
      duration_seconds: input.duration_seconds ?? null,
      evidence_refs: [evidence.evidence_id],
      updated_at: now,
    };
    await this.deps.unitOfWork.run(async (tx) => {
      await tx.store.activities.save(completedActivity);
    });

    const material = this.library.material(skillId);
    const feedback: AnswerFeedback = {
      correctness: scored.value.correctness,
      score: scored.value.score,
      expected_answer: version.expected_answer,
      matched_rubric: [...scored.value.rubric_hits],
      missed_rubric: version.rubric.filter((criterion) => !scored.value.rubric_hits.includes(criterion)),
      hint: scored.value.correctness === 'correct' ? null : (material?.misconception_hint ?? null),
      next_step: nextStepFor({
        correctness: scored.value.correctness,
        unit_completed: unitCompleted,
        unit_title: unitReadiness?.title ?? null,
        gate_reason: unitReadiness?.gate.reasons[0] ?? null,
        confidence: movement.confidence,
        label: movement.label,
      }),
    };

    return ok({
      activity: completedActivity,
      feedback,
      movement,
      evidence_id: evidence.evidence_id,
      snapshot_version: ingested.value.snapshot_version,
      state_signals: ingested.value.signals,
      plan,
      unit_completed: unitCompleted,
    });
  }

  /**
   * Historical context for the decision engine: repeated failures, evidenced
   * aspects, curriculum-derived prerequisite status and already-answered items.
   *
   * Derived from the append-only evidence log, so it is reproducible and cannot
   * drift from the record it summarises.
   *
   * Remediation credit: the teaching loop answers repeated failure with a worked
   * example (`R4 → adapt → practice`), which is material and produces no
   * evidence. Once that material has been served for a skill, the failure streak
   * is considered addressed and the learner gets the next question rather than
   * the same remediation forever. The activity log — not the evidence log — is
   * the record that the remediation happened.
   */
  public async decisionContext(learnerId: string, domainSlug?: DomainSlug): Promise<DecisionContext> {
    const evidence = await this.deps.store.evidence.listByLearner(learnerId, { limit: 200 });
    const relevant =
      domainSlug === undefined ? evidence : evidence.filter((record) => record.target.domain_slug === domainSlug);

    const activities = await this.deps.store.activities.listByLearner(learnerId);
    const relevantActivities =
      domainSlug === undefined
        ? activities
        : activities.filter((activity) => activity.domain_slug === domainSlug);

    const repeatedFailures: Record<string, number> = {};
    const aspectTotals = new Map<string, Map<CapabilityAspect, { sum: number; count: number }>>();

    for (const record of relevant) {
      for (const observation of record.observations) {
        const skillId = observation.target_skill_id;
        if (skillId === undefined) continue;
        if (observation.outcome === 'incorrect') {
          repeatedFailures[skillId] = (repeatedFailures[skillId] ?? 0) + 1;
        } else if (observation.outcome === 'correct' || observation.outcome === 'partially_correct') {
          repeatedFailures[skillId] = 0;
        }
        const perSkill = aspectTotals.get(skillId) ?? new Map<CapabilityAspect, { sum: number; count: number }>();
        const current = perSkill.get(observation.aspect) ?? { sum: 0, count: 0 };
        perSkill.set(observation.aspect, { sum: current.sum + observation.score, count: current.count + 1 });
        aspectTotals.set(skillId, perSkill);
      }
    }

    // Remediation credit: a re-modelling activity served during the current
    // failure streak. Any status counts — starting the activity is the
    // remediation, not finishing it. The streak itself stays intact so the
    // next decision can return the learner to practice (R4b) instead of the
    // same material forever.
    const remediationServed: Record<string, boolean> = {};
    for (const activity of relevantActivities) {
      if (activity.activity_type !== 'worked_example' && activity.activity_type !== 'review') continue;
      const skillId = this.skillOfActivity(activity);
      if (skillId === undefined) continue;
      if ((repeatedFailures[skillId] ?? 0) >= 2) {
        remediationServed[skillId] = true;
      }
    }

    const aspectsBySkill: Record<string, Partial<Record<CapabilityAspect, number>>> = {};
    for (const [skillId, perSkill] of aspectTotals) {
      const scores: Partial<Record<CapabilityAspect, number>> = {};
      for (const [aspect, totals] of perSkill) scores[aspect] = roundTo(totals.sum / totals.count, 4);
      aspectsBySkill[skillId] = scores;
    }

    return {
      recentEvidence: relevant,
      repeatedFailures,
      aspectsBySkill,
      prerequisiteStatusBySkill: await this.prerequisiteStatusFor(learnerId, domainSlug),
      remediationServed,
      answeredVersionIds: relevant.map((record) => record.source_ref),
    };
  }

  /** The skill an activity acted on, from the content it served. */
  private skillOfActivity(activity: LearningActivity): string | undefined {
    if (activity.content_ref === null) return undefined;
    // Answerable activities cite a question version (`qvr_*`); material ones
    // cite a content unit and fall back to the unit's first skill.
    if (activity.content_ref.startsWith('qvr_')) {
      const fromVersion = this.library.skillIdForVersion(activity.content_ref);
      if (fromVersion !== undefined) return fromVersion;
    }
    const unit = this.library
      .units(activity.domain_slug)
      .find((candidate) => candidate.unit_id === activity.unit_id);
    return unit?.skill_ids[0];
  }

  public async answeredVersionIds(learnerId: string): Promise<readonly string[]> {
    const evidence = await this.deps.store.evidence.listByLearner(learnerId, { limit: 500 });
    return evidence.map((record) => record.source_ref);
  }

  private async prerequisiteStatusFor(
    learnerId: string,
    domainSlug?: DomainSlug,
  ): Promise<Readonly<Record<string, PrerequisiteStatus>>> {
    const state = await this.deps.stateService.getState(learnerId);
    if (isErr(state)) return {};
    const domains = domainSlug === undefined ? (Object.keys(state.value.domains) as DomainSlug[]) : [domainSlug];
    const statuses: Record<string, PrerequisiteStatus> = {};
    for (const domain of domains) {
      const graph = this.graphFor(domain);
      if (graph === undefined) continue;
      Object.assign(statuses, buildDomainPlan(graph, state.value, domain).prerequisite_status_by_skill);
    }
    return statuses;
  }

  private graphFor(domainSlug: DomainSlug): CurriculumGraph | undefined {
    const contract = this.library.graph(domainSlug);
    return contract === undefined ? undefined : new CurriculumGraph(contract.units, contract.prerequisites);
  }
}

/**
 * Decision actions that name a teaching activity map straight onto the activity
 * taxonomy. The diagnostic actions (`diagnose`, `request_evidence`) are the
 * assessment activity in teachable form: they measure rather than explain, and
 * `measure` is what an assessment item does (phase 03 §16, master §4.3).
 */
function teachableActivityType(action: LearningDecision['action_type']): ActivityType {
  switch (action) {
    case 'diagnose':
    case 'request_evidence':
      return 'assessment';
    case 'hold':
      throw new Error('hold decisions never start an activity');
    default:
      return action;
  }
}

/** Which skill the activity acts on; the decision's target when it has one. */
function resolveTarget(
  decision: LearningDecision,
  plan: DomainPlan,
): { readonly skill_id: string; readonly unit_id: string | null } | undefined {
  if (decision.target_skill_id !== null) {
    const unit = plan.units.find((candidate) => candidate.skill_ids.includes(decision.target_skill_id as string));
    return { skill_id: decision.target_skill_id, unit_id: unit?.unit_id ?? null };
  }
  const current = plan.units.find((unit) => unit.unit_id === plan.current_unit_id);
  const first = current ?? plan.units.find((unit) => unit.available);
  const skillId = first?.skill_ids[0];
  if (first === undefined || skillId === undefined) return undefined;
  return { skill_id: skillId, unit_id: first.unit_id };
}

function unavailableContext(decision: LearningDecision, library: ContentLibrary): ActivityContext {
  const teachable =
    decision.action_type === 'hold' || decision.action_type === 'diagnose' || decision.action_type === 'request_evidence'
      ? ('assessment' as ActivityType)
      : decision.action_type;
  return {
    skill_id: decision.target_skill_id ?? '',
    skill_label:
      decision.target_skill_id === null
        ? String(decision.target_domain)
        : (library.skill(decision.target_skill_id)?.label ?? decision.target_skill_id),
    unit_id: null,
    unit_title: null,
    activity_type: teachable,
    aspect: 'knowledge',
    difficulty: 0,
    target_rule: 'D0.unavailable',
  };
}

/** Applies as many legal transitions as the event list allows, then stops. */
function advanceLoop(start: TeachingLoopStage, events: readonly TeachingLoopEvent[]): TeachingLoopStage {
  let stage = start;
  for (const event of events) {
    const transition = nextStage(stage, event);
    if (transition.ok) stage = transition.value.stage;
  }
  return stage;
}

function outcomeFor(
  correctness: 'correct' | 'partially_correct' | 'incorrect',
): LearningEvidence['observations'][number]['outcome'] {
  switch (correctness) {
    case 'correct':
      return 'correct';
    case 'partially_correct':
      return 'partially_correct';
    default:
      return 'incorrect';
  }
}

function nextStepFor(input: {
  readonly correctness: 'correct' | 'partially_correct' | 'incorrect';
  readonly unit_completed: boolean;
  readonly unit_title: string | null;
  readonly gate_reason: string | null;
  readonly confidence: number;
  readonly label: string;
}): string {
  if (input.correctness === 'correct' && input.unit_completed) {
    return `${input.unit_title ?? 'This unit'} is now evidenced as mastered; the planner advances to the next available unit.`;
  }
  if (input.correctness === 'correct') {
    return `${input.label} moved up. Keep going — ${input.gate_reason ?? 'more evidence is needed before the unit gate passes'}.`;
  }
  if (input.correctness === 'partially_correct') {
    return `Part of the answer was right. Read the missed points, then answer another item on ${input.label}.`;
  }
  if (input.confidence < 0.3) {
    return `Not enough is known about ${input.label} yet, so the next step gathers evidence rather than moving on.`;
  }
  return `Work through the worked example for ${input.label}, then answer another item; repeated failures switch the next step to re-modelling the solution.`;
}
