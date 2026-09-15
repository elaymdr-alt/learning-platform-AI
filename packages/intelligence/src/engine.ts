import type {
  CapabilityAspect,
  DecisionConstraint,
  DecisionReason,
  DomainSlug,
  ExpectedOutcome,
  LearningDecision,
  LearningEvidence,
  LearnerState,
  PrerequisiteStatus,
} from '@lpa/contracts';
import { stateFingerprint } from '@lpa/learner-state';
import { clamp01, lpaError, ok, roundTo, type IdPrefix, type Result } from '@lpa/shared-kernel';

import { buildCandidates, applyPolicyFilter, applySessionBudget, type CandidateAction, type RejectedCandidate } from './candidates.js';
import { extractFeatures, type DecisionFeatures } from './features.js';
import { buildRationale, DEFAULT_PRIORITY_WEIGHTS, type PriorityWeights } from './priority.js';

/**
 * Next-best-learning-action engine — phase 01 §16.
 *
 * Pipeline (each step deterministic and separately inspectable):
 *
 *   Learner State → Needs → Priority → Prerequisite Check →
 *   Candidate Actions → Policy Filter → Next Best Learning Action → Explanation
 *
 * Output is a decision object, never free-form prose. Phase 05 §16 keeps the
 * scoring layers separate so no model can become an opaque decision engine.
 */

export interface DecisionPolicy {
  readonly policy_version: string;
  readonly weights: PriorityWeights;
  /** Below this priority the engine decides to hold rather than act. */
  readonly min_priority: number;
  readonly require_goal_alignment: boolean;
  readonly min_goal_relevance: number;
  readonly blocked_domains: readonly string[];
  readonly max_candidates: number;
}

export const DEFAULT_DECISION_POLICY: DecisionPolicy = {
  policy_version: 'decision-policy@1.0.0',
  weights: DEFAULT_PRIORITY_WEIGHTS,
  min_priority: 0.25,
  require_goal_alignment: false,
  min_goal_relevance: 0.2,
  blocked_domains: [],
  max_candidates: 5,
};

export interface DecideInput {
  readonly learnerId: string;
  readonly state: LearnerState;
  readonly now: Date;
  readonly domainSlug?: DomainSlug;
  readonly recentEvidence?: readonly LearningEvidence[];
  readonly aspectsBySkill?: Readonly<Record<string, Partial<Record<CapabilityAspect, number>>>>;
  readonly repeatedFailures?: Readonly<Record<string, number>>;
  /** Curriculum-derived prerequisite status, recomputed by the planner. */
  readonly prerequisiteStatusBySkill?: Readonly<Record<string, PrerequisiteStatus>>;
  /** Skills whose failure streak already had re-modelling material served. */
  readonly remediationServed?: Readonly<Record<string, boolean>>;
  /** Session length used for effort-aware priority adjustment. */
  readonly sessionMinutes?: number;
  readonly policy?: DecisionPolicy;
  readonly traceId?: string;
  readonly workflowRef?: string;
}

export interface DecideOutcome {
  readonly decision: LearningDecision;
  readonly considered: readonly CandidateAction[];
  readonly rejected: readonly RejectedCandidate[];
}

export interface DecisionEngineDependencies {
  readonly idGenerator: (prefix: IdPrefix) => string;
  readonly engineVersion?: string;
}

export const DEFAULT_ENGINE_VERSION = 'decision-engine@0.1.0';

export class DecisionEngine {
  private readonly deps: DecisionEngineDependencies;

  public constructor(deps: DecisionEngineDependencies) {
    this.deps = deps;
  }

  public decide(input: DecideInput): Result<DecideOutcome> {
    const policy = input.policy ?? DEFAULT_DECISION_POLICY;
    const features = extractFeatures({
      state: input.state,
      now: input.now,
      ...(input.domainSlug === undefined ? {} : { domainSlug: input.domainSlug }),
      ...(input.recentEvidence === undefined ? {} : { recentEvidence: input.recentEvidence }),
      ...(input.aspectsBySkill === undefined ? {} : { aspectsBySkill: input.aspectsBySkill }),
      ...(input.repeatedFailures === undefined ? {} : { repeatedFailures: input.repeatedFailures }),
      ...(input.prerequisiteStatusBySkill === undefined
        ? {}
        : { prerequisiteStatusBySkill: input.prerequisiteStatusBySkill }),
    });

    // No recorded capability in this domain at all: the honest next action is to
    // gather evidence, not to teach against a guess (phase 01 §17).
    if (features.length === 0) {
      if (input.domainSlug === undefined) {
        return {
          ok: false,
          error: lpaError('VALIDATION_FAILED', 'no learner state in any domain: nothing to decide on', {
            details: { learner_id: input.learnerId },
          }),
        };
      }
      return ok({
        decision: this.assessmentDecision(input, policy),
        considered: [],
        rejected: [],
      });
    }

    const generated = buildCandidates(
      features,
      input.repeatedFailures ?? {},
      policy.weights,
      input.remediationServed ?? {},
    );
    const filtered = applyPolicyFilter({
      candidateSet: generated,
      ...(policy.blocked_domains.length === 0 ? {} : { blockedDomains: policy.blocked_domains }),
      requireGoalAlignment: policy.require_goal_alignment,
      minGoalRelevance: policy.min_goal_relevance,
      maxCandidates: policy.max_candidates,
    });

    const budgeted = filtered.candidates.map((candidate) =>
      input.sessionMinutes === undefined
        ? candidate
        : applySessionBudget(candidate, candidate.features.evidence_count > 0 ? 25 : 30, input.sessionMinutes),
    );
    const ranked = [...budgeted].sort(
      (left, right) => right.priority - left.priority || left.skill_id.localeCompare(right.skill_id),
    );

    const best = ranked[0];
    if (best === undefined || best.priority < policy.min_priority) {
      return ok({
        decision: this.holdDecision(input, policy, best),
        considered: ranked,
        rejected: filtered.rejected,
      });
    }

    return ok({
      decision: this.buildDecision(input, policy, best),
      considered: ranked,
      rejected: filtered.rejected,
    });
  }

  private buildDecision(input: DecideInput, policy: DecisionPolicy, candidate: CandidateAction): LearningDecision {
    const features = candidate.features;
    const rationaleEntries = buildRationale(
      features,
      { priority: candidate.priority, contributions: candidate.contributions },
    );

    const rationale: DecisionReason[] = [
      ...rationaleEntries.map((entry) => ({
        code: entry.code,
        contribution: entry.contribution,
        weight: 1,
        detail: entry.detail,
        evidence_refs: [...features.evidence_refs],
      })),
      ...candidate.rationale.map((detail) => ({
        code: 'estimated_learning_impact' as const,
        contribution: 0,
        weight: 0,
        detail: `${candidate.rule_id}: ${detail}`,
        evidence_refs: [...features.evidence_refs],
      })),
    ];

    const constraints: DecisionConstraint[] = [];
    if (features.prerequisite_status === 'blocked') {
      constraints.push({
        code: 'prerequisite_unmet',
        message: 'a prerequisite for this skill is not yet satisfied',
        blocking: true,
        policy_ref: policy.policy_version,
      });
    }

    const expectedOutcome: ExpectedOutcome = {
      statement: `${candidate.activity_type} on ${features.label} targeting ${features.weakest_aspect}`,
      target_skill_id: features.skill_id,
      expected_mastery_delta: roundTo(Math.min(0.25, clamp01(features.gap_magnitude) * 0.4), 4),
      expected_evidence_types: activityEvidenceTypes(candidate),
      horizon_days: 7,
    };

    return {
      decision_id: this.deps.idGenerator('dec'),
      learner_id: input.learnerId,
      target_domain: features.domain_slug,
      target_skill_id: features.skill_id,
      action_type: candidate.activity_type,
      priority: candidate.priority,
      rationale,
      evidence_refs: [...features.evidence_refs],
      confidence: features.confidence,
      constraints,
      expected_outcome: expectedOutcome,
      learner_state_ref: {
        learner_id: input.learnerId,
        snapshot_version: input.state.snapshot_version,
        fingerprint: stateFingerprint(input.state),
      },
      policy_version: policy.policy_version,
      engine_version: this.deps.engineVersion ?? DEFAULT_ENGINE_VERSION,
      ...(input.traceId === undefined ? {} : { trace_id: input.traceId }),
      ...(input.workflowRef === undefined ? {} : { workflow_ref: input.workflowRef }),
      outcome_ref: null,
      status: 'proposed',
      schema_version: '1.0.0',
      created_at: input.now.toISOString(),
      provenance: {
        produced_by: 'decision-engine',
        producer_version: this.deps.engineVersion ?? DEFAULT_ENGINE_VERSION,
        method: 'deterministic',
      },
    };
  }

  private assessmentDecision(input: DecideInput, policy: DecisionPolicy): LearningDecision {
    return {
      decision_id: this.deps.idGenerator('dec'),
      learner_id: input.learnerId,
      target_domain: input.domainSlug as DomainSlug,
      target_skill_id: null,
      action_type: 'assessment',
      priority: 0.6,
      rationale: [
        {
          code: 'high_uncertainty',
          contribution: 0.6,
          weight: 1,
          detail: 'no recorded capability for this domain: capability must be measured before it can be taught',
          evidence_refs: [],
        },
      ],
      evidence_refs: [],
      confidence: 0,
      constraints: [],
      expected_outcome: {
        statement: `establish a first capability estimate for ${String(input.domainSlug)}`,
        target_skill_id: null,
        expected_mastery_delta: 0,
        expected_evidence_types: ['assessment_result'],
        horizon_days: 1,
      },
      learner_state_ref: {
        learner_id: input.learnerId,
        snapshot_version: input.state.snapshot_version,
        fingerprint: stateFingerprint(input.state),
      },
      policy_version: policy.policy_version,
      engine_version: this.deps.engineVersion ?? DEFAULT_ENGINE_VERSION,
      ...(input.traceId === undefined ? {} : { trace_id: input.traceId }),
      ...(input.workflowRef === undefined ? {} : { workflow_ref: input.workflowRef }),
      outcome_ref: null,
      status: 'proposed',
      schema_version: '1.0.0',
      created_at: input.now.toISOString(),
      provenance: {
        produced_by: 'decision-engine',
        producer_version: this.deps.engineVersion ?? DEFAULT_ENGINE_VERSION,
        method: 'deterministic',
      },
    };
  }

  private holdDecision(
    input: DecideInput,
    policy: DecisionPolicy,
    best: CandidateAction | undefined,
  ): LearningDecision {
    const constraint: DecisionConstraint = {
      code: 'policy_block',
      message:
        best === undefined
          ? 'no candidate action survived the policy filter'
          : `best candidate priority ${best.priority} is below the policy floor ${policy.min_priority}`,
      blocking: false,
      policy_ref: policy.policy_version,
    };

    return {
      decision_id: this.deps.idGenerator('dec'),
      learner_id: input.learnerId,
      target_domain: (input.domainSlug ?? best?.features.domain_slug ?? 'python') as DomainSlug,
      target_skill_id: best?.skill_id ?? null,
      action_type: 'hold',
      priority: best?.priority ?? 0,
      rationale: [
        {
          code: 'policy_constraint',
          contribution: 0,
          weight: 0,
          detail: constraint.message,
          evidence_refs: [],
        },
      ],
      evidence_refs: best === undefined ? [] : [...best.features.evidence_refs],
      confidence: best?.features.confidence ?? 0,
      constraints: [constraint],
      expected_outcome: {
        statement: 'no action scheduled; the learner should not be interrupted without a reason',
        target_skill_id: best?.skill_id ?? null,
        expected_mastery_delta: 0,
        expected_evidence_types: [],
        horizon_days: 3,
      },
      learner_state_ref: {
        learner_id: input.learnerId,
        snapshot_version: input.state.snapshot_version,
        fingerprint: stateFingerprint(input.state),
      },
      policy_version: policy.policy_version,
      engine_version: this.deps.engineVersion ?? DEFAULT_ENGINE_VERSION,
      ...(input.traceId === undefined ? {} : { trace_id: input.traceId }),
      ...(input.workflowRef === undefined ? {} : { workflow_ref: input.workflowRef }),
      outcome_ref: null,
      status: 'proposed',
      schema_version: '1.0.0',
      created_at: input.now.toISOString(),
      provenance: {
        produced_by: 'decision-engine',
        producer_version: this.deps.engineVersion ?? DEFAULT_ENGINE_VERSION,
        method: 'deterministic',
      },
    };
  }
}

function activityEvidenceTypes(candidate: CandidateAction): string[] {
  switch (candidate.activity_type) {
    case 'assessment':
      return ['assessment_result', 'answer_analysis'];
    case 'debugging':
      return ['practical_task', 'repeated_mistake'];
    case 'guided_practice':
    case 'independent_practice':
      return ['practical_task', 'activity_completion'];
    case 'problem_solving':
      return ['problem_solving', 'practical_task'];
    case 'retrieval_practice':
      return ['revision_performance'];
    case 'review':
      return ['retention_check'];
    default:
      return ['self_report'];
  }
}

export type { DecisionFeatures };
