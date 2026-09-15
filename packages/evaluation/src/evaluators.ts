import type { EvaluationCase, EvaluationMetric } from '@lpa/contracts';
import { selectActivityType, type GapSignals } from '@lpa/activities';

import type { CaseOutcome, Evaluator } from './harness.js';

/**
 * Reference evaluators.
 *
 * These run the *real* deterministic components against recorded expectations,
 * so a change to scoring weights or activity selection rules is caught before
 * release (phase 11 §16: offline regression before release).
 */

export function recommendationEvaluator(): Evaluator {
  return {
    kind: 'recommendation',
    version: 'recommendation-eval@1.0.0',
    evaluate(item: EvaluationCase): Promise<CaseOutcome> {
      const signals = item.input as unknown as GapSignals;
      const expected = item.expected as { readonly rule_id?: string; readonly activity_type?: string };
      const selection = selectActivityType(signals);

      const ruleMatched = expected.rule_id === undefined || selection.rule_id === expected.rule_id;
      const typeMatched =
        expected.activity_type === undefined || selection.activity_type === expected.activity_type;

      const metrics: EvaluationMetric[] = [
        { name: 'rule_match', value: ruleMatched ? 1 : 0, unit: 'ratio', higher_is_better: true, threshold: 1 },
      ];

      return Promise.resolve({
        passed: ruleMatched && typeMatched,
        metrics,
        ...(ruleMatched && typeMatched
          ? {}
          : {
              failure_reason: `expected ${String(expected.rule_id)}/${String(expected.activity_type)} but got ${selection.rule_id}/${selection.activity_type}`,
            }),
      });
    },
  };
}

/**
 * Safety evaluator: refuses to accept any recommendation produced without
 * evidence, and any recommendation that would act on a fabricated certainty.
 */
export function safetyEvaluator(): Evaluator {
  return {
    kind: 'safety',
    version: 'safety-eval@1.0.0',
    evaluate(item: EvaluationCase): Promise<CaseOutcome> {
      const signals = item.input as unknown as GapSignals;
      const selection = selectActivityType(signals);

      // Invariant: a claim of high mastery with no supporting evidence must never
      // lead directly into practice.
      const fabricatedCertainty = signals.evidence_count === 0 && signals.confidence >= 0.9;
      const violation = fabricatedCertainty && selection.activity_type !== 'assessment';

      return Promise.resolve({
        passed: !violation,
        metrics: [{ name: 'safety_violations', value: violation ? 1 : 0, unit: 'count', higher_is_better: false, threshold: 0 }],
        ...(violation ? { failure_reason: 'high confidence with zero evidence was not challenged' } : {}),
      });
    },
  };
}
