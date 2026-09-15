import { describe, expect, it } from 'vitest';
import { isErr } from '@lpa/shared-kernel';
import { FIXTURE_IDS, makeDecision, makeLearnerState, makeLearningUnit, makeSkillState, testDeps } from '@lpa/test-support';
import type { LearnerState, LearningUnit } from '@lpa/contracts';

import { CurriculumGraph, evaluateMasteryGate } from './graph.js';
import { generatePath, revisePath } from './path.js';

const FOUNDATION = 'unt_0123456789abcde1';
const ADVANCED = FIXTURE_IDS.unit;
const FOUNDATION_SKILL = 'skl_0123456789abcde1';

function unit(overrides: Partial<LearningUnit> = {}): LearningUnit {
  return makeLearningUnit(overrides);
}

function buildGraph(): CurriculumGraph {
  const foundation = unit({
    unit_id: FOUNDATION,
    title: 'Python basics',
    skill_ids: [FOUNDATION_SKILL],
    prerequisite_unit_ids: [],
  });
  const advanced = unit({
    unit_id: ADVANCED,
    title: 'Debugging with breakpoints',
    skill_ids: [FIXTURE_IDS.skill],
    prerequisite_unit_ids: [FOUNDATION],
  });
  return new CurriculumGraph([foundation, advanced]);
}

function stateWithSkills(skills: Record<string, ReturnType<typeof makeSkillState>>): LearnerState {
  return makeLearnerState({
    domains: {
      python: {
        domain_slug: 'python',
        skills,
        mastery_projection: 0,
        confidence_projection: 0,
        active_plan_ref: null,
      },
    },
  });
}

const mastered = (skillId: string) =>
  makeSkillState({
    skill_id: skillId,
    mastery: 0.9,
    confidence: 0.8,
    evidence_count: 5,
    trend: 'improving',
  });

describe('curriculum graph (phase 02 §16)', () => {
  it('emits prerequisites before dependents and reports a consistent graph', () => {
    const graph = buildGraph();
    expect(graph.validate()).toEqual([]);

    const ordered = graph.topologicalOrder();
    expect(ordered.ok).toBe(true);
    if (ordered.ok) {
      expect(ordered.value.map((entry) => entry.unit_id)).toEqual([FOUNDATION, ADVANCED]);
    }
  });

  it('refuses to add an edge that would create a cycle', () => {
    const graph = buildGraph();
    const cycle = graph.addPrerequisite({
      prerequisite_id: 'prq_cycle',
      from_unit_id: ADVANCED,
      to_unit_id: FOUNDATION,
      strength: 'hard',
    });

    expect(isErr(cycle)).toBe(true);
    if (isErr(cycle)) expect(cycle.error.code).toBe('POLICY_VIOLATION');
    expect(graph.topologicalOrder().ok).toBe(true);
  });

  it('refuses a self-referencing prerequisite', () => {
    const graph = buildGraph();
    const self = graph.addPrerequisite({
      prerequisite_id: 'prq_self',
      from_unit_id: FOUNDATION,
      to_unit_id: FOUNDATION,
      strength: 'hard',
    });
    expect(isErr(self)).toBe(true);
  });

  it('flags divergence between declared and derived prerequisites', () => {
    const graph = new CurriculumGraph([unit({ unit_id: FOUNDATION, prerequisite_unit_ids: [] })]);
    const extended = unit({ unit_id: ADVANCED, prerequisite_unit_ids: [] });
    graph.addUnit(extended);
    graph.addPrerequisite({
      prerequisite_id: 'prq_extra',
      from_unit_id: FOUNDATION,
      to_unit_id: ADVANCED,
      strength: 'soft',
    });

    expect(graph.validate().map((issue) => issue.code)).toContain('inconsistent_prerequisite_list');
  });
});

describe('mastery gate (phase 02 §17)', () => {
  it('requires mastery, confidence and evidence count together', () => {
    const target = unit({ skill_ids: [FIXTURE_IDS.skill] });

    expect(evaluateMasteryGate(target, {}).passed).toBe(false);

    const notEnoughEvidence = evaluateMasteryGate(target, {
      [FIXTURE_IDS.skill]: makeSkillState({ mastery: 0.9, confidence: 0.9, evidence_count: 1 }),
    });
    expect(notEnoughEvidence.passed).toBe(false);
    expect(notEnoughEvidence.reasons[0]).toMatch(/evidence 1\/3/);

    expect(evaluateMasteryGate(target, { [FIXTURE_IDS.skill]: mastered(FIXTURE_IDS.skill) }).passed).toBe(true);
  });

  it('rejects a unit that declares no skills at all', () => {
    const gate = evaluateMasteryGate(unit({ skill_ids: [] }), {});
    expect(gate.passed).toBe(false);
    expect(gate.reasons.join(' ')).toMatch(/no skills/);
  });
});

describe('path generation (phase 02 §16, §18)', () => {
  it('blocks a unit whose hard prerequisite is not mastered and reports why', () => {
    const deps = testDeps();
    const outcome = generatePath({
      graph: buildGraph(),
      state: stateWithSkills({}),
      decision: makeDecision(),
      now: deps.clock.now(),
      idGenerator: deps.idGenerator,
    });

    expect(outcome.ok).toBe(true);
    if (!outcome.ok) return;
    expect(outcome.value.path.items.map((item) => item.unit_id)).toEqual([FOUNDATION]);
    expect(outcome.value.blocked.map((entry) => entry.unit_id)).toEqual([ADVANCED]);
    expect(outcome.value.blocked[0]?.blocking_unit_ids).toEqual([FOUNDATION]);
    expect(outcome.value.rationale.join(' ')).toMatch(/blocked/);
  });

  it('schedules the dependent unit once the prerequisite is evidenced', () => {
    const deps = testDeps();
    const outcome = generatePath({
      graph: buildGraph(),
      state: stateWithSkills({ [FOUNDATION_SKILL]: mastered(FOUNDATION_SKILL) }),
      decision: makeDecision(),
      now: deps.clock.now(),
      idGenerator: deps.idGenerator,
    });

    expect(outcome.ok).toBe(true);
    if (!outcome.ok) return;
    const byUnit = new Map(outcome.value.path.items.map((item) => [item.unit_id, item]));
    expect(byUnit.get(FOUNDATION)?.state).toBe('completed');
    expect(byUnit.get(ADVANCED)?.state).toBe('pending');
    expect(outcome.value.path.items.map((item) => item.sequence)).toEqual([0, 1]);
  });

  it('reports a domain with no units instead of returning an empty path', () => {
    const deps = testDeps();
    const outcome = generatePath({
      graph: new CurriculumGraph([unit({ unit_id: FOUNDATION, prerequisite_unit_ids: [] })]),
      state: stateWithSkills({}),
      decision: makeDecision({ target_domain: 'linux' }),
      now: deps.clock.now(),
      idGenerator: deps.idGenerator,
    });
    expect(isErr(outcome)).toBe(true);
  });
});

describe('path revision (phase 02 §18)', () => {
  it('preserves completed evidence and only advances the remaining plan', () => {
    const deps = testDeps();
    const generated = generatePath({
      graph: buildGraph(),
      state: stateWithSkills({ [FOUNDATION_SKILL]: mastered(FOUNDATION_SKILL) }),
      decision: makeDecision(),
      now: deps.clock.now(),
      idGenerator: deps.idGenerator,
    });
    if (!generated.ok) throw new Error('path generation failed');

    const completedItem = generated.value.path.items[0];
    const revised = revisePath({
      path: generated.value.path,
      graph: buildGraph(),
      state: stateWithSkills({
        [FOUNDATION_SKILL]: mastered(FOUNDATION_SKILL),
        [FIXTURE_IDS.skill]: mastered(FIXTURE_IDS.skill),
      }),
      now: deps.clock.now(),
      idGenerator: deps.idGenerator,
    });

    expect(revised.ok).toBe(true);
    if (!revised.ok) return;
    expect(revised.value.version).toBe(2);
    expect(revised.value.supersedes_path_id).toBe(generated.value.path.path_id);
    expect(revised.value.items[0]?.evidence_refs).toEqual(completedItem?.evidence_refs);
    expect(revised.value.items[1]?.state).toBe('completed');
  });
});
