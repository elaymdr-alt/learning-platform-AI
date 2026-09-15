import type {
  DomainSlug,
  LearningEvidence,
  LearningPlan,
  LearningUnit,
  LearnerState,
  SkillState,
} from '@lpa/contracts';
import { CurriculumGraph } from '@lpa/curriculum';
import { clamp01, roundTo } from '@lpa/shared-kernel';

import { buildDomainPlan } from './plan.js';

/**
 * Review scheduling and session pacing — phase 02 §16/§18 executed against real
 * learner state (phase 03 §17 `Continue/Adapt`).
 *
 * Two policies that already exist as *data* become executable here:
 *
 *  - `ReviewPolicy` on each learning unit (spaced review, initial interval,
 *    interval multiplier, max interval, retention floor),
 *  - `LearningPlan.pacing` (sessions per week, minutes per session).
 *
 * Both are pure projections: they read canonical state and evidence and write
 * nothing. Like `plan.ts`, everything here is derived, therefore rebuildable,
 * therefore not part of the canonical data surface (phase 07 §16).
 *
 * The retention floor is what makes this evidence-driven rather than
 * calendar-driven: a skill whose `retention_signal` has decayed below the floor
 * is due for review *now*, whatever the elapsed interval says.
 */

/** Why a skill is (or is not) due for review, machine-readable and explainable. */
export type ReviewReason =
  | 'retention_below_floor'
  | 'interval_elapsed'
  | 'interval_pending';

export interface ReviewItem {
  readonly skill_id: string;
  readonly label: string;
  readonly unit_id: string;
  readonly unit_title: string;
  readonly retention_signal: number;
  readonly retention_floor: number;
  /** Escalating spaced-review interval in days, from the unit's review policy. */
  readonly interval_days: number;
  /** Retention-aspect observations this interval was derived from. */
  readonly completed_reviews: number;
  readonly last_evidence_at: string | null;
  readonly due_at: string | null;
  readonly overdue_days: number;
  readonly due: boolean;
  readonly reason: ReviewReason;
  /** Which activity the teaching loop should serve when this item is selected. */
  readonly activity_type: 'review' | 'retrieval_practice';
}

export interface ReviewSchedule {
  readonly domain_slug: DomainSlug;
  readonly generated_at: string;
  readonly policy_version: string;
  /** Every skill that carries a review policy, in curriculum order. */
  readonly items: readonly ReviewItem[];
  /** The subset that is due, most overdue first. */
  readonly due: readonly ReviewItem[];
  readonly due_skill_ids: readonly string[];
  readonly retention_floor_breaches: readonly string[];
}

export interface ReviewScheduleInput {
  readonly graph: CurriculumGraph;
  readonly state: LearnerState;
  readonly domainSlug: DomainSlug;
  readonly now: Date;
  /** Evidence history; retention-aspect observations escalate the interval. */
  readonly recentEvidence?: readonly LearningEvidence[];
  readonly policyVersion?: string;
}

export const DEFAULT_REVIEW_POLICY_VERSION = 'review-policy@1.0.0';

/** Builds the review schedule for one domain. */
export function buildReviewSchedule(input: ReviewScheduleInput): ReviewSchedule {
  const { graph, state, domainSlug, now } = input;
  const plan = buildDomainPlan(graph, state, domainSlug);
  const unitById = new Map(graph.units().map((unit) => [unit.unit_id, unit]));
  const skills = state.domains[domainSlug]?.skills ?? {};
  const completedReviews = retentionReviewCounts(input.recentEvidence ?? []);

  const items: ReviewItem[] = [];
  for (const readiness of plan.units) {
    const unit = unitById.get(readiness.unit_id);
    if (unit === undefined) continue;
    for (const skillId of unit.skill_ids) {
      const skill = skills[skillId];
      // Nothing has been learned yet, so there is nothing to review
      // (phase 04 §17: no fabricated capability, no fabricated review).
      if (skill === undefined || skill.evidence_count === 0) continue;
      items.push(reviewItem(unit, skill, completedReviews.get(skillId) ?? 0, now));
    }
  }

  const due = items
    .filter((item) => item.due)
    .sort((left, right) => right.overdue_days - left.overdue_days || left.skill_id.localeCompare(right.skill_id));

  return {
    domain_slug: domainSlug,
    generated_at: now.toISOString(),
    policy_version: input.policyVersion ?? DEFAULT_REVIEW_POLICY_VERSION,
    items,
    due,
    due_skill_ids: due.map((item) => item.skill_id),
    retention_floor_breaches: items
      .filter((item) => item.reason === 'retention_below_floor')
      .map((item) => item.skill_id),
  };
}

/**
 * Pacing — how much of a session the plan can actually carry.
 *
 * Review debt is paid first (it protects the capability already earned), then the
 * remaining minutes are filled with the next available units in curriculum order.
 * At least one unit is always planned when one is available, so pacing never
 * produces an empty session for a learner who has work to do.
 */
export interface SessionPlanInput extends ReviewScheduleInput {
  /** The learner's active plan. Absent means the schema defaults apply. */
  readonly plan?: LearningPlan | null;
  /** Minutes a single review item is expected to take. */
  readonly review_minutes_each?: number;
  /** Share of the session review may consume, so new learning is never starved. */
  readonly max_review_share?: number;
}

export interface PlannedUnit {
  readonly unit_id: string;
  readonly title: string;
  readonly estimated_minutes: number;
  readonly cumulative_minutes: number;
}

export interface SessionPlan {
  readonly domain_slug: DomainSlug;
  readonly generated_at: string;
  readonly sessions_per_week: number;
  readonly minutes_per_session: number;
  readonly review_minutes: number;
  readonly new_material_minutes: number;
  readonly total_minutes: number;
  readonly review_skill_ids: readonly string[];
  readonly units: readonly PlannedUnit[];
  readonly unit_ids: readonly string[];
  /** True when review debt is larger than the review budget allows to pay. */
  readonly review_saturated: boolean;
}

export const DEFAULT_PACING = { sessions_per_week: 3, minutes_per_session: 30 } as const;

export function buildSessionPlan(input: SessionPlanInput): SessionPlan {
  const { graph, state, domainSlug } = input;
  const pacing = input.plan?.pacing ?? DEFAULT_PACING;
  const minutesPerSession = pacing.minutes_per_session;
  const reviewEach = input.review_minutes_each ?? 5;
  const maxReviewShare = input.max_review_share ?? 0.4;

  const schedule = buildReviewSchedule(input);
  const readiness = buildDomainPlan(graph, state, domainSlug);
  const unitById = new Map(graph.units().map((unit) => [unit.unit_id, unit]));

  // Review budget is capped, and at least one review always fits when any is due,
  // so a long review queue cannot silently consume the whole session.
  const reviewBudget = Math.max(reviewEach, roundTo(minutesPerSession * maxReviewShare, 0));
  const reviewSkillIds: string[] = [];
  let reviewMinutes = 0;
  for (const item of schedule.due) {
    if (reviewMinutes + reviewEach > reviewBudget) break;
    reviewSkillIds.push(item.skill_id);
    reviewMinutes += reviewEach;
  }

  const planned: PlannedUnit[] = [];
  let cursor = reviewMinutes;
  for (const unit of readiness.units) {
    if (!unit.available) continue;
    const definition = unitById.get(unit.unit_id);
    if (definition === undefined) continue;
    const minutes = definition.estimated_minutes;
    if (cursor + minutes > minutesPerSession) {
      // A unit that does not fit is skipped, except when nothing at all has been
      // planned and no review is due — a session must not come back empty for a
      // learner who has work available.
      if (planned.length > 0 || reviewMinutes > 0) continue;
    }
    cursor += minutes;
    planned.push({
      unit_id: definition.unit_id,
      title: definition.title,
      estimated_minutes: minutes,
      cumulative_minutes: cursor,
    });
    if (cursor >= minutesPerSession) break;
  }

  return {
    domain_slug: domainSlug,
    generated_at: input.now.toISOString(),
    sessions_per_week: pacing.sessions_per_week,
    minutes_per_session: minutesPerSession,
    review_minutes: reviewMinutes,
    new_material_minutes: Math.max(0, cursor - reviewMinutes),
    total_minutes: cursor,
    review_skill_ids: reviewSkillIds,
    units: planned,
    unit_ids: planned.map((unit) => unit.unit_id),
    review_saturated: schedule.due.length > reviewSkillIds.length,
  };
}

function reviewItem(
  unit: LearningUnit,
  skill: SkillState,
  completedReviews: number,
  now: Date,
): ReviewItem {
  const policy = unit.review_policy;
  const intervalDays = roundTo(
    Math.min(policy.max_interval_days, policy.initial_interval_days * policy.interval_multiplier ** completedReviews),
    2,
  );

  const lastEvidenceAt = skill.last_evidence_at ?? null;
  const dueAt = lastEvidenceAt === null ? null : new Date(Date.parse(lastEvidenceAt) + intervalDays * 86_400_000);
  const elapsedDays = dueAt === null ? 0 : roundTo((now.getTime() - dueAt.getTime()) / 86_400_000, 2);

  const floorBreached = clamp01(skill.retention_signal) < policy.retention_floor;
  const intervalElapsed = elapsedDays >= 0;

  const reason: ReviewReason = floorBreached
    ? 'retention_below_floor'
    : intervalElapsed
      ? 'interval_elapsed'
      : 'interval_pending';

  return {
    skill_id: skill.skill_id,
    label: skill.label,
    unit_id: unit.unit_id,
    unit_title: unit.title,
    retention_signal: clamp01(skill.retention_signal),
    retention_floor: policy.retention_floor,
    interval_days: intervalDays,
    completed_reviews: completedReviews,
    last_evidence_at: lastEvidenceAt,
    due_at: dueAt === null ? null : dueAt.toISOString(),
    // A floor breach is due regardless of the calendar: it is never "early".
    overdue_days: Math.max(0, elapsedDays),
    due: floorBreached || intervalElapsed,
    reason,
    activity_type: floorBreached ? 'review' : 'retrieval_practice',
  };
}

/**
 * Successful retention-aspect observations per skill.
 *
 * This is what makes the interval *spaced*: each completed retrieval attempt
 * lengthens the next one, up to the unit's maximum. A failed attempt resets the
 * count, because the interval was evidently too long.
 */
function retentionReviewCounts(evidence: readonly LearningEvidence[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const record of evidence) {
    for (const observation of record.observations) {
      if (observation.aspect !== 'retention') continue;
      const skillId = observation.target_skill_id;
      if (skillId === undefined) continue;
      counts.set(skillId, observation.outcome === 'incorrect' ? 0 : (counts.get(skillId) ?? 0) + 1);
    }
  }
  return counts;
}
