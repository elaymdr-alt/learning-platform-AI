import type {
  EvaluationCase,
  EvaluationDataset,
  EvaluationMetric,
  EvaluationResult,
  EvaluatorKind,
  ReleaseGate,
  ReleaseGateDecision,
} from '@lpa/contracts';
import { conflict, mean, ok, policyViolation, roundTo, type Clock, type IdPrefix, type Result } from '@lpa/shared-kernel';

/**
 * Evaluation harness — phase 11 §16 and §17.
 *
 * Evaluation is a measurable engineering discipline, not "vibes-based" testing.
 * Datasets are versioned artefacts; runs are recorded; and a release gate fails
 * closed — if a required evaluator has not run, the gate does not pass.
 */

export interface CaseOutcome {
  readonly passed: boolean;
  readonly metrics: readonly EvaluationMetric[];
  readonly failure_reason?: string;
}

export interface Evaluator {
  readonly kind: EvaluatorKind;
  readonly version: string;
  evaluate(item: EvaluationCase): Promise<CaseOutcome>;
}

export interface EvaluationHarnessDependencies {
  readonly clock: Clock;
  readonly idGenerator: (prefix: IdPrefix) => string;
  readonly evaluators?: readonly Evaluator[];
}

export class EvaluationHarness {
  private readonly evaluators = new Map<EvaluatorKind, Evaluator>();
  private readonly deps: EvaluationHarnessDependencies;

  public constructor(deps: EvaluationHarnessDependencies) {
    this.deps = deps;
    for (const evaluator of deps.evaluators ?? []) this.evaluators.set(evaluator.kind, evaluator);
  }

  public register(evaluator: Evaluator): Result<Evaluator> {
    if (this.evaluators.has(evaluator.kind)) {
      return { ok: false, error: conflict(`evaluator already registered for kind ${evaluator.kind}`) };
    }
    this.evaluators.set(evaluator.kind, evaluator);
    return ok(evaluator);
  }

  public kinds(): readonly EvaluatorKind[] {
    return [...this.evaluators.keys()];
  }

  /**
   * Runs every case in the dataset that belongs to the evaluator's kind.
   *
   * A case that throws is a failure, never a silent pass: an evaluation harness
   * that swallows errors cannot gate a release.
   */
  public async run(dataset: EvaluationDataset, subjectRef = dataset.dataset_id): Promise<Result<EvaluationResult>> {
    const evaluator = this.evaluators.get(dataset.evaluator_kind);
    if (evaluator === undefined) {
      return {
        ok: false,
        error: policyViolation(`no evaluator registered for kind ${dataset.evaluator_kind}`, {
          details: { dataset_id: dataset.dataset_id },
        }),
      };
    }

    const startedAt = this.deps.clock.now();
    const failedCaseIds: string[] = [];
    const metricBuckets = new Map<string, number[]>();

    for (const item of dataset.cases) {
      let outcome: CaseOutcome;
      try {
        outcome = await evaluator.evaluate(item);
      } catch (cause) {
        outcome = {
          passed: false,
          metrics: [],
          failure_reason: cause instanceof Error ? cause.message : String(cause),
        };
      }

      if (!outcome.passed) failedCaseIds.push(item.case_id);
      for (const metric of outcome.metrics) {
        const bucket = metricBuckets.get(metric.name) ?? [];
        bucket.push(metric.value);
        metricBuckets.set(metric.name, bucket);
      }
    }

    const metrics: EvaluationMetric[] = [
      // Case counts are part of the result so a gate can compute a pass rate
      // without guessing (phase 11 §17).
      { name: 'cases_total', value: dataset.cases.length, unit: 'count', higher_is_better: true, threshold: null },
      { name: 'cases_failed', value: failedCaseIds.length, unit: 'count', higher_is_better: false, threshold: null },
      ...[...metricBuckets.entries()].map(([name, values]) => ({
        name,
        value: roundTo(mean(values), 4),
        unit: 'score' as const,
        higher_is_better: true,
        threshold: null,
      })),
    ];

    const durationMs = Math.max(0, this.deps.clock.now().getTime() - startedAt.getTime());

    return ok({
      result_id: this.deps.idGenerator('evl'),
      dataset_id: dataset.dataset_id,
      dataset_version: dataset.version,
      evaluator_kind: dataset.evaluator_kind,
      evaluator_version: evaluator.version,
      subject_ref: subjectRef,
      metrics,
      passed: failedCaseIds.length === 0,
      failed_case_ids: failedCaseIds,
      ran_at: startedAt.toISOString(),
      duration_ms: durationMs,
      trace_id: null,
    });
  }

  /** Convenience: run every dataset and gate the results in one call. */
  public async runAll(
    datasets: readonly EvaluationDataset[],
    gate: ReleaseGate,
  ): Promise<Result<{ readonly results: readonly EvaluationResult[]; readonly decision: ReleaseGateDecision }>> {
    const results: EvaluationResult[] = [];
    for (const dataset of datasets) {
      const result = await this.run(dataset);
      if (!result.ok) return result;
      results.push(result.value);
    }
    return ok({ results, decision: evaluateReleaseGate(gate, results, this.deps.clock) });
  }
}

/**
 * Release gate — phase 11 §17.
 *
 * Fails closed: a required evaluator with no result, any failed case, or any
 * metric below its threshold blocks the release.
 */
export function evaluateReleaseGate(
  gate: ReleaseGate,
  results: readonly EvaluationResult[],
  clock: Clock,
): ReleaseGateDecision {
  const blockingFailures: string[] = [];

  for (const kind of gate.required_evaluator_kinds) {
    const forKind = results.filter((result) => result.evaluator_kind === kind);
    if (forKind.length === 0) {
      blockingFailures.push(`no evaluation result for required evaluator kind "${kind}"`);
      continue;
    }
    for (const result of forKind) {
      const passRate = casePassRate(result);
      if (passRate < gate.min_pass_rate) {
        blockingFailures.push(
          `evaluator "${kind}" (${result.evaluator_version}) pass rate ${roundTo(passRate, 4)} is below ${gate.min_pass_rate}` +
            (result.failed_case_ids.length === 0 ? '' : `; failed cases: ${result.failed_case_ids.join(', ')}`),
        );
      }
      for (const metric of result.metrics) {
        if (metric.threshold === null) continue;
        const breached = metric.higher_is_better ? metric.value < metric.threshold : metric.value > metric.threshold;
        if (breached) {
          blockingFailures.push(
            `metric "${metric.name}" = ${metric.value} breached threshold ${metric.threshold} (${result.evaluator_kind})`,
          );
        }
      }
    }
  }

  return {
    gate_id: gate.gate_id,
    decision: blockingFailures.length === 0 ? 'pass' : 'fail',
    blocking_failures: blockingFailures,
    evaluated_result_ids: results.map((result) => result.result_id),
    decided_at: clock.now().toISOString(),
    policy_version: `release-gate@${gate.gate_version}`,
  };
}

/**
 * Per-case pass rate.
 *
 * Prefers the harness-reported case counts; falls back to the boolean result for
 * externally produced results that do not report counts.
 */
function casePassRate(result: EvaluationResult): number {
  const total = result.metrics.find((metric) => metric.name === 'cases_total')?.value;
  const failed = result.metrics.find((metric) => metric.name === 'cases_failed')?.value;
  if (total !== undefined && failed !== undefined && total > 0) {
    return Math.max(0, (total - failed) / total);
  }
  return result.passed ? 1 : 0;
}
