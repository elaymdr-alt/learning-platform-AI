import type {
  CapabilityAspect,
  DomainSlug,
  LearningEvidence,
  LearnerState,
  PrerequisiteStatus,
  Trend,
} from '@lpa/contracts';
import { clamp01, daysBetween, decay } from '@lpa/shared-kernel';

/**
 * Feature extraction — phase 05 §16, layer 1 of 6.
 *
 * `Feature extraction → State estimation → Decision scoring → Recommendation →
 * Explanation → Outcome measurement`
 *
 * Keeping extraction separate is what stops an LLM from becoming an opaque
 * end-to-end decision engine: every signal here is a bounded number with a
 * documented derivation, and nothing is inferred by a model.
 */

export interface DecisionFeatures {
  readonly skill_id: string;
  readonly domain_slug: DomainSlug;
  readonly label: string;

  // --- bounded signals in [0, 1], all "higher means more urgent" -----------
  /** 1 − mastery: how far the demonstrated capability is from target. */
  readonly gap_magnitude: number;
  /** Curriculum/goal importance of this skill. */
  readonly importance: number;
  /** How strongly an unmet prerequisite blocks progress on this skill. */
  readonly prerequisite_blocking: number;
  /** Alignment with the learner's stated goals. */
  readonly goal_relevance: number;
  /** 1 − retention_signal: risk that the capability has decayed. */
  readonly retention_risk: number;
  /** Evidence of decline on recent observation. */
  readonly regression_risk: number;
  /** 1 − confidence: how little is known about this skill. */
  readonly uncertainty: number;
  /** Repetition of the same failure. */
  readonly repeated_failure: number;
  /** How stale the newest evidence is; fresh evidence lowers urgency. */
  readonly evidence_staleness: number;
  /** Heuristic estimate of learning value per unit of effort. */
  readonly estimated_impact: number;

  // --- raw context carried through for scoring, presentation and explanation
  readonly mastery: number;
  readonly confidence: number;
  readonly evidence_count: number;
  readonly trend: Trend;
  readonly retention_signal: number;
  readonly prerequisite_status: PrerequisiteStatus;
  readonly weakest_aspect: CapabilityAspect;
  readonly evidence_refs: readonly string[];
}

export interface FeatureExtractionInput {
  readonly state: LearnerState;
  readonly now: Date;
  /** Restrict extraction to one domain; otherwise every domain is scanned. */
  readonly domainSlug?: DomainSlug;
  /** Evidence history used for recency and repeated-failure detection. */
  readonly recentEvidence?: readonly LearningEvidence[];
  /** Weakest evidenced aspect per skill, from assessment/diagnostic analysis. */
  readonly aspectsBySkill?: Readonly<Record<string, Partial<Record<CapabilityAspect, number>>>>;
  /** Consecutive failure counts per skill, from history. */
  readonly repeatedFailures?: Readonly<Record<string, number>>;
  /**
   * Curriculum-derived prerequisite status per skill.
   *
   * Optional override: the canonical state carries the last status a state
   * update stamped, while the curriculum planner can recompute it from the
   * current graph and the current mastery. Passing it keeps the two from
   * disagreeing without letting anything write state outside the evidence path.
   */
  readonly prerequisiteStatusBySkill?: Readonly<Record<string, PrerequisiteStatus>>;
  /** Days after which evidence is considered fully stale. */
  readonly stalenessHalfLifeDays?: number;
}

export const DEFAULT_STALENESS_HALF_LIFE_DAYS = 14;

export function extractFeatures(input: FeatureExtractionInput): readonly DecisionFeatures[] {
  const { state, now } = input;
  const goalWeights = goalRelevance(state);
  const evidenceBySkill = groupEvidenceBySkill(input.recentEvidence ?? []);
  const halfLife = input.stalenessHalfLifeDays ?? DEFAULT_STALENESS_HALF_LIFE_DAYS;

  const features: DecisionFeatures[] = [];

  for (const [domainSlug, domain] of Object.entries(state.domains)) {
    if (input.domainSlug !== undefined && domainSlug !== input.domainSlug) continue;

    for (const skillState of Object.values(domain.skills)) {
      const skillEvidence = evidenceBySkill.get(skillState.skill_id) ?? [];
      const lastEvidenceAt = skillState.last_evidence_at ?? latestObservedAt(skillEvidence);
      const staleness = lastEvidenceAt === undefined ? 1 : clamp01(1 - decay(daysBetween(lastEvidenceAt, now), halfLife));

      const importance = clamp01(
        Math.max(goalWeights.get(`${domainSlug}:${skillState.skill_id}`) ?? 0, goalWeights.get(domainSlug) ?? 0, 0.3),
      );
      const goalRelevanceValue = clamp01(goalWeights.get(`${domainSlug}:${skillState.skill_id}`) ?? goalWeights.get(domainSlug) ?? 0.4);
      const gapMagnitude = clamp01(1 - skillState.mastery);
      const uncertainty = clamp01(1 - skillState.confidence);
      const repeatedFailure = clamp01((input.repeatedFailures?.[skillState.skill_id] ?? 0) / 3);
      const prerequisiteStatus =
        input.prerequisiteStatusBySkill?.[skillState.skill_id] ?? skillState.prerequisite_status;

      features.push({
        skill_id: skillState.skill_id,
        domain_slug: domainSlug as DomainSlug,
        label: skillState.label,
        gap_magnitude: gapMagnitude,
        importance,
        prerequisite_blocking: prerequisiteBlockingOf(prerequisiteStatus),
        goal_relevance: goalRelevanceValue,
        retention_risk: clamp01(1 - skillState.retention_signal),
        regression_risk: skillState.trend === 'declining' ? 1 : 0,
        uncertainty,
        repeated_failure: repeatedFailure,
        evidence_staleness: staleness,
        estimated_impact: estimateImpact(gapMagnitude, goalRelevanceValue, uncertainty, repeatedFailure),
        mastery: skillState.mastery,
        confidence: skillState.confidence,
        evidence_count: skillState.evidence_count,
        trend: skillState.trend,
        retention_signal: skillState.retention_signal,
        prerequisite_status: prerequisiteStatus,
        weakest_aspect: weakestAspectOf(skillState.skill_id, skillEvidence, input.aspectsBySkill),
        evidence_refs: skillState.evidence_refs,
      });
    }
  }

  return features.sort((left, right) => left.skill_id.localeCompare(right.skill_id));
}

/**
 * Goal relevance weights.
 *
 * `goals[].goal_relevance_weights` may key either a domain slug or a
 * `domain:skill` pair; both forms are accepted and merged.
 */
function goalRelevance(state: LearnerState): Map<string, number> {
  const weights = new Map<string, number>();
  for (const goal of state.goals) {
    if (goal.status !== 'active') continue;
    for (const [key, value] of Object.entries(goal.goal_relevance_weights)) {
      weights.set(key, Math.max(weights.get(key) ?? 0, value));
    }
    for (const domain of goal.target_domains) {
      weights.set(domain, Math.max(weights.get(domain) ?? 0, 1));
    }
  }
  return weights;
}

function prerequisiteBlockingOf(status: PrerequisiteStatus): number {
  switch (status) {
    case 'blocked':
      return 1;
    case 'unknown':
      return 0.5;
    case 'not_applicable':
      return 0;
    default:
      return 0;
  }
}

/**
 * Heuristic impact estimate — deliberately simple and inspectable.
 *
 * `impact = gap × (0.5 + 0.5 × goal_relevance) × (1 − 0.3 × uncertainty)`,
 * boosted by repeated failure. These constants are baselines: phase 11
 * evaluation and phase 13 experimentation are what calibrate them.
 */
function estimateImpact(
  gapMagnitude: number,
  goalRelevanceValue: number,
  uncertainty: number,
  repeatedFailure: number,
): number {
  const base = gapMagnitude * (0.5 + 0.5 * goalRelevanceValue) * (1 - 0.3 * uncertainty);
  const boosted = base * (1 + 0.5 * repeatedFailure);
  return clamp01(boosted);
}

function groupEvidenceBySkill(
  evidence: readonly LearningEvidence[],
): Map<string, LearningEvidence[]> {
  const grouped = new Map<string, LearningEvidence[]>();
  for (const record of evidence) {
    for (const skillId of new Set(
      record.observations
        .map((observation) => observation.target_skill_id)
        .filter((value): value is string => value !== undefined),
    )) {
      const bucket = grouped.get(skillId) ?? [];
      bucket.push(record);
      grouped.set(skillId, bucket);
    }
  }
  return grouped;
}

function latestObservedAt(evidence: readonly LearningEvidence[]): string | undefined {
  return evidence
    .map((record) => record.observed_at)
    .sort()
    .at(-1);
}

/**
 * Weakest evidenced aspect.
 *
 * Deterministic: averaged observation scores per aspect, lowest score wins, and
 * ties fall back to an explicit aspect order so the result is stable.
 */
const ASPECT_PRECEDENCE: readonly CapabilityAspect[] = [
  'practical_skill',
  'problem_solving',
  'debugging',
  'application',
  'transfer',
  'conceptual_understanding',
  'knowledge',
  'retention',
  'mastery',
];

function weakestAspectOf(
  skillId: string,
  evidence: readonly LearningEvidence[],
  aspectsBySkill?: Readonly<Record<string, Partial<Record<CapabilityAspect, number>>>>,
): CapabilityAspect {
  const provided = aspectsBySkill?.[skillId];
  if (provided !== undefined && Object.keys(provided).length > 0) {
    return weakestFromScores(provided);
  }

  const totals = new Map<CapabilityAspect, { sum: number; count: number }>();
  for (const record of evidence) {
    for (const observation of record.observations) {
      if (observation.target_skill_id !== undefined && observation.target_skill_id !== skillId) continue;
      const current = totals.get(observation.aspect) ?? { sum: 0, count: 0 };
      totals.set(observation.aspect, { sum: current.sum + observation.score, count: current.count + 1 });
    }
  }

  if (totals.size === 0) return 'conceptual_understanding';

  const scores: Partial<Record<CapabilityAspect, number>> = {};
  for (const [aspect, value] of totals) scores[aspect] = value.sum / value.count;
  return weakestFromScores(scores);
}

function weakestFromScores(scores: Partial<Record<CapabilityAspect, number>>): CapabilityAspect {
  let weakest = ASPECT_PRECEDENCE[0] as CapabilityAspect;
  let lowest = Number.POSITIVE_INFINITY;
  for (const aspect of ASPECT_PRECEDENCE) {
    const score = scores[aspect];
    if (score === undefined) continue;
    if (score < lowest) {
      lowest = score;
      weakest = aspect;
    }
  }
  return weakest;
}
