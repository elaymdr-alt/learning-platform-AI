import { describe, expect, it } from 'vitest';
import { isErr } from '@lpa/shared-kernel';
import { stateFingerprint } from '@lpa/learner-state';
import {
  FIXTURE_IDS,
  makeDecision,
  makeEvidence,
  makeLearnerState,
  makeSkillState,
  testDeps,
} from '@lpa/test-support';
import type { LearnerState } from '@lpa/contracts';

import { extractFeatures } from './features.js';
import { scorePriority, DEFAULT_PRIORITY_WEIGHTS } from './priority.js';
import { DecisionEngine, DEFAULT_DECISION_POLICY } from './engine.js';
import { computeDecisionQualityMetrics, evaluateDecisionOutcome } from './outcome.js';

const AT = '2026-09-15T10:00:00.000Z';
const BLOCKED_SKILL = 'skl_0123456789abcde1';
const HEALTHY_SKILL = 'skl_0123456789abcde2';

function engine(): DecisionEngine {
  return new DecisionEngine({ idGenerator: testDeps().idGenerator, engineVersion: 'decision-engine@0.1.0' });
}

function twoSkillState(): LearnerState {
  return makeLearnerState({
    domains: {
      python: {
        domain_slug: 'python',
        skills: {
          [BLOCKED_SKILL]: makeSkillState({
            skill_id: BLOCKED_SKILL,
            label: 'Closures',
            mastery: 0.15,
            confidence: 0.12,
            evidence_count: 1,
            prerequisite_status: 'blocked',
            trend: 'unknown',
            last_evidence_at: '2026-08-01T10:00:00.000Z',
          }),
          [HEALTHY_SKILL]: makeSkillState({
            skill_id: HEALTHY_SKILL,
            label: 'Variables',
            mastery: 0.92,
            confidence: 0.9,
            evidence_count: 6,
            prerequisite_status: 'satisfied',
            trend: 'stable',
            retention_signal: 0.95,
            last_evidence_at: '2026-09-14T10:00:00.000Z',
          }),
        },
        mastery_projection: 0.5,
        confidence_projection: 0.5,
        active_plan_ref: null,
      },
    },
  });
}

function healthyOnlyState(): LearnerState {
  const state = twoSkillState();
  const domain = state.domains.python;
  if (domain === undefined) throw new Error('fixture missing domain');
  const { [BLOCKED_SKILL]: _removed, ...skills } = domain.skills;
  void _removed;
  return { ...state, domains: { python: { ...domain, skills } } };
}

describe('feature extraction (phase 05 §16 layer 1)', () => {
  it('derives bounded signals with an inspectable weakest aspect', () => {
    const features = extractFeatures({
      state: twoSkillState(),
      now: new Date(AT),
      recentEvidence: [
        makeEvidence({
          observations: [
            { outcome: 'incorrect', score: 0.1, weight: 1, aspect: 'practical_skill', target_skill_id: BLOCKED_SKILL },
            { outcome: 'correct', score: 1, weight: 1, aspect: 'knowledge', target_skill_id: BLOCKED_SKILL },
          ],
        }),
      ],
    });

    const blocked = features.find((feature) => feature.skill_id === BLOCKED_SKILL);
    expect(blocked?.weakest_aspect).toBe('practical_skill');
    expect(blocked?.prerequisite_blocking).toBe(1);
    expect(blocked?.gap_magnitude).toBeCloseTo(0.85, 4);
    for (const feature of features) {
      for (const key of Object.keys(DEFAULT_PRIORITY_WEIGHTS) as (keyof typeof DEFAULT_PRIORITY_WEIGHTS)[]) {
        expect(feature[key]).toBeGreaterThanOrEqual(0);
        expect(feature[key]).toBeLessThanOrEqual(1);
      }
    }
  });
});

describe('priority scoring (phase 01 §16)', () => {
  it('is a weighted mean whose contributions sum to the priority', () => {
    const features = extractFeatures({ state: twoSkillState(), now: new Date(AT) });
    const blocked = features.find((feature) => feature.skill_id === BLOCKED_SKILL);
    if (blocked === undefined) throw new Error('missing feature');

    const result = scorePriority(blocked, DEFAULT_PRIORITY_WEIGHTS);
    const sum = result.contributions.reduce((total, entry) => total + entry.contribution, 0);
    expect(result.priority).toBeCloseTo(sum, 3);
    expect(result.contributions.map((entry) => entry.signal)).toContain('prerequisite_blocking');
  });

  it('ranks an unmet prerequisite above a healthy skill', () => {
    const features = extractFeatures({ state: twoSkillState(), now: new Date(AT) });
    const scores = features.map((feature) => ({
      skill_id: feature.skill_id,
      priority: scorePriority(feature, DEFAULT_PRIORITY_WEIGHTS).priority,
    }));
    const blocked = scores.find((score) => score.skill_id === BLOCKED_SKILL);
    const healthy = scores.find((score) => score.skill_id === HEALTHY_SKILL);
    expect(blocked?.priority).toBeGreaterThan(healthy?.priority ?? 0);
  });
});

describe('decision engine (phase 01 §16, §19)', () => {
  const state = twoSkillState();

  it('produces a structured, traceable decision rather than prose', () => {
    const result = engine().decide({ learnerId: FIXTURE_IDS.learner, state, now: new Date(AT) });
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    const { decision } = result.value;
    expect(decision.learner_state_ref.snapshot_version).toBe(state.snapshot_version);
    expect(decision.learner_state_ref.fingerprint).toBe(stateFingerprint(state));
    expect(decision.policy_version).toBe(DEFAULT_DECISION_POLICY.policy_version);
    expect(decision.engine_version).toBe('decision-engine@0.1.0');
    expect(decision.provenance.method).toBe('deterministic');
    expect(decision.status).toBe('proposed');
    expect(decision.rationale.length).toBeGreaterThan(0);
    expect(decision.rationale.every((reason) => reason.detail.length > 0)).toBe(true);
    expect(decision.expected_outcome.target_skill_id).toBe(decision.target_skill_id);
  });

  it('selects the highest-priority skill and explains the choice with reason codes', () => {
    const result = engine().decide({ learnerId: FIXTURE_IDS.learner, state, now: new Date(AT) });
    if (!result.ok) throw new Error('decision failed');

    expect(result.value.decision.target_skill_id).toBe(BLOCKED_SKILL);
    const codes = result.value.decision.rationale.map((reason) => reason.code);
    expect(codes).toContain('prerequisite_blocking');
    expect(result.value.decision.constraints.map((constraint) => constraint.code)).toContain('prerequisite_unmet');
  });

  it('asks for evidence instead of teaching when nothing is known', () => {
    const unknownDomain = makeLearnerState({ domains: {} });
    const result = engine().decide({
      learnerId: FIXTURE_IDS.learner,
      state: unknownDomain,
      now: new Date(AT),
      domainSlug: 'linux',
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.decision.action_type).toBe('assessment');
    expect(result.value.decision.target_skill_id).toBeNull();
    expect(result.value.decision.rationale[0]?.code).toBe('high_uncertainty');
  });

  it('fails loudly when there is no state and no target domain', () => {
    const result = engine().decide({
      learnerId: FIXTURE_IDS.learner,
      state: makeLearnerState({ domains: {} }),
      now: new Date(AT),
    });
    expect(isErr(result)).toBe(true);
  });

  it('holds instead of interrupting when every candidate is below the policy floor', () => {
    const result = engine().decide({
      learnerId: FIXTURE_IDS.learner,
      state: healthyOnlyState(),
      now: new Date(AT),
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.decision.action_type).toBe('hold');
    expect(result.value.decision.rationale[0]?.code).toBe('policy_constraint');
  });

  it('records a non-blocking constraint when a candidate is rejected by the policy', () => {
    const result = engine().decide({
      learnerId: FIXTURE_IDS.learner,
      state: twoSkillState(),
      now: new Date(AT),
      policy: { ...DEFAULT_DECISION_POLICY, blocked_domains: ['python'] },
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.rejected[0]?.code).toBe('policy_block');
    expect(result.value.rejected[0]?.blocking).toBe(true);
    expect(result.value.decision.action_type).toBe('hold');
  });

  it('is deterministic for identical inputs', () => {
    const first = engine().decide({ learnerId: FIXTURE_IDS.learner, state, now: new Date(AT) });
    const second = engine().decide({ learnerId: FIXTURE_IDS.learner, state, now: new Date(AT) });
    expect(first).toEqual(second);
  });
});

describe('outcome measurement (phase 05 §16 layer 6, phase 01 §18)', () => {
  it('records the observed mastery delta against the decision', () => {
    const outcome = evaluateDecisionOutcome({
      decision: makeDecision(),
      accepted: true,
      masteryBefore: 0.35,
      masteryAfter: 0.48,
      newEvidence: [makeEvidence()],
      now: new Date(AT),
      outcomeId: 'outc_1',
    });

    expect(outcome.accepted).toBe(true);
    expect(outcome.observed_mastery_delta).toBeCloseTo(0.13, 4);
    expect(outcome.evidence_refs).toEqual([FIXTURE_IDS.evidence]);
  });

  it('aggregates decision quality metrics including confidence calibration', () => {
    const decision = makeDecision({ confidence: 0.8 });
    const metrics = computeDecisionQualityMetrics([
      {
        decision,
        outcome: evaluateDecisionOutcome({
          decision,
          accepted: true,
          masteryBefore: 0.3,
          masteryAfter: 0.5,
          newEvidence: [],
          now: new Date(AT),
          outcomeId: 'outc_1',
        }),
        prerequisite_respected: true,
      },
      { decision: makeDecision({ confidence: 0.2 }), outcome: null, prerequisite_respected: false },
    ]);

    expect(metrics.decisions).toBe(2);
    expect(metrics.evaluated).toBe(1);
    expect(metrics.acceptance_rate).toBe(1);
    expect(metrics.mean_mastery_delta).toBeCloseTo(0.2, 4);
    expect(metrics.prerequisite_violation_rate).toBeCloseTo(0.5, 4);
    expect(metrics.confidence_calibration_error).toBeCloseTo(0.2, 4);
  });
});
