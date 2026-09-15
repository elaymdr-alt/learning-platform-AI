import { z } from 'zod';

import { TimestampSchema } from './common.js';

/**
 * Observability — master §16.
 *
 * Required chain: User → Workflow → Agent → Model → Tool → Retrieval → Output →
 * Decision. Every link must be correlatable by `trace_id`, and declared
 * OpenTelemetry-compatible so exports stay vendor-neutral.
 */

export const TraceContextSchema = z.object({
  trace_id: z.string().regex(/^trc_/),
  span_id: z.string().min(1),
  parent_span_id: z.string().nullable().default(null),
  workflow_id: z.string().regex(/^wfl_/).nullable().default(null),
  agent_execution_id: z.string().regex(/^exc_/).nullable().default(null),
  learner_id: z.string().regex(/^lrn_/).nullable().default(null),
  session_id: z.string().regex(/^ses_/).nullable().default(null),
});

export const SpanKindSchema = z.enum([
  'user',
  'workflow',
  'component',
  'agent',
  'model',
  'tool',
  'retrieval',
  'decision',
  'persistence',
  'event',
]);

/** Minimum telemetry fields required by phase 01 §9. */
export const TelemetryRecordSchema = z.object({
  context: TraceContextSchema,
  kind: SpanKindSchema,
  component: z.string().min(1),
  operation: z.string().min(1),
  started_at: TimestampSchema,
  duration_ms: z.number().nonnegative(),
  model_provider: z.string().optional(),
  model: z.string().optional(),
  prompt_version: z.string().optional(),
  input_tokens: z.number().int().nonnegative().optional(),
  output_tokens: z.number().int().nonnegative().optional(),
  estimated_cost_usd: z.number().nonnegative().nullable().optional(),
  tool_calls: z.array(z.string()).default([]),
  retrieval_refs: z.array(z.string()).default([]),
  decision_outcome: z.string().optional(),
  error_code: z.string().optional(),
  attributes: z.record(z.string(), z.unknown()).default({}),
  status: z.enum(['ok', 'error', 'degraded']),
});

export const SpanSchema = TelemetryRecordSchema.extend({
  span_id: z.string().min(1),
  ended_at: TimestampSchema.nullable().default(null),
  children: z.array(z.string()).default([]),
});

export type TraceContext = z.infer<typeof TraceContextSchema>;
export type SpanKind = z.infer<typeof SpanKindSchema>;
export type TelemetryRecord = z.infer<typeof TelemetryRecordSchema>;
export type Span = z.infer<typeof SpanSchema>;
