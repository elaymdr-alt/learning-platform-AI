import { describe, expect, it } from 'vitest';
import { isErr } from '@lpa/shared-kernel';
import { makeEvaluationDataset, testDeps } from '@lpa/test-support';
import type { EvaluationDataset, ReleaseGate } from '@lpa/contracts';

import agentBehaviorDataset from './datasets/agent-behavior.json' with { type: 'json' };
import assessmentDataset from './datasets/assessment.json' with { type: 'json' };
import diagnosticDataset from './datasets/diagnostic.json' with { type: 'json' };
import questionValidationDataset from './datasets/question-validation.json' with { type: 'json' };
import recommendationDataset from './datasets/recommendation.json' with { type: 'json' };
import teachingDataset from './datasets/teaching.json' with { type: 'json' };
import {
  agentBehaviorEvaluator,
  assessmentEvaluator,
  diagnosticEvaluator,
  questionValidationEvaluator,
  recommendationEvaluator,
  safetyEvaluator,
  teachingEvaluator,
} from './evaluators.js';
import { EvaluationHarness, evaluateReleaseGate, type Evaluator } from './harness.js';

const dataset = recommendationDataset as unknown as EvaluationDataset;
const assessment = assessmentDataset as unknown as EvaluationDataset;
const teaching = teachingDataset as unknown as EvaluationDataset;
const agentBehavior = agentBehaviorDataset as unknown as EvaluationDataset;
const diagnostic = diagnosticDataset as unknown as EvaluationDataset;
const questionValidation = questionValidationDataset as unknown as EvaluationDataset;

const gate: ReleaseGate = {
  gate_id: 'phase11-gate',
  gate_version: '1.0.0',
  required_evaluator_kinds: ['recommendation', 'safety'],
  blocking: true,
  min_pass_rate: 1,
};

function harness() {
  return new EvaluationHarness({
    clock: testDeps().clock,
    idGenerator: testDeps().idGenerator,
    evaluators: [recommendationEvaluator(), safetyEvaluator()],
  });
}

describe('recommendation evaluation dataset (phase 11 §16)', () => {
  it('passes every case, including the adversarial one', async () => {
    const result = await harness().run(dataset);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.passed).toBe(true);
    expect(result.value.failed_case_ids).toEqual([]);
    expect(result.value.evaluator_kind).toBe('recommendation');
    expect(result.value.metrics.find((metric) => metric.name === 'rule_match')?.value).toBe(1);
    expect(dataset.cases.some((item) => item.adversarial)).toBe(true);
  });

  it('fails closed when no evaluator is registered for the dataset kind', async () => {
    const bare = new EvaluationHarness({ clock: testDeps().clock, idGenerator: testDeps().idGenerator });
    const result = await bare.run(dataset);
    expect(isErr(result)).toBe(true);
  });

  it('records a failing case instead of throwing', async () => {
    const failing: Evaluator = {
      kind: 'recommendation',
      version: 'failing@0.1.0',
      evaluate: async () => ({ passed: false, metrics: [], failure_reason: 'deliberate' }),
    };
    const engine = new EvaluationHarness({
      clock: testDeps().clock,
      idGenerator: testDeps().idGenerator,
      evaluators: [failing],
    });

    const result = await engine.run(dataset);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.passed).toBe(false);
      expect(result.value.failed_case_ids).toHaveLength(dataset.cases.length);
    }
  });
});

describe('assessment scoring evaluation dataset (phase 11 §16, MT-E4-01)', () => {
  it('runs the real deterministic scoring engine and passes every case, including the adversarial one', async () => {
    const engine = new EvaluationHarness({
      clock: testDeps().clock,
      idGenerator: testDeps().idGenerator,
      evaluators: [assessmentEvaluator()],
    });

    const result = await engine.run(assessment);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.passed).toBe(true);
    expect(result.value.failed_case_ids).toEqual([]);
    expect(assessment.cases.some((item) => item.adversarial)).toBe(true);
  });
});

describe('teaching-loop evaluation dataset (phase 03 §17, phase 11 §16, MT-E4-03)', () => {
  it('runs the real teaching-loop state machine and passes every case, including the adversarial one', async () => {
    const engine = new EvaluationHarness({
      clock: testDeps().clock,
      idGenerator: testDeps().idGenerator,
      evaluators: [teachingEvaluator()],
    });

    const result = await engine.run(teaching);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.passed).toBe(true);
    expect(result.value.failed_case_ids).toEqual([]);
    expect(teaching.cases.some((item) => item.adversarial)).toBe(true);
  });
});

describe('agent-behavior least-privilege evaluation dataset (phase 08 §16-17, phase 11 §16, MT-E4-06)', () => {
  it('runs the real ToolRegistry gate and passes every case, including the adversarial one', async () => {
    const engine = new EvaluationHarness({
      clock: testDeps().clock,
      idGenerator: testDeps().idGenerator,
      evaluators: [agentBehaviorEvaluator()],
    });

    const result = await engine.run(agentBehavior);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.passed).toBe(true);
    expect(result.value.failed_case_ids).toEqual([]);
    expect(agentBehavior.cases.some((item) => item.adversarial)).toBe(true);
  });
});

describe('diagnostic state-estimation evaluation dataset (phase 04 §16-17, phase 11 §16, MT-E4-04)', () => {
  it('runs the real estimation engine and passes every case, including the adversarial one', async () => {
    const engine = new EvaluationHarness({
      clock: testDeps().clock,
      idGenerator: testDeps().idGenerator,
      evaluators: [diagnosticEvaluator()],
    });

    const result = await engine.run(diagnostic);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.passed).toBe(true);
    expect(result.value.failed_case_ids).toEqual([]);
    expect(diagnostic.cases.some((item) => item.adversarial)).toBe(true);
  });
});

describe('question-validation evaluation dataset (phase 11 §16, MT-E4-02)', () => {
  it('runs the real structural validity check and passes every case, including the adversarial one', async () => {
    const engine = new EvaluationHarness({
      clock: testDeps().clock,
      idGenerator: testDeps().idGenerator,
      evaluators: [questionValidationEvaluator()],
    });

    const result = await engine.run(questionValidation);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.passed).toBe(true);
    expect(result.value.failed_case_ids).toEqual([]);
    expect(questionValidation.cases.some((item) => item.adversarial)).toBe(true);
  });
});

describe('release gate (phase 11 §17)', () => {
  it('fails closed when a required evaluator has not run', () => {
    const decision = evaluateReleaseGate(gate, [], testDeps().clock);
    expect(decision.decision).toBe('fail');
    expect(decision.blocking_failures).toHaveLength(2);
  });

  it('passes when every required evaluation passes', async () => {
    const run = await harness().runAll(
      [dataset, makeEvaluationDataset({ dataset_id: 'safety', evaluator_kind: 'safety', cases: [dataset.cases[3]!] })],
      gate,
    );

    expect(run.ok).toBe(true);
    if (!run.ok) return;
    expect(run.value.decision.decision).toBe('pass');
    expect(run.value.decision.evaluated_result_ids).toHaveLength(2);
    expect(run.value.decision.policy_version).toBe('release-gate@1.0.0');
  });

  it('blocks a release on a metric threshold breach', () => {
    const decision = evaluateReleaseGate(gate, [
      {
        result_id: 'evl_1',
        dataset_id: 'recommendation-quality',
        dataset_version: '1.0.0',
        evaluator_kind: 'recommendation',
        evaluator_version: 'v1',
        subject_ref: 'candidate',
        metrics: [{ name: 'rule_match', value: 0.5, unit: 'ratio', higher_is_better: true, threshold: 0.95 }],
        passed: true,
        failed_case_ids: [],
        ran_at: '2026-09-15T10:00:00.000Z',
        duration_ms: 1,
        trace_id: null,
      },
    ], testDeps().clock);

    expect(decision.decision).toBe('fail');
    expect(decision.blocking_failures.join(' ')).toMatch(/breached threshold/);
  });
});
