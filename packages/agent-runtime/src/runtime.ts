import type {
  AgentDefinition,
  AgentExecution,
  ModelInvocationRecord,
  PermissionScope,
  ToolInvocation,
} from '@lpa/contracts';
import {
  fnv1a,
  lpaError,
  ok,
  stableStringify,
  type Clock,
  type IdPrefix,
  type JsonValue,
  type LpaError,
  type Result,
} from '@lpa/shared-kernel';
import { z } from 'zod';

import { toInvocationRecord, type ModelRequest, type ModelResponse, type ProviderRegistry } from './model-gateway.js';
import type { ToolRegistry } from './tools.js';

/**
 * Agent runtime — phase 08 §16 and §17.
 *
 * Responsibilities:
 *  - execute an agent only against its declared, registered definition
 *  - validate input and output against the declared schema versions
 *  - enforce least privilege against the granted permission context
 *  - retry per the agent's failure behaviour, then degrade deterministically
 *  - record an `AgentExecution` for every attempt, including refusals
 *
 * The runtime never mutates canonical learner state: an agent proposes, the
 * deterministic state boundary decides (phase 08 §18).
 */

export interface AgentExecutionContext {
  readonly trace_id: string;
  readonly workflow_id?: string | null;
  readonly learner_id?: string | null;
  readonly session_id?: string | null;
  /** Permissions granted by the caller; must not exceed the agent definition. */
  readonly granted_permissions?: readonly PermissionScope[];
}

export interface AgentRunContext {
  readonly definition: AgentDefinition;
  readonly execution_id: string;
  readonly trace_id: string;
  readonly workflow_id: string | null;
  readonly learner_id: string | null;
  /** 0-based attempt counter; > 0 means the runtime is retrying. */
  readonly attempt: number;
  readonly clock: Clock;
  readonly tools: ToolRegistry;
  readonly models: ProviderRegistry;
  /** Invokes a model by capability class and records the invocation. */
  invokeModel(request: ModelRequest): Promise<Result<ModelResponse>>;
  recordTool(invocation: ToolInvocation): void;
}

export interface AgentHandler<In = unknown, Out = unknown> {
  readonly input: z.ZodType<In>;
  readonly output: z.ZodType<Out>;
  run(context: AgentRunContext, input: In): Promise<Result<Out>>;
  /**
   * Optional deterministic degraded response, consulted when a provider is
   * unavailable and the model policy allows `deterministic_stub`.
   */
  fallback?(context: AgentRunContext, input: In, cause: LpaError): Out | undefined;
}

export interface AgentExecutionResult {
  readonly output: unknown;
  readonly execution: AgentExecution;
}

export interface AgentRuntimeDependencies {
  readonly clock: Clock;
  readonly idGenerator: (prefix: IdPrefix) => string;
  readonly tools: ToolRegistry;
  readonly models: ProviderRegistry;
  readonly policyVersion: string;
  readonly runtimeVersion?: string;
  /** Audit hook: receives every execution record, including refusals. */
  readonly onExecution?: (execution: AgentExecution) => void;
}

interface Registration {
  readonly definition: AgentDefinition;
  readonly handler: AgentHandler;
}

interface AttemptOutcome {
  readonly toolInvocations: readonly ToolInvocation[];
  readonly modelInvocations: readonly ModelInvocationRecord[];
  readonly retries: number;
  readonly outcome: AgentExecution['outcome'];
  readonly status: AgentExecution['status'];
  readonly outputFingerprint: string | null;
  readonly errorCode?: string;
}

export const RUNTIME_VERSION = 'agent-runtime@0.1.0';

export class AgentRuntime {
  private readonly registrations = new Map<string, Registration>();
  private readonly deps: AgentRuntimeDependencies;

  public constructor(deps: AgentRuntimeDependencies) {
    this.deps = deps;
  }

  public register(definition: AgentDefinition, handler: AgentHandler): Result<AgentDefinition> {
    const existing = this.registrations.get(definition.agent_id);
    if (existing !== undefined && existing.definition.agent_version === definition.agent_version) {
      return { ok: false, error: lpaError('CONFLICT', `agent already registered: ${definition.agent_id}`) };
    }
    if (definition.status === 'disabled') {
      return { ok: false, error: lpaError('POLICY_VIOLATION', `agent ${definition.agent_id} is disabled`) };
    }
    this.registrations.set(definition.agent_id, { definition, handler });
    return ok(definition);
  }

  public definition(agentId: string): AgentDefinition | undefined {
    return this.registrations.get(agentId)?.definition;
  }

  public agentIds(): readonly string[] {
    return [...this.registrations.keys()];
  }

  public async execute(input: {
    readonly agent_id: string;
    readonly payload: unknown;
    readonly context: AgentExecutionContext;
  }): Promise<Result<AgentExecutionResult>> {
    const registration = this.registrations.get(input.agent_id);
    if (registration === undefined) {
      return { ok: false, error: lpaError('NOT_FOUND', `agent not registered: ${input.agent_id}`) };
    }

    const { definition, handler } = registration;
    if (definition.status === 'deprecated') {
      return {
        ok: false,
        error: lpaError('POLICY_VIOLATION', `agent ${definition.agent_id} is deprecated`),
      };
    }

    const executionId = this.deps.idGenerator('exc');
    const startedAt = this.deps.clock.now();
    const toolInvocations: ToolInvocation[] = [];
    const modelInvocations: ModelInvocationRecord[] = [];

    const finish = (outcome: AttemptOutcome): AgentExecution => {
      const execution = this.buildExecution(definition, input, executionId, startedAt, outcome);
      this.deps.onExecution?.(execution);
      return execution;
    };

    // Least privilege: a caller may narrow an agent's permissions, never widen
    // them (master §17).
    const granted = input.context.granted_permissions ?? definition.permissions;
    const escalated = granted.filter((permission) => !definition.permissions.includes(permission));
    if (escalated.length > 0) {
      finish({
        toolInvocations,
        modelInvocations,
        retries: 0,
        outcome: 'denied',
        status: 'failed',
        errorCode: 'UNAUTHORIZED',
        outputFingerprint: null,
      });
      return {
        ok: false,
        error: lpaError('UNAUTHORIZED', `granted permissions exceed the definition for ${definition.agent_id}`, {
          retryable: false,
          details: { escalated },
        }),
      };
    }

    const parsedInput = handler.input.safeParse(input.payload);
    if (!parsedInput.success) {
      finish({
        toolInvocations,
        modelInvocations,
        retries: 0,
        outcome: 'failed',
        status: 'failed',
        errorCode: 'VALIDATION_FAILED',
        outputFingerprint: null,
      });
      return {
        ok: false,
        error: lpaError('VALIDATION_FAILED', `input rejected by ${definition.agent_id} input schema`, {
          retryable: false,
          details: { issues: parsedInput.error.issues.map((issue) => issue.path.join('.')) },
        }),
      };
    }

    const baseContext = this.buildContext(definition, input, executionId, toolInvocations, modelInvocations);
    // `attempt` is the 0-based index of the pass currently running. On the
    // success path it equals the number of retries already performed; after a
    // failed pass it has been incremented, so retries = attempt - 1.
    const maxAttempts = 1 + definition.failure_behavior.max_retries;
    let attempt = 0;
    let lastError: LpaError | undefined;
    let invalidOutput = false;

    while (attempt < maxAttempts) {
      const result = await handler.run({ ...baseContext, attempt }, parsedInput.data);

      if (!result.ok) {
        lastError = result.error;
        if (!result.error.retryable) break;
        attempt += 1;
        continue;
      }

      const parsedOutput = handler.output.safeParse(result.value);
      if (parsedOutput.success) {
        const execution = finish({
          toolInvocations,
          modelInvocations,
          retries: attempt,
          outcome: 'success',
          status: 'completed',
          outputFingerprint: fingerprint(parsedOutput.data),
        });
        return ok({ output: parsedOutput.data, execution });
      }

      invalidOutput = true;
      lastError = lpaError('VALIDATION_FAILED', `output rejected by ${definition.agent_id} output schema`, {
        retryable: definition.failure_behavior.on_invalid_output === 'retry',
        details: { issues: parsedOutput.error.issues.map((issue) => issue.path.join('.')) },
      });
      if (definition.failure_behavior.on_invalid_output !== 'retry') break;
      attempt += 1;
    }

    // Deterministic degradation beats escalation when the agent declared it and
    // a provider failed: no unapproved spend, no broken workflow (phase 09 §18).
    if (
      !invalidOutput &&
      lastError?.code === 'PROVIDER_FAILURE' &&
      definition.model_policy.fallback === 'deterministic_stub' &&
      handler.fallback !== undefined
    ) {
      const fallbackContext: AgentRunContext = { ...baseContext, attempt };
      const fallback = handler.fallback(fallbackContext, parsedInput.data, lastError);
      const parsedFallback = handler.output.safeParse(fallback);
      if (parsedFallback.success) {
        const execution = finish({
          toolInvocations,
          modelInvocations,
          retries: Math.max(0, attempt - 1),
          outcome: 'success',
          status: 'completed',
          outputFingerprint: fingerprint(parsedFallback.data),
        });
        return ok({ output: parsedFallback.data, execution });
      }
    }

    const escalateForReview = invalidOutput && definition.failure_behavior.on_invalid_output === 'escalate';
    finish({
      toolInvocations,
      modelInvocations,
      retries: Math.max(0, attempt - 1),
      outcome: escalateForReview ? 'escalated' : invalidOutput ? 'invalid_output' : 'failed',
      status: escalateForReview ? 'escalated' : 'failed',
      ...(lastError === undefined ? {} : { errorCode: lastError.code }),
      outputFingerprint: null,
    });

    return {
      ok: false,
      error:
        lastError ??
        lpaError('PROVIDER_FAILURE', `agent ${definition.agent_id} produced no result after ${maxAttempts} attempt(s)`),
    };
  }

  private buildContext(
    definition: AgentDefinition,
    input: { readonly agent_id: string; readonly context: AgentExecutionContext },
    executionId: string,
    toolInvocations: ToolInvocation[],
    modelInvocations: ModelInvocationRecord[],
  ): AgentRunContext {
    return {
      definition,
      execution_id: executionId,
      trace_id: input.context.trace_id,
      workflow_id: input.context.workflow_id ?? null,
      learner_id: input.context.learner_id ?? null,
      attempt: 0,
      clock: this.deps.clock,
      tools: this.deps.tools,
      models: this.deps.models,
      recordTool: (invocation) => {
        toolInvocations.push(invocation);
      },
      invokeModel: async (request) => {
        const resolved = this.deps.models.resolve(request.capability_class);
        if (!resolved.ok) {
          modelInvocations.push(
            toInvocationRecord(
              request,
              {
                text: '',
                provider: 'unavailable',
                model: request.capability_class,
                input_tokens: 0,
                output_tokens: 0,
                latency_ms: 0,
                cost_usd: null,
                degraded: true,
              },
              'provider_error',
            ),
          );
          return resolved;
        }
        const response = await resolved.value.gateway.invoke(request);
        if (response.ok) {
          modelInvocations.push(toInvocationRecord(request, response.value));
        } else {
          // A failed provider call is recorded too: cost and reliability
          // reporting must not lose the attempt (master §16, §22).
          modelInvocations.push(
            toInvocationRecord(
              request,
              {
                text: '',
                provider: resolved.value.name,
                model: request.capability_class,
                input_tokens: 0,
                output_tokens: 0,
                latency_ms: 0,
                cost_usd: 0,
                degraded: true,
              },
              response.error.code === 'RATE_LIMITED' ? 'rate_limited' : 'provider_error',
            ),
          );
        }
        return response;
      },
    };
  }

  private buildExecution(
    definition: AgentDefinition,
    input: { readonly payload: unknown; readonly context: AgentExecutionContext },
    executionId: string,
    startedAt: Date,
    outcome: AttemptOutcome,
  ): AgentExecution {
    const now = this.deps.clock.now();
    return {
      execution_id: executionId,
      agent_id: definition.agent_id,
      agent_version: definition.agent_version,
      trace_id: input.context.trace_id,
      workflow_id: input.context.workflow_id ?? null,
      handoff_ref: null,
      learner_id: input.context.learner_id ?? null,
      input_fingerprint: fingerprint(input.payload),
      output_fingerprint: outcome.outputFingerprint,
      tool_invocations: [...outcome.toolInvocations],
      model_invocations: [...outcome.modelInvocations],
      retries: outcome.retries,
      latency_ms: Math.max(0, now.getTime() - startedAt.getTime()),
      outcome: outcome.outcome,
      ...(outcome.errorCode === undefined ? {} : { error_code: outcome.errorCode }),
      status: outcome.status,
      schema_version: '1.0.0',
      created_at: startedAt.toISOString(),
      updated_at: now.toISOString(),
      provenance: {
        produced_by: 'agent-runtime',
        producer_version: this.deps.runtimeVersion ?? RUNTIME_VERSION,
        method: 'deterministic',
      },
    };
  }
}

/** Stable fingerprint of any payload; used for idempotency and audit. */
export function fingerprint(value: unknown): string {
  try {
    return fnv1a(stableStringify(toJson(value)));
  } catch {
    return fnv1a(String(value).slice(0, 512));
  }
}

function toJson(value: unknown): JsonValue {
  if (value === undefined) return null;
  return JSON.parse(JSON.stringify(value)) as JsonValue;
}

export type { ToolRegistry };
