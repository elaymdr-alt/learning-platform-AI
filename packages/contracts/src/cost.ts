import { z } from 'zod';

import { TimestampSchema } from './common.js';

/**
 * Cost — master §22, phase 09 §19.
 *
 * Cost Observability (measurement) and Cost Policy (constraint) are separate
 * concerns. Observability never blocks work; policy does. Policy must not be
 * hard-coded into a provider-specific decision.
 */

export const CostDimensionSchema = z.enum([
  'user',
  'learner',
  'workflow',
  'agent',
  'model',
  'retrieval',
  'assessment',
  'learning_session',
]);

export const CostRecordSchema = z.object({
  record_id: z.string().min(1),
  dimension: CostDimensionSchema,
  dimension_value: z.string().min(1),
  provider: z.string().min(1),
  service: z.string().min(1),
  units: z.number().nonnegative(),
  unit_name: z.enum(['input_tokens', 'output_tokens', 'requests', 'characters', 'seconds']),
  cost_usd: z.number().nonnegative().nullable(),
  /** Null cost means the price is unknown, not that it was free. */
  cost_known: z.boolean(),
  occurred_at: TimestampSchema,
  trace_id: z.string().regex(/^trc_/).nullable().default(null),
  workflow_id: z.string().regex(/^wfl_/).nullable().default(null),
  agent_id: z.string().nullable().default(null),
});

/** Routing rule: task class → capability class. Keeps providers swappable. */
export const RoutingRuleSchema = z.object({
  rule_id: z.string().min(1),
  task_class: z.enum([
    'deterministic',
    'classification',
    'summarisation',
    'generation',
    'grading',
    'diagnostic_reasoning',
    'teaching',
    'embedding',
  ]),
  capability_class: z.enum(['no_model', 'economy', 'balanced', 'reasoning', 'embedding']),
  max_cost_per_call_usd: z.number().nonnegative().nullable().default(null),
  fallback_capability_class: z.enum(['no_model', 'economy', 'balanced', 'reasoning']).nullable().default(null),
});

export const CostPolicySchema = z.object({
  policy_version: z.string().min(1),
  mode: z.enum(['observe', 'enforce']),
  budget_usd_per_month: z.number().nonnegative().nullable().default(null),
  budget_usd_per_learner_day: z.number().nonnegative().nullable().default(null),
  escalation_conditions: z.array(z.string().min(1)).default([]),
  approval_required_actions: z.array(z.string().min(1)).default([]),
  routing_rules: z.array(RoutingRuleSchema).default([]),
});

export type CostDimension = z.infer<typeof CostDimensionSchema>;
/** Input shape: server-assigned fields may be omitted by the caller. */
export type CostRecordInput = Omit<z.input<typeof CostRecordSchema>, 'record_id'>;
export type CostRecord = z.infer<typeof CostRecordSchema>;
export type RoutingRule = z.infer<typeof RoutingRuleSchema>;
export type CostPolicy = z.infer<typeof CostPolicySchema>;
