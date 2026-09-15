import type { ActivityType } from '@lpa/contracts';
import { selectActivityType } from '@lpa/activities';
import { clamp01, roundTo } from '@lpa/shared-kernel';

import type { DecisionFeatures } from './features.js';
import { scorePriority, type PriorityResult, type PriorityWeights } from './priority.js';

/**
 * Candidate actions and policy filtering — phase 01 §16, layers 4 and 5.
 *
 * `Candidate Actions → Policy/Constraint Filter → Next Best Learning Action`
 *
 * The candidate set is generated deterministically from the gap signals, then a
 * policy filter may reject candidates outright. Rejections are recorded as
 * constraints rather than silently dropped.
 */

export interface CandidateAction {
  readonly skill_id: string;
  readonly activity_type: ActivityType;
  readonly rule_id: string;
  readonly priority: number;
  readonly rationale: readonly string[];
  readonly contributions: PriorityResult['contributions'];
  readonly features: DecisionFeatures;
}

export interface RejectedCandidate {
  readonly skill_id: string;
  readonly activity_type: ActivityType;
  readonly code: 'goal_mismatch' | 'prerequisite_unmet' | 'session_time_budget' | 'policy_block' | 'budget_block';
  readonly message: string;
  readonly blocking: boolean;
}

export interface CandidateSet {
  readonly candidates: readonly CandidateAction[];
  readonly rejected: readonly RejectedCandidate[];
}

export function buildCandidates(
  features: readonly DecisionFeatures[],
  repeatedFailures: Readonly<Record<string, number>>,
  weights: PriorityWeights,
  /** Skills whose failure streak already had re-modelling material served. */
  remediationServed: Readonly<Record<string, boolean>> = {},
): CandidateSet {
  const candidates = features.map((feature) => {
    const selection = selectActivityType({
      mastery: feature.mastery,
      confidence: feature.confidence,
      evidence_count: feature.evidence_count,
      trend: feature.trend,
      retention_signal: feature.retention_signal,
      prerequisite_status: feature.prerequisite_status,
      repeated_failure_count: repeatedFailures[feature.skill_id] ?? 0,
      weakest_aspect: feature.weakest_aspect,
      remediation_served: remediationServed[feature.skill_id] === true,
    });

    const scored = scorePriority(feature, weights);
    return {
      skill_id: feature.skill_id,
      activity_type: selection.activity_type,
      rule_id: selection.rule_id,
      priority: scored.priority,
      rationale: selection.rationale,
      contributions: scored.contributions,
      features: feature,
    } satisfies CandidateAction;
  });

  return {
    candidates: candidates.sort(
      (left, right) => right.priority - left.priority || left.skill_id.localeCompare(right.skill_id),
    ),
    rejected: [],
  };
}

export interface PolicyFilterInput {
  readonly candidateSet: CandidateSet;
  readonly blockedDomains?: readonly string[];
  readonly requireGoalAlignment: boolean;
  readonly minGoalRelevance: number;
  readonly maxCandidates: number;
}

/**
 * Policy filter.
 *
 * Blocking rejections remove a candidate from selection; non-blocking ones are
 * recorded as constraints on the chosen decision so the learner can see why an
 * otherwise sensible action was not chosen.
 */
export function applyPolicyFilter(input: PolicyFilterInput): CandidateSet {
  const kept: CandidateAction[] = [];
  const rejected: RejectedCandidate[] = [...input.candidateSet.rejected];

  for (const candidate of input.candidateSet.candidates) {
    if (input.blockedDomains?.includes(candidate.features.domain_slug) === true) {
      rejected.push({
        skill_id: candidate.skill_id,
        activity_type: candidate.activity_type,
        code: 'policy_block',
        message: `domain ${candidate.features.domain_slug} is currently blocked by policy`,
        blocking: true,
      });
      continue;
    }

    if (input.requireGoalAlignment && candidate.features.goal_relevance < input.minGoalRelevance) {
      rejected.push({
        skill_id: candidate.skill_id,
        activity_type: candidate.activity_type,
        code: 'goal_mismatch',
        message:
          `goal relevance ${candidate.features.goal_relevance.toFixed(2)} is below the policy floor ` +
          `${input.minGoalRelevance.toFixed(2)}`,
        blocking: false,
      });
      continue;
    }

    kept.push(candidate);
  }

  return { candidates: kept.slice(0, input.maxCandidates), rejected };
}

/** Effort-aware priority adjustment, kept deterministic and explicit. */
export function applySessionBudget(
  candidate: CandidateAction,
  estimatedMinutes: number,
  sessionMinutes: number,
): CandidateAction {
  const pressure = sessionMinutes <= 0 ? 1 : clamp01(estimatedMinutes / sessionMinutes);
  return { ...candidate, priority: roundTo(clamp01(candidate.priority * (1.2 - 0.4 * pressure)), 4) };
}
