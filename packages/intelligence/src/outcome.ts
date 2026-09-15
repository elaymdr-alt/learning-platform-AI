import type { DecisionOutcomeRef, LearningEvidence, LearningDecision } from '@lpa/contracts';
import { clamp01, mean, roundTo } from '@lpa/shared-kernel';

/**
 * Outcome measurement — phase 05 §16, layer 6 of 6, and phase 01 §18.
 *
 * "Every recommendation should eventually be evaluated against observed learner
 * outcome." Without this the platform can never tell whether its decisions were
 * good, so the metric is part of the contract rather than an afterthought.
 */

export interface OutcomeEvaluationInput {
  readonly decision: LearningDecision;
  /** Whether the learner actually took the recommended action. */
  readonly accepted: boolean;
  readonly masteryBefore: number;
  readonly masteryAfter: number;
  readonly newEvidence: readonly LearningEvidence[];
  readonly now: Date;
  readonly outcomeId: string;
}

export function evaluateDecisionOutcome(input: OutcomeEvaluationInput): DecisionOutcomeRef {
  return {
    outcome_id: input.outcomeId,
    evaluated_at: input.now.toISOString(),
    accepted: input.accepted,
    observed_mastery_delta: roundTo(
      clamp01(input.masteryAfter) - clamp01(input.masteryBefore),
      4,
    ),
    evidence_refs: input.newEvidence.map((evidence) => evidence.evidence_id),
  };
}

/**
 * Decision quality metrics — phase 01 §18.
 *
 * Measures recommendation acceptance, learning outcome, unnecessary switching,
 * prerequisite violations, repeated-gap rate and confidence calibration.
 */
export interface DecisionQualityRecord {
  readonly decision: LearningDecision;
  readonly outcome: DecisionOutcomeRef | null;
  /** Whether the decision respected prerequisite gating. */
  readonly prerequisite_respected: boolean;
}

export interface DecisionQualityMetrics {
  readonly decisions: number;
  readonly evaluated: number;
  readonly acceptance_rate: number | null;
  readonly mean_mastery_delta: number | null;
  readonly unnecessary_switching_rate: number;
  readonly prerequisite_violation_rate: number;
  readonly repeated_gap_rate: number;
  /** |confidence − success| averaged; lower is better calibrated. */
  readonly confidence_calibration_error: number | null;
}

export function computeDecisionQualityMetrics(
  records: readonly DecisionQualityRecord[],
): DecisionQualityMetrics {
  const evaluated = records.filter((record) => record.outcome !== null);
  const deltas = evaluated.map((record) => (record.outcome as DecisionOutcomeRef).observed_mastery_delta);
  const successes = deltas.map((delta) => (delta > 0.02 ? 1 : 0));

  const domainSequence = records.map((record) => record.decision.target_domain);
  let switches = 0;
  for (let index = 1; index < domainSequence.length; index += 1) {
    if (domainSequence[index] !== domainSequence[index - 1]) switches += 1;
  }

  const targetSequence = records.map((record) => record.decision.target_skill_id ?? 'none');
  const seen = new Map<string, number>();
  let repeatedGaps = 0;
  for (const target of targetSequence) {
    const count = (seen.get(target) ?? 0) + 1;
    seen.set(target, count);
    if (count > 2) repeatedGaps += 1;
  }

  const prerequisites = records.map((record) => (record.prerequisite_respected ? 0 : 1));
  const confidences = evaluated.map((record) => record.decision.confidence);

  return {
    decisions: records.length,
    evaluated: evaluated.length,
    acceptance_rate:
      evaluated.length === 0
        ? null
        : roundTo(evaluated.filter((record) => (record.outcome as DecisionOutcomeRef).accepted).length / evaluated.length, 4),
    mean_mastery_delta: deltas.length === 0 ? null : roundTo(mean(deltas), 4),
    unnecessary_switching_rate: records.length < 2 ? 0 : roundTo(switches / (records.length - 1), 4),
    prerequisite_violation_rate: records.length === 0 ? 0 : roundTo(mean(prerequisites) ?? 0, 4),
    repeated_gap_rate: records.length === 0 ? 0 : roundTo(repeatedGaps / records.length, 4),
    confidence_calibration_error:
      confidences.length === 0
        ? null
        : roundTo(mean(confidences.map((confidence, index) => Math.abs(confidence - (successes[index] ?? 0)))), 4),
  };
}
