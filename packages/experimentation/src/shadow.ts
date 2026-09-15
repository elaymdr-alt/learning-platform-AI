import type {
  CapabilityAspect,
  DomainSlug,
  ExperimentDefinition,
  LearningDecision,
  LearningEvidence,
  LearnerState,
  PrerequisiteStatus,
  ShadowComparison,
} from '@lpa/contracts';
import { DecisionEngine, type DecisionPolicy } from '@lpa/intelligence';
import { ok, roundTo, validationFailed, type Clock, type IdPrefix, type Result } from '@lpa/shared-kernel';

/**
 * Shadow evaluation — phase 13 §16, phase 05 §18.
 *
 * A candidate policy is evaluated against the *same* learner state and the same
 * decision context as a decision that has already been served, and the two are
 * compared. The candidate's output is recorded as an observation: it is never
 * returned to the learner, never persisted as a decision, and never allowed to
 * influence evidence.
 *
 * This is how a policy change is de-risked before exposure — divergence rate and
 * priority movement against real traffic with zero learner-visible effect. Both
 * sides of the comparison cite their policy version, so the comparison is itself
 * explainable later (master §23).
 */

/** The decision context the live run saw; the shadow must see exactly the same. */
export interface ShadowDecisionContext {
  /** Must mirror the live call: an unconstrained live run stays unconstrained. */
  readonly domainSlug?: DomainSlug;
  readonly recentEvidence?: readonly LearningEvidence[];
  readonly aspectsBySkill?: Readonly<Record<string, Partial<Record<CapabilityAspect, number>>>>;
  readonly repeatedFailures?: Readonly<Record<string, number>>;
  readonly prerequisiteStatusBySkill?: Readonly<Record<string, PrerequisiteStatus>>;
  readonly remediationServed?: Readonly<Record<string, boolean>>;
  readonly sessionMinutes?: number;
}

export interface ShadowComparisonInput {
  readonly experiment: ExperimentDefinition;
  readonly learnerId: string;
  /** The decision that was actually served. Never modified, never replaced. */
  readonly primary: LearningDecision;
  readonly state: LearnerState;
  /** Today's live policy; only its version is replaced for the shadow run. */
  readonly basePolicy: DecisionPolicy;
  readonly now: Date;
  readonly context?: ShadowDecisionContext;
}

export interface ShadowDependencies {
  readonly engine: DecisionEngine;
  readonly clock: Clock;
  readonly idGenerator: (prefix: IdPrefix) => string;
}

export class ShadowEvaluator {
  private readonly deps: ShadowDependencies;

  public constructor(deps: ShadowDependencies) {
    this.deps = deps;
  }

  public compare(input: ShadowComparisonInput): Result<ShadowComparison> {
    const experiment = input.experiment;
    if (experiment.status !== 'running') {
      return {
        ok: false,
        error: validationFailed(
          `experiment ${experiment.experiment_id} is ${experiment.status}: shadow evaluation requires a running experiment`,
        ),
      };
    }
    if (experiment.shadow_policy_version === null) {
      return {
        ok: false,
        error: validationFailed(
          `experiment ${experiment.experiment_id} declares no shadow_policy_version to evaluate`,
        ),
      };
    }
    if (input.primary.learner_id !== input.learnerId) {
      return { ok: false, error: validationFailed('the primary decision belongs to a different learner') };
    }

    const shadowPolicy: DecisionPolicy = {
      ...input.basePolicy,
      policy_version: experiment.shadow_policy_version,
    };

    const decided = this.deps.engine.decide({
      learnerId: input.learnerId,
      state: input.state,
      now: input.now,
      policy: shadowPolicy,
      ...(input.context ?? {}),
    });
    if (!decided.ok) return decided;

    const shadow = decided.value.decision;
    return ok({
      comparison_id: this.deps.idGenerator('xob'),
      experiment_id: experiment.experiment_id,
      learner_id: input.learnerId,
      primary_decision_id: input.primary.decision_id,
      primary_action_type: input.primary.action_type,
      shadow_action_type: shadow.action_type,
      shadow_policy_version: experiment.shadow_policy_version,
      shadow_priority: shadow.priority,
      diverged: shadow.action_type !== input.primary.action_type,
      target_skill_changed: shadow.target_skill_id !== input.primary.target_skill_id,
      priority_delta: roundTo(shadow.priority - input.primary.priority, 4),
      compared_at: this.deps.clock.now().toISOString(),
    });
  }
}
