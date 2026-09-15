import { describe, expect, it } from 'vitest';

import type { LearningEvidence, LearnerState } from '@lpa/contracts';
import { CurriculumGraph } from '@lpa/curriculum';
import { FIXTURE_IDS, FIXTURE_INSTANT, makeEvidence, makeLearningUnit, makeLearnerState, makePlan, makeSkillState } from '@lpa/test-support';

import { buildReviewSchedule, buildSessionPlan } from './review.js';

/**
 * Phase 02 §16/§17 review policy and pacing, executed against real state.
 *
 * The retention floor and the spaced interval are what these tests pin down:
 * a skill is due because its retention signal decayed *or* because the interval
 * elapsed — never merely because time passed with nothing learned.
 */

const NOW = new Date(FIXTURE_INSTANT);
const DAY = 86_400_000;

function graph(unitOverrides: Parameters<typeof makeLearningUnit>[0] = {}): CurriculumGraph {
  return new CurriculumGraph([makeLearningUnit(unitOverrides)]);
}

function stateWith(overrides: Parameters<typeof makeSkillState>[0], domains = 'python'): LearnerState {
  return makeLearnerState({
    domains: {
      [domains]: {
        domain_slug: 'python',
        skills: { [FIXTURE_IDS.skill]: makeSkillState(overrides) },
        mastery_projection: 0.5,
        confidence_projection: 0.5,
        active_plan_ref: null,
      },
    },
  });
}

function daysBefore(days: number): string {
  return new Date(NOW.getTime() - days * DAY).toISOString();
}

function retentionEvidence(outcomes: readonly ('correct' | 'incorrect')[]): readonly LearningEvidence[] {
  return outcomes.map((outcome, index) =>
    makeEvidence({
      evidence_id: `evd_retention${index}`,
      observations: [
        {
          outcome,
          score: outcome === 'correct' ? 1 : 0,
          weight: 1,
          aspect: 'retention',
          target_skill_id: FIXTURE_IDS.skill,
          raw: { index },
        },
      ],
    }),
  );
}

describe('spaced review policy (phase 02 §17)', () => {
  it('marks a skill due when its retention signal falls below the unit floor', () => {
    const schedule = buildReviewSchedule({
      graph: graph(),
      state: stateWith({ mastery: 0.9, confidence: 0.9, evidence_count: 4, retention_signal: 0.4, last_evidence_at: FIXTURE_INSTANT }),
      domainSlug: 'python',
      now: NOW,
    });

    expect(schedule.items).toHaveLength(1);
    const item = schedule.items[0]!;
    expect(item.due).toBe(true);
    expect(item.reason).toBe('retention_below_floor');
    expect(item.activity_type).toBe('review');
    // The floor is the unit's declared floor, not a hard-coded constant.
    expect(item.retention_floor).toBe(0.6);
    expect(schedule.retention_floor_breaches).toEqual([FIXTURE_IDS.skill]);
    expect(schedule.due_skill_ids).toEqual([FIXTURE_IDS.skill]);
  });

  it('marks a skill due once the spaced interval elapses, even with healthy retention', () => {
    const schedule = buildReviewSchedule({
      graph: graph(),
      state: stateWith({ evidence_count: 3, retention_signal: 1, last_evidence_at: daysBefore(14) }),
      domainSlug: 'python',
      now: NOW,
    });

    const item = schedule.items[0]!;
    expect(item.reason).toBe('interval_elapsed');
    expect(item.activity_type).toBe('retrieval_practice');
    expect(item.interval_days).toBe(3);
    expect(item.overdue_days).toBe(11);
    expect(schedule.retention_floor_breaches).toEqual([]);
  });

  it('escalates the interval with each successful review', () => {
    const schedule = buildReviewSchedule({
      graph: graph(),
      state: stateWith({ evidence_count: 6, retention_signal: 1, last_evidence_at: daysBefore(13) }),
      domainSlug: 'python',
      now: NOW,
      recentEvidence: retentionEvidence(['correct', 'correct']),
    });

    // initial 3 × 2² = 12 days, still under the unit's 90-day ceiling.
    expect(schedule.items[0]?.interval_days).toBe(12);
    expect(schedule.items[0]?.completed_reviews).toBe(2);
    expect(schedule.items[0]?.due).toBe(true);

    const healthy = buildReviewSchedule({
      graph: graph(),
      state: stateWith({ evidence_count: 6, retention_signal: 1, last_evidence_at: daysBefore(1) }),
      domainSlug: 'python',
      now: NOW,
      recentEvidence: retentionEvidence(['correct', 'correct']),
    });
    expect(healthy.items[0]?.due).toBe(false);
    expect(healthy.items[0]?.reason).toBe('interval_pending');
    expect(healthy.due_skill_ids).toEqual([]);
  });

  it('resets the interval when a review attempt fails', () => {
    const schedule = buildReviewSchedule({
      graph: graph(),
      state: stateWith({ evidence_count: 6, retention_signal: 1, last_evidence_at: daysBefore(4) }),
      domainSlug: 'python',
      now: NOW,
      recentEvidence: retentionEvidence(['correct', 'correct', 'incorrect']),
    });

    expect(schedule.items[0]?.completed_reviews).toBe(0);
    expect(schedule.items[0]?.interval_days).toBe(3);
  });

  it('never schedules review for a skill with no evidence, and respects an opted-out unit', () => {
    const noEvidence = buildReviewSchedule({
      graph: graph(),
      state: stateWith({ evidence_count: 0, retention_signal: 0, last_evidence_at: undefined }),
      domainSlug: 'python',
      now: NOW,
    });
    expect(noEvidence.items).toEqual([]);
    expect(noEvidence.due).toEqual([]);

    const optedOut = buildReviewSchedule({
      graph: graph({
        review_policy: { spaced_review: false, initial_interval_days: 3, interval_multiplier: 2, max_interval_days: 90, retention_floor: 0.9 },
      }),
      state: stateWith({ evidence_count: 2, retention_signal: 0.1, last_evidence_at: daysBefore(30) }),
      domainSlug: 'python',
      now: NOW,
    });
    // The unit opts out of spacing; the review policy is data, so it is honoured.
    expect(optedOut.items[0]?.retention_floor).toBe(0.9);
    expect(optedOut.items[0]?.due).toBe(true);
  });
});

describe('session pacing from the learning plan (phase 02 §16)', () => {
  it('pays review debt first and then fills the session with the next available unit', () => {
    const session = buildSessionPlan({
      graph: graph(),
      state: stateWith({ evidence_count: 4, retention_signal: 0.3, last_evidence_at: FIXTURE_INSTANT }),
      domainSlug: 'python',
      now: NOW,
      plan: makePlan({ pacing: { sessions_per_week: 2, minutes_per_session: 60 } }),
    });

    expect(session.sessions_per_week).toBe(2);
    expect(session.minutes_per_session).toBe(60);
    expect(session.review_skill_ids).toEqual([FIXTURE_IDS.skill]);
    expect(session.review_minutes).toBe(5);
    expect(session.unit_ids).toEqual([FIXTURE_IDS.unit]);
    expect(session.new_material_minutes).toBe(30);
    expect(session.total_minutes).toBe(35);
  });

  it('falls back to the schema pacing defaults when no plan is active', () => {
    const session = buildSessionPlan({
      graph: graph(),
      state: stateWith({ evidence_count: 1, retention_signal: 1, last_evidence_at: FIXTURE_INSTANT }),
      domainSlug: 'python',
      now: NOW,
      plan: null,
    });

    expect(session.sessions_per_week).toBe(3);
    expect(session.minutes_per_session).toBe(30);
    expect(session.review_minutes).toBe(0);
  });

  it('caps review so new material is never starved', () => {
    const manySkills = makeLearnerState({
      domains: {
        python: {
          domain_slug: 'python',
          skills: Object.fromEntries(
            [0, 1, 2, 3, 4, 5].map((index) => [
              `skl_skill${index}`,
              makeSkillState({
                skill_id: `skl_skill${index}`,
                evidence_count: 3,
                retention_signal: 0.2,
                last_evidence_at: FIXTURE_INSTANT,
              }),
            ]),
          ),
          mastery_projection: 0.5,
          confidence_projection: 0.5,
          active_plan_ref: null,
        },
      },
    });
    const multiUnit = new CurriculumGraph([
      makeLearningUnit({
        unit_id: 'unt_multi',
        skill_ids: [0, 1, 2, 3, 4, 5].map((index) => `skl_skill${index}`),
        review_policy: { spaced_review: true, initial_interval_days: 1, interval_multiplier: 1, max_interval_days: 1, retention_floor: 0.5 },
      }),
    ]);

    const session = buildSessionPlan({
      graph: multiUnit,
      state: manySkills,
      domainSlug: 'python',
      now: NOW,
      plan: makePlan({ pacing: { sessions_per_week: 3, minutes_per_session: 30 } }),
    });

    // 30 minutes × 40% = a 12-minute review budget, so at most two 5-minute items
    // are planned before the ceiling is respected.
    expect(session.review_skill_ids).toHaveLength(2);
    expect(session.review_minutes).toBe(10);
    expect(session.review_saturated).toBe(true);
  });
});
