import type { DecisionReasonCode } from '@lpa/contracts';
import { clamp01, roundTo } from '@lpa/shared-kernel';

import type { DecisionFeatures } from './features.js';

/**
 * Priority scoring — phase 01 §16, layer 3 of 6.
 *
 * Priority is derived from multiple dimensions rather than a single weakness
 * score, and the score is a deterministic weighted mean so it can be explained
 * from its parts (master §P7). An AI layer may later *enrich* the explanation;
 * it may never compute the number.
 */

export type PrioritySignalKey =
  | 'gap_magnitude'
  | 'importance'
  | 'prerequisite_blocking'
  | 'goal_relevance'
  | 'retention_risk'
  | 'regression_risk'
  | 'uncertainty'
  | 'repeated_failure'
  | 'evidence_staleness'
  | 'estimated_impact';

/** Signal → the decision reason it explains (phase 01 §16 reason codes). */
export const SIGNAL_REASONS: Readonly<Record<PrioritySignalKey, readonly DecisionReasonCode[]>> = {
  gap_magnitude: ['knowledge_gap', 'skill_gap'],
  importance: ['estimated_learning_impact'],
  prerequisite_blocking: ['prerequisite_blocking'],
  goal_relevance: ['goal_relevance'],
  retention_risk: ['retention_decay'],
  regression_risk: ['regression_detected'],
  uncertainty: ['high_uncertainty'],
  repeated_failure: ['repeated_failure'],
  evidence_staleness: ['recent_evidence'],
  estimated_impact: ['estimated_learning_impact'],
};

export type PriorityWeights = Readonly<Record<PrioritySignalKey, number>>;

/**
 * Baseline weights. They encode the approved priority ordering: an unmet
 * prerequisite and a real skill gap dominate; raw staleness is the weakest
 * signal. Phase 13 owns recalibration, recorded as a policy version.
 */
export const DEFAULT_PRIORITY_WEIGHTS: PriorityWeights = {
  gap_magnitude: 1.0,
  importance: 0.6,
  prerequisite_blocking: 1.2,
  goal_relevance: 0.8,
  retention_risk: 0.9,
  regression_risk: 0.7,
  uncertainty: 0.5,
  repeated_failure: 0.7,
  evidence_staleness: 0.3,
  estimated_impact: 1.0,
};

export interface SignalContribution {
  readonly signal: PrioritySignalKey;
  readonly value: number;
  readonly weight: number;
  /** value × weight ÷ total weight — the share of the final score. */
  readonly contribution: number;
}

export interface PriorityResult {
  readonly priority: number;
  readonly contributions: readonly SignalContribution[];
}

export function scorePriority(
  features: DecisionFeatures,
  weights: PriorityWeights = DEFAULT_PRIORITY_WEIGHTS,
): PriorityResult {
  const entries = Object.entries(weights) as [PrioritySignalKey, number][];
  const totalWeight = entries.reduce((total, [, weight]) => total + Math.abs(weight), 0);

  if (totalWeight === 0) {
    return { priority: 0, contributions: [] };
  }

  const contributions: SignalContribution[] = entries.map(([signal, weight]) => {
    const value = clamp01(features[signal]);
    return {
      signal,
      value: roundTo(value, 4),
      weight,
      contribution: roundTo((value * Math.abs(weight)) / totalWeight, 4),
    };
  });

  const priority = clamp01(contributions.reduce((total, entry) => total + entry.contribution, 0));
  return { priority: roundTo(priority, 4), contributions };
}

/**
 * Maps score contributions onto machine-readable reasons (phase 01 §19).
 *
 * Only material contributions are surfaced, ordered by contribution. The
 * resulting list explains the decision without replacing the evidence refs.
 */
export interface RationaleEntry {
  readonly code: DecisionReasonCode;
  readonly contribution: number;
  readonly detail: string;
}

export function buildRationale(
  features: DecisionFeatures,
  result: PriorityResult,
  options: { readonly minContribution?: number; readonly maxEntries?: number } = {},
): readonly RationaleEntry[] {
  const minContribution = options.minContribution ?? 0.02;
  const maxEntries = options.maxEntries ?? 6;

  const actionable = features.weakest_aspect === 'practical_skill' ||
    features.weakest_aspect === 'debugging' ||
    features.weakest_aspect === 'problem_solving' ||
    features.weakest_aspect === 'application' ||
    features.weakest_aspect === 'transfer';

  return result.contributions
    .filter((entry) => entry.contribution >= minContribution)
    .sort((left, right) => right.contribution - left.contribution || left.signal.localeCompare(right.signal))
    .slice(0, maxEntries)
    .map((entry) => ({
      code: SIGNAL_REASONS[entry.signal][entry.signal === 'gap_magnitude' && actionable ? 1 : 0] as DecisionReasonCode,
      contribution: entry.contribution,
      detail: describe(entry, features),
    }));
}

function describe(entry: SignalContribution, features: DecisionFeatures): string {
  const percent = (value: number): string => `${(value * 100).toFixed(0)}%`;
  switch (entry.signal) {
    case 'gap_magnitude':
      return `${features.weakest_aspect} gap: mastery ${features.mastery.toFixed(2)} (gap ${percent(entry.value)})`;
    case 'importance':
      return `curriculum and goal importance ${percent(entry.value)}`;
    case 'prerequisite_blocking':
      return `prerequisite status "${features.prerequisite_status}" (blocking ${percent(entry.value)})`;
    case 'goal_relevance':
      return `relevance to active learning goals ${percent(entry.value)}`;
    case 'retention_risk':
      return `retention signal ${features.retention_signal.toFixed(2)} (risk ${percent(entry.value)})`;
    case 'regression_risk':
      return entry.value > 0 ? 'recent evidence shows a decline' : 'no regression detected';
    case 'uncertainty':
      return `confidence ${features.confidence.toFixed(2)} over ${features.evidence_count} observations`;
    case 'repeated_failure':
      return `repeated failure level ${percent(entry.value)}`;
    case 'evidence_staleness':
      return `evidence staleness ${percent(entry.value)}`;
    case 'estimated_impact':
      return `estimated learning impact ${percent(entry.value)}`;
    default:
      return entry.signal;
  }
}
