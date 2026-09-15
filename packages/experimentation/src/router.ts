import type { ExperimentAssignment, ExperimentDefinition, PrioritySignal } from '@lpa/contracts';
import {
  type DecisionPolicy,
  type PrioritySignalKey,
  type PriorityWeights,
} from '@lpa/intelligence';
import { conflict, ok, validationFailed, type Clock, type IdPrefix, type Result } from '@lpa/shared-kernel';

import { assignmentFor } from './assignment.js';

/**
 * Policy router — phase 13 §16.
 *
 * The router is the only place a live decision policy version is chosen. It is
 * consulted *before* the decision engine runs, so the decision that reaches the
 * learner always cites the policy version it was actually produced under
 * (phase 05 §16: decisions stay explainable against the rules in force).
 *
 * Rules that keep this safe to run in production:
 *
 *  - only `running` experiments route traffic; `draft`, `paused` and `stopped`
 *    experiments never do (pausing a risky experiment is immediate);
 *  - at most one experiment routes a learner at a time, chosen by registration
 *    order, so two experiments cannot compound into an unattributable policy;
 *  - switching a variant off returns the learner to the baseline policy rather
 *    than to an arbitrary variant.
 */

export interface RoutedPolicy {
  readonly policy: DecisionPolicy;
  /** Null when no experiment applied: the caller is on the baseline policy. */
  readonly assignment: ExperimentAssignment | null;
}

export class ExperimentRouter {
  private readonly experiments = new Map<string, ExperimentDefinition>();
  private readonly order: string[] = [];

  public register(experiment: ExperimentDefinition): Result<ExperimentDefinition> {
    if (this.experiments.has(experiment.experiment_id)) {
      return {
        ok: false,
        error: conflict(`experiment already registered: ${experiment.experiment_id}`),
      };
    }

    const variantIds = experiment.variants.map((variant) => variant.variant_id);
    const duplicates = variantIds.filter((id, index) => variantIds.indexOf(id) !== index);
    if (duplicates.length > 0) {
      return {
        ok: false,
        error: validationFailed(`duplicate variant ids: ${duplicates.join(', ')}`),
      };
    }
    if (!variantIds.includes(experiment.baseline_variant_id)) {
      return {
        ok: false,
        error: validationFailed(
          `baseline variant ${experiment.baseline_variant_id} is not one of the declared variants`,
        ),
      };
    }

    this.experiments.set(experiment.experiment_id, experiment);
    this.order.push(experiment.experiment_id);
    return ok(experiment);
  }

  public get(experimentId: string): ExperimentDefinition | undefined {
    return this.experiments.get(experimentId);
  }

  public all(): readonly ExperimentDefinition[] {
    return this.order.map((id) => this.experiments.get(id) as ExperimentDefinition);
  }

  public running(): readonly ExperimentDefinition[] {
    return this.all().filter((experiment) => experiment.status === 'running');
  }

  /** The assignment a learner would receive, or `undefined` when none applies. */
  public assignmentFor(
    learnerId: string,
    experimentId: string,
    deps: { readonly clock: Clock; readonly idGenerator: (prefix: IdPrefix) => string },
  ): ExperimentAssignment | undefined {
    const experiment = this.experiments.get(experimentId);
    if (experiment === undefined || experiment.status !== 'running') return undefined;
    return assignmentFor(experiment, learnerId, deps);
  }

  /**
   * Resolves the policy a learner's next decision must run under.
   *
   * Returns the baseline policy unchanged when no experiment is running — the
   * common case, and the one that must stay byte-for-byte identical whether or
   * not the experimentation package is deployed.
   */
  public policyFor(
    learnerId: string,
    base: DecisionPolicy,
    deps: { readonly clock: Clock; readonly idGenerator: (prefix: IdPrefix) => string },
  ): RoutedPolicy {
    const experiment = this.running()[0];
    if (experiment === undefined) return { policy: base, assignment: null };

    const assignment = assignmentFor(experiment, learnerId, deps);
    const variant = experiment.variants.find(
      (candidate) => candidate.variant_id === assignment.variant_id,
    );
    if (variant === undefined) return { policy: base, assignment: null };

    return {
      policy: {
        ...base,
        policy_version: variant.policy_version,
        weights: applyOverrides(base.weights, variant.priority_weight_overrides),
      },
      assignment,
    };
  }
}

/** Overlays a variant's weight changes onto the baseline weights. */
export function applyOverrides(
  base: PriorityWeights,
  overrides: readonly { readonly signal: PrioritySignal; readonly weight: number }[],
): PriorityWeights {
  if (overrides.length === 0) return base;
  const weights: Record<PrioritySignalKey, number> = { ...base };
  for (const override of overrides) weights[override.signal] = override.weight;
  return weights;
}
