import type {
  ExperimentAssignment,
  ExperimentDefinition,
  ExperimentReport,
  ExperimentVariantReport,
  ShadowComparison,
} from '@lpa/contracts';
import { DecisionEngine, type DecisionPolicy } from '@lpa/intelligence';
import {
  conflict,
  notFound,
  ok,
  roundTo,
  type Clock,
  type IdPrefix,
  type Result,
} from '@lpa/shared-kernel';

import { ExperimentRouter, type RoutedPolicy } from './router.js';
import { ShadowEvaluator, type ShadowComparisonInput } from './shadow.js';

/**
 * Experimentation service — phase 13 §16 (`Experiment → Validate → Release`).
 *
 * Composes the three pieces that must stay separate to keep experimentation
 * safe: deterministic assignment (which policy version a learner is on), shadow
 * evaluation (what a candidate would have decided) and reporting (whether the
 * sample supports a decision).
 *
 * The ledger is **operational**, not canonical: assignments and comparisons are
 * derived observations about policy versions, and losing them loses experiment
 * history, never learner state. It is therefore kept out of the canonical data
 * surface (phase 07 §16) and out of the persistence contract.
 *
 * The ledger is append-only and one comparison per primary decision is enforced,
 * so replaying a request cannot inflate a variant's sample.
 */

export interface ExperimentationDependencies {
  readonly idGenerator: (prefix: IdPrefix) => string;
  readonly clock: Clock;
  readonly engine: DecisionEngine;
  readonly router?: ExperimentRouter;
}

export class ExperimentationService {
  public readonly router: ExperimentRouter;
  private readonly deps: ExperimentationDependencies;
  private readonly shadow: ShadowEvaluator;
  private readonly assignments: ExperimentAssignment[] = [];
  private readonly comparisons: ShadowComparison[] = [];

  public constructor(deps: ExperimentationDependencies) {
    this.deps = deps;
    this.router = deps.router ?? new ExperimentRouter();
    this.shadow = new ShadowEvaluator({
      engine: deps.engine,
      clock: deps.clock,
      idGenerator: deps.idGenerator,
    });
  }

  public register(experiment: ExperimentDefinition): Result<ExperimentDefinition> {
    return this.router.register(experiment);
  }

  public experiment(experimentId: string): Result<ExperimentDefinition> {
    const experiment = this.router.get(experimentId);
    return experiment === undefined ? { ok: false, error: notFound('experiment', experimentId) } : ok(experiment);
  }

  /** The learner's variant, recorded once per (experiment, learner). */
  public assign(learnerId: string, experimentId: string): Result<ExperimentAssignment> {
    const experiment = this.router.get(experimentId);
    if (experiment === undefined) return { ok: false, error: notFound('experiment', experimentId) };

    const existing = this.assignments.find(
      (entry) => entry.experiment_id === experimentId && entry.learner_id === learnerId,
    );
    if (existing !== undefined) return ok(existing);

    const assignment = this.router.assignmentFor(learnerId, experimentId, this.deps);
    if (assignment === undefined) {
      return {
        ok: false,
        error: conflict(`experiment ${experimentId} is ${experiment.status}: it does not assign traffic`),
      };
    }
    return ok(this.record(assignment));
  }

  /**
   * The policy the learner's next decision must run under.
   *
   * Recognising an assignment here *records* it, so traffic that was really routed
   * reaches the report — and it returns the assignment already on the ledger, so a
   * learner's variant (and its id) is stable across decisions rather than
   * regenerated per request.
   */
  public routePolicy(learnerId: string, base: DecisionPolicy): RoutedPolicy {
    const routed = this.router.policyFor(learnerId, base, this.deps);
    const assignment = routed.assignment;
    if (assignment === null) return routed;
    return { policy: routed.policy, assignment: this.record(assignment) };
  }

  /** Appends an assignment once per (experiment, learner); replays are no-ops. */
  private record(assignment: ExperimentAssignment): ExperimentAssignment {
    const existing = this.assignments.find(
      (entry) =>
        entry.experiment_id === assignment.experiment_id &&
        entry.learner_id === assignment.learner_id,
    );
    if (existing !== undefined) return existing;
    this.assignments.push(assignment);
    return assignment;
  }

  /**
   * Evaluates the candidate policy against an already-served decision and
   * records the observation. One comparison per primary decision.
   */
  public observe(input: ShadowComparisonInput): Result<ShadowComparison> {
    const duplicate = this.comparisons.find(
      (entry) => entry.primary_decision_id === input.primary.decision_id,
    );
    if (duplicate !== undefined) {
      return {
        ok: false,
        error: conflict(`shadow comparison already recorded for decision ${input.primary.decision_id}`),
      };
    }

    const compared = this.shadow.compare(input);
    if (!compared.ok) return compared;
    this.comparisons.push(compared.value);
    return compared;
  }

  public assignmentsFor(experimentId: string): readonly ExperimentAssignment[] {
    return this.assignments.filter((entry) => entry.experiment_id === experimentId);
  }

  public comparisonsFor(experimentId: string): readonly ShadowComparison[] {
    return this.comparisons.filter((entry) => entry.experiment_id === experimentId);
  }

  /**
   * Per-variant result. Divergence rate and priority movement are the two
   * signals a promote/rollback decision is made on; `sample_adequate` is what
   * stops a decision being made on too little evidence (phase 11 §17).
   */
  public report(experimentId: string): Result<ExperimentReport> {
    const experiment = this.router.get(experimentId);
    if (experiment === undefined) return { ok: false, error: notFound('experiment', experimentId) };

    const assignments = this.assignmentsFor(experimentId);
    const comparisons = this.comparisonsFor(experimentId);

    const variants: ExperimentVariantReport[] = experiment.variants.map((variant) => {
      const variantAssignments = assignments.filter((entry) => entry.variant_id === variant.variant_id);
      const learnerIds = new Set(variantAssignments.map((entry) => entry.learner_id));
      const variantComparisons = comparisons.filter((entry) => learnerIds.has(entry.learner_id));
      const divergences = variantComparisons.filter((entry) => entry.diverged).length;

      return {
        variant_id: variant.variant_id,
        variant_name: variant.name,
        policy_version: variant.policy_version,
        assignments: variantAssignments.length,
        shadow_comparisons: variantComparisons.length,
        divergences,
        divergence_rate: variantComparisons.length === 0 ? 0 : roundTo(divergences / variantComparisons.length, 4),
        mean_priority_delta:
          variantComparisons.length === 0
            ? 0
            : roundTo(
                variantComparisons.reduce((sum, entry) => sum + entry.priority_delta, 0) / variantComparisons.length,
                4,
              ),
        sample_adequate: variantAssignments.length >= experiment.min_sample_per_variant,
      };
    });

    return ok({
      experiment_id: experiment.experiment_id,
      status: experiment.status,
      primary_metric: experiment.primary_metric,
      variants,
      ready_for_decision: variants.every((variant) => variant.sample_adequate),
      generated_at: this.deps.clock.now().toISOString(),
    });
  }
}
