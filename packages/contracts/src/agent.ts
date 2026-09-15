import { z } from 'zod';

import { RecordMetaSchema, TimestampSchema } from './common.js';
import { AgentExecutionIdSchema } from './ids.js';

/**
 * Agent contract and handoff envelope — phase 08 §16 and §18.
 *
 * Default orchestration is a deterministic workflow with specialised agent
 * invocation (phase 08 §17). Autonomous handoff is optional and only used where
 * its value is measurable.
 */

export const PermissionScopeSchema = z.enum([
  'read:learner_state',
  'write:evidence',
  'read:curriculum',
  'read:knowledge',
  'read:question_bank',
  'write:question_draft',
  'invoke:model',
  'invoke:retrieval',
  'write:activity',
  'none',
]);

export const ModelCapabilityClassSchema = z.enum([
  'no_model',
  'economy',
  'balanced',
  'reasoning',
  'embedding',
]);

/** Model policy is per-agent and provider-independent (master §P10). */
export const ModelPolicySchema = z.object({
  capability_class: ModelCapabilityClassSchema,
  max_input_tokens: z.number().int().positive().optional(),
  max_output_tokens: z.number().int().positive().optional(),
  temperature: z.number().min(0).max(2).optional(),
  /** Deterministic fallback when the provider fails or is not approved. */
  fallback: z.enum(['deterministic_stub', 'cheaper_class', 'fail']).default('fail'),
  requires_human_approval: z.boolean().default(false),
});

export const GuardrailSchema = z.object({
  code: z.string().min(1),
  description: z.string().min(1),
  enforcement: z.enum(['input', 'output', 'both']),
  action: z.enum(['reject', 'sanitize', 'escalate']),
});

/**
 * Every agent declares its full contract. An agent that cannot declare these
 * fields cannot be registered in the runtime.
 */
export const AgentDefinitionSchema = z
  .object({
    agent_id: z.string().regex(/^agn_/),
    agent_version: z.string().min(1),
    mission: z.string().min(1),
    domain_scope: z.array(z.string().min(1)).min(1),
    input_schema_version: z.string().min(1),
    output_schema_version: z.string().min(1),
    tools: z.array(z.string().min(1)).default([]),
    permissions: z.array(PermissionScopeSchema).min(1),
    model_policy: ModelPolicySchema,
    guardrails: z.array(GuardrailSchema).default([]),
    memory_policy: z.object({
      scope: z.enum(['none', 'session', 'learner_domain']),
      max_turns: z.number().int().nonnegative().default(0),
    }),
    failure_behavior: z.object({
      on_invalid_output: z.enum(['retry', 'escalate', 'fail']),
      max_retries: z.number().int().nonnegative().default(1),
      fallback_agent_id: z.string().regex(/^agn_/).nullable().default(null),
    }),
    status: z.enum(['active', 'shadow', 'deprecated', 'disabled']),
  })
  .extend(RecordMetaSchema.shape);

/** Phase 08 §18 minimum handoff envelope. */
export const HandoffEnvelopeSchema = z.object({
  handoff_id: z.string().min(1),
  trace_id: z.string().regex(/^trc_/),
  workflow_id: z.string().regex(/^wfl_/),
  source_component: z.string().min(1),
  target_component: z.string().min(1),
  purpose: z.string().min(1),
  input_schema_version: z.string().min(1),
  payload: z.record(z.string(), z.unknown()),
  payload_reference: z.string().optional(),
  permissions_context: z.array(PermissionScopeSchema),
  evidence_refs: z.array(z.string().regex(/^evd_/)).default([]),
  policy_version: z.string().min(1),
  idempotency_key: z.string().min(1),
  created_at: TimestampSchema,
});

export const ToolInvocationSchema = z.object({
  tool_name: z.string().min(1),
  arguments_fingerprint: z.string().min(1),
  started_at: TimestampSchema,
  duration_ms: z.number().nonnegative(),
  outcome: z.enum(['success', 'denied', 'error', 'timeout']),
  error_code: z.string().optional(),
});

export const ModelInvocationRecordSchema = z.object({
  invocation_id: z.string().min(1),
  provider: z.string().min(1),
  model: z.string().min(1),
  capability_class: ModelCapabilityClassSchema,
  prompt_version: z.string().min(1),
  input_tokens: z.number().int().nonnegative(),
  output_tokens: z.number().int().nonnegative(),
  latency_ms: z.number().nonnegative(),
  cost_usd: z.number().nonnegative().nullable().default(null),
  outcome: z.enum(['success', 'invalid_output', 'timeout', 'rate_limited', 'provider_error']),
  /** True when the runtime substituted a deterministic response. */
  degraded: z.boolean().default(false),
});

export const AgentExecutionSchema = z
  .object({
    execution_id: AgentExecutionIdSchema,
    agent_id: z.string().regex(/^agn_/),
    agent_version: z.string().min(1),
    trace_id: z.string().regex(/^trc_/),
    workflow_id: z.string().regex(/^wfl_/).nullable().default(null),
    handoff_ref: z.string().nullable().default(null),
    learner_id: z.string().regex(/^lrn_/).nullable().default(null),
    input_fingerprint: z.string().min(1),
    output_fingerprint: z.string().min(1).nullable().default(null),
    tool_invocations: z.array(ToolInvocationSchema).default([]),
    model_invocations: z.array(ModelInvocationRecordSchema).default([]),
    retries: z.number().int().nonnegative().default(0),
    latency_ms: z.number().nonnegative(),
    outcome: z.enum(['success', 'invalid_output', 'failed', 'escalated', 'denied']),
    error_code: z.string().optional(),
    status: z.enum(['running', 'completed', 'failed', 'escalated']),
  })
  .extend(RecordMetaSchema.shape);

export type PermissionScope = z.infer<typeof PermissionScopeSchema>;
export type ModelCapabilityClass = z.infer<typeof ModelCapabilityClassSchema>;
export type ModelPolicy = z.infer<typeof ModelPolicySchema>;
export type Guardrail = z.infer<typeof GuardrailSchema>;
export type AgentDefinition = z.infer<typeof AgentDefinitionSchema>;
export type HandoffEnvelope = z.infer<typeof HandoffEnvelopeSchema>;
export type ToolInvocation = z.infer<typeof ToolInvocationSchema>;
export type ModelInvocationRecord = z.infer<typeof ModelInvocationRecordSchema>;
export type AgentExecution = z.infer<typeof AgentExecutionSchema>;
