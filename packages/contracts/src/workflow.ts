import { z } from 'zod';

import { RecordMetaSchema, TimestampSchema } from './common.js';
import { WorkflowIdSchema } from './ids.js';

/**
 * Durable workflow — master §13, phase 01 §7, phase 06 §16.
 *
 * A learning workflow must survive user disconnect, agent failure, retry, model
 * timeout, partial completion, deployment and replanning.
 */

export const WorkflowNameSchema = z.enum([
  'assess_learner',
  'diagnose_learner',
  'plan_learning',
  'run_learning_activity',
  'capture_evidence',
  'update_learner_state',
  'decide_next_action',
  'evaluate_decision_outcome',
  'retention_scan',
  'evaluation_run',
  'data_lifecycle_scan',
]);

export const RetryPolicySchema = z.object({
  max_attempts: z.number().int().positive().default(3),
  initial_backoff_ms: z.number().int().positive().default(250),
  backoff_multiplier: z.number().min(1).default(2),
  max_backoff_ms: z.number().int().positive().default(15_000),
  jitter: z.boolean().default(true),
  /** Timeout per attempt; a timeout is retryable, a validation failure is not. */
  timeout_ms: z.number().int().positive().default(30_000),
});

export const CircuitBreakerSchema = z.object({
  failure_threshold: z.number().int().positive().default(5),
  reset_timeout_ms: z.number().int().positive().default(60_000),
  half_open_max_calls: z.number().int().positive().default(1),
});

export const WorkflowCheckpointSchema = z.object({
  checkpoint_id: z.string().min(1),
  step_name: z.string().min(1),
  sequence: z.number().int().nonnegative(),
  state_fingerprint: z.string().min(1),
  created_at: TimestampSchema,
  resumable: z.boolean().default(true),
});

export const WorkflowStepRecordSchema = z.object({
  step_name: z.string().min(1),
  sequence: z.number().int().nonnegative(),
  status: z.enum(['pending', 'running', 'completed', 'failed', 'skipped']),
  attempts: z.number().int().nonnegative().default(0),
  started_at: TimestampSchema.optional(),
  finished_at: TimestampSchema.optional(),
  idempotency_key: z.string().min(1),
  error_code: z.string().optional(),
  output_ref: z.string().optional(),
});

export const WorkflowInstanceSchema = z
  .object({
    workflow_id: WorkflowIdSchema,
    workflow_name: WorkflowNameSchema,
    workflow_version: z.string().min(1),
    learner_id: z.string().regex(/^lrn_/).nullable().default(null),
    trace_id: z.string().regex(/^trc_/),
    current_step: z.string().min(1),
    steps: z.array(WorkflowStepRecordSchema),
    checkpoints: z.array(WorkflowCheckpointSchema).default([]),
    state: z.record(z.string(), z.unknown()),
    evidence_refs: z.array(z.string().regex(/^evd_/)).default([]),
    decision_refs: z.array(z.string().regex(/^dec_/)).default([]),
    retry_policy: RetryPolicySchema,
    circuit_breaker: CircuitBreakerSchema,
    retries_total: z.number().int().nonnegative().default(0),
    completion_status: z.enum([
      'pending',
      'running',
      'completed',
      'failed',
      'cancelled',
      'dead_lettered',
      'awaiting_human',
    ]),
    dead_letter_reason: z.string().nullable().default(null),
  })
  .extend(RecordMetaSchema.shape);

/** Declarative workflow definition consumed by the orchestrator. */
export const WorkflowStepDefinitionSchema = z.object({
  name: z.string().min(1),
  kind: z.enum(['deterministic', 'agent', 'retrieval', 'validation', 'event', 'human_approval']),
  invoke: z.string().min(1),
  depends_on: z.array(z.string().min(1)).default([]),
  input_schema_version: z.string().min(1),
  output_schema_version: z.string().min(1),
  checkpoint: z.boolean().default(true),
  optional: z.boolean().default(false),
});

export const WorkflowDefinitionSchema = z.object({
  workflow_name: WorkflowNameSchema,
  workflow_version: z.string().min(1),
  trigger: z.string().min(1),
  steps: z.array(WorkflowStepDefinitionSchema).min(1),
  emits: z.array(z.string().min(1)).default([]),
  synchronous_boundary: z.enum(['none', 'validation_only', 'through_evidence']).default('none'),
  audit_required: z.literal(true),
});

export type WorkflowName = z.infer<typeof WorkflowNameSchema>;
export type RetryPolicy = z.infer<typeof RetryPolicySchema>;
export type CircuitBreaker = z.infer<typeof CircuitBreakerSchema>;
export type WorkflowCheckpoint = z.infer<typeof WorkflowCheckpointSchema>;
export type WorkflowStepRecord = z.infer<typeof WorkflowStepRecordSchema>;
export type WorkflowInstance = z.infer<typeof WorkflowInstanceSchema>;
export type WorkflowStepDefinition = z.infer<typeof WorkflowStepDefinitionSchema>;
export type WorkflowDefinition = z.infer<typeof WorkflowDefinitionSchema>;
