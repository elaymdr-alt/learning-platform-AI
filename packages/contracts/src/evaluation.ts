import { z } from 'zod';

import { TimestampSchema } from './common.js';
import { EvaluationResultIdSchema } from './ids.js';

/**
 * Evaluation and release gates — phase 11.
 *
 * Two evaluation layers: the learner's capability and the platform itself
 * (assessment validity, question quality, agent quality, retrieval quality,
 * recommendation quality, hallucination rate, safety, latency, cost,
 * reliability).
 */

export const EvaluatorKindSchema = z.enum([
  'assessment',
  'question_validation',
  'diagnostic',
  'retrieval',
  'teaching',
  'recommendation',
  'agent_behavior',
  'safety',
  'cost',
  'latency',
]);

export const EvaluationMetricSchema = z.object({
  name: z.string().min(1),
  value: z.number(),
  unit: z.enum(['ratio', 'count', 'ms', 'usd', 'score']),
  higher_is_better: z.boolean().default(true),
  threshold: z.number().nullable().default(null),
});

export const EvaluationCaseSchema = z.object({
  case_id: z.string().min(1),
  evaluator_kind: EvaluatorKindSchema,
  input: z.record(z.string(), z.unknown()),
  expected: z.record(z.string(), z.unknown()),
  tags: z.array(z.string().min(1)).default([]),
  /** Adversarial cases are mandatory, not optional (phase 01 §11). */
  adversarial: z.boolean().default(false),
  notes: z.string().default(''),
});

export const EvaluationDatasetSchema = z.object({
  dataset_id: z.string().min(1),
  evaluator_kind: EvaluatorKindSchema,
  version: z.string().min(1),
  cases: z.array(EvaluationCaseSchema).min(1),
  provenance_ref: z.string().min(1),
  created_at: TimestampSchema,
});

export const EvaluationResultSchema = z.object({
  result_id: EvaluationResultIdSchema,
  dataset_id: z.string().min(1),
  dataset_version: z.string().min(1),
  evaluator_kind: EvaluatorKindSchema,
  evaluator_version: z.string().min(1),
  subject_ref: z.string().min(1),
  metrics: z.array(EvaluationMetricSchema),
  passed: z.boolean(),
  failed_case_ids: z.array(z.string().min(1)).default([]),
  ran_at: TimestampSchema,
  duration_ms: z.number().nonnegative(),
  trace_id: z.string().regex(/^trc_/).nullable().default(null),
});

export const ReleaseGateSchema = z.object({
  gate_id: z.string().min(1),
  gate_version: z.string().min(1),
  required_evaluator_kinds: z.array(EvaluatorKindSchema).min(1),
  /** Gate fails if any metric breaches its threshold (phase 11 §17). */
  blocking: z.literal(true),
  min_pass_rate: z.number().min(0).max(1).default(1),
});

export const ReleaseGateDecisionSchema = z.object({
  gate_id: z.string().min(1),
  decision: z.enum(['pass', 'fail']),
  blocking_failures: z.array(z.string().min(1)),
  evaluated_result_ids: z.array(z.string().regex(/^evl_/)),
  decided_at: TimestampSchema,
  policy_version: z.string().min(1),
});

export type EvaluatorKind = z.infer<typeof EvaluatorKindSchema>;
export type EvaluationMetric = z.infer<typeof EvaluationMetricSchema>;
export type EvaluationCase = z.infer<typeof EvaluationCaseSchema>;
export type EvaluationDataset = z.infer<typeof EvaluationDatasetSchema>;
export type EvaluationResult = z.infer<typeof EvaluationResultSchema>;
export type ReleaseGate = z.infer<typeof ReleaseGateSchema>;
export type ReleaseGateDecision = z.infer<typeof ReleaseGateDecisionSchema>;
