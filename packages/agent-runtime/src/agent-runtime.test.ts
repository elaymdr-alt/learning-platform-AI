import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { isErr, lpaError, ok, stableStringify, type JsonValue } from '@lpa/shared-kernel';
import { DOMAIN_CATALOG, type AgentDefinition, type AgentExecution } from '@lpa/contracts';
import { FIXTURE_IDS, FIXTURE_INSTANT, makeAgentDefinition, testDeps } from '@lpa/test-support';

import { ProviderRegistry, StubModelGateway } from './model-gateway.js';
import { AgentRuntime, fingerprint, type AgentHandler, type AgentRunContext } from './runtime.js';
import { ToolRegistry } from './tools.js';
import { buildTeacherAgentDefinitions } from './teacher-agents.js';

function buildRuntime(options: { readonly failPattern?: RegExp; readonly executions?: AgentExecution[] } = {}) {
  const deps = testDeps(FIXTURE_INSTANT);
  const models = new ProviderRegistry();
  models.register('stub', {
    gateway: new StubModelGateway(options.failPattern === undefined ? {} : { failPattern: options.failPattern }),
    capability_classes: ['no_model', 'economy', 'balanced', 'reasoning', 'embedding'],
    approval: 'approved',
  });

  const tools = new ToolRegistry({
    clock: deps.clock,
    fingerprint: (args) => fingerprint(args),
  });
  tools.register({
    name: 'retrieve_content',
    description: 'search indexed content',
    required_permissions: ['invoke:retrieval'],
    side_effects: false,
    invoke: async () => ok({ chunks: 2 }),
  });
  tools.register({
    name: 'write_evidence',
    description: 'would mutate canonical learner state',
    required_permissions: ['write:evidence'],
    side_effects: true,
    invoke: async () => ok({ written: true }),
  });

  const runtime = new AgentRuntime({
    clock: deps.clock,
    idGenerator: deps.idGenerator,
    tools,
    models,
    policyVersion: 'policy@1.0.0',
    ...(options.executions === undefined
      ? {}
      : { onExecution: (execution: AgentExecution) => options.executions?.push(execution) }),
  });

  return { runtime, tools, models, deps };
}

const definition = (overrides: Partial<AgentDefinition> = {}): AgentDefinition =>
  makeAgentDefinition({
    tools: ['retrieve_content', 'write_evidence'],
    permissions: ['read:learner_state', 'read:knowledge', 'invoke:model', 'invoke:retrieval'],
    ...overrides,
  });

function echoHandler(overrides: Partial<AgentHandler> = {}): AgentHandler {
  return {
    input: z.object({ text: z.string().min(1) }),
    output: z.object({ reply: z.string(), tool_calls: z.number().int().nonnegative() }),
    run: async (context: AgentRunContext, input: { text: string }) => {
      const tool = await context.tools.invoke(context.definition, 'retrieve_content', { query: input.text });
      if (tool.ok) context.recordTool(tool.value.invocation);
      return ok({ reply: `echo:${input.text}`, tool_calls: tool.ok ? 1 : 0 });
    },
    ...overrides,
  };
}

describe('teacher agent catalogue (master §3/§4.2)', () => {
  it('generates exactly one Teacher Agent per approved domain', () => {
    const agents = buildTeacherAgentDefinitions({ createdAt: FIXTURE_INSTANT });
    expect(agents).toHaveLength(34);
    expect(new Set(agents.map((agent) => agent.agent_id)).size).toBe(34);
    expect(agents.map((agent) => agent.agent_id).sort()).toEqual(
      DOMAIN_CATALOG.map((domain) => domain.teacher_agent_id).sort(),
    );
  });

  it('denies Teacher Agents any path to mutating canonical learner state', () => {
    for (const agent of buildTeacherAgentDefinitions({ createdAt: FIXTURE_INSTANT })) {
      expect(agent.permissions).not.toContain('write:evidence');
      expect(agent.guardrails.map((guardrail) => guardrail.code)).toContain('no_state_mutation');
      expect(agent.model_policy.fallback).toBe('deterministic_stub');
    }
  });
});

describe('model gateway (master §P10)', () => {
  it('is provider-independent and free by default', async () => {
    const gateway = new StubModelGateway();
    const response = await gateway.invoke({
      capability_class: 'balanced',
      prompt: 'explain recursion',
      prompt_version: 'teacher@1.0.0',
      response_format: 'text',
    });
    expect(response.ok).toBe(true);
    if (response.ok) {
      expect(response.value.cost_usd).toBe(0);
      expect(response.value.degraded).toBe(true);
    }
  });

  it('refuses to use a provider that is not approved', () => {
    const registry = new ProviderRegistry();
    registry.register('proposed-vendor', {
      gateway: new StubModelGateway(),
      capability_classes: ['reasoning'],
      approval: 'proposed',
    });
    expect(isErr(registry.resolve('reasoning'))).toBe(true);
  });

  it('is deterministic for identical prompts', async () => {
    const gateway = new StubModelGateway();
    const request = { capability_class: 'balanced' as const, prompt: 'p', prompt_version: 'v1', response_format: 'text' as const };
    const first = await gateway.invoke(request);
    const second = await gateway.invoke(request);
    expect(first).toEqual(second);
  });
});

describe('tool registry (master §17 least privilege)', () => {
  it('allows a declared tool when permissions are held', async () => {
    const { tools } = buildRuntime();
    const agent = definition();
    const result = await tools.invoke(agent, 'retrieve_content', { query: 'x' });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.invocation.outcome).toBe('success');
  });

  it('denies an undeclared tool even if it is registered', async () => {
    const { tools } = buildRuntime();
    const agent = definition({ tools: ['retrieve_content'] });
    const result = await tools.invoke(agent, 'write_evidence', { skill: 's' });
    expect(isErr(result)).toBe(true);
    if (isErr(result)) expect(result.error.code).toBe('UNAUTHORIZED');
  });

  it('denies a declared tool when the permission is missing', async () => {
    const { tools } = buildRuntime();
    const agent = definition({ tools: ['retrieve_content'], permissions: ['read:learner_state'] });
    const result = await tools.invoke(agent, 'retrieve_content', { query: 'x' });
    expect(isErr(result)).toBe(true);
  });

  it('only exposes tools the agent may actually use', () => {
    const { tools } = buildRuntime();
    const allowed = tools.allowedFor(definition({ permissions: ['invoke:retrieval'] }));
    expect(allowed.map((tool) => tool.name)).toEqual(['retrieve_content']);
  });
});

describe('agent runtime (phase 08 §16)', () => {
  it('executes a valid agent and records a complete execution', async () => {
    const executions: AgentExecution[] = [];
    const { runtime } = buildRuntime({ executions });
    runtime.register(definition(), echoHandler());

    const result = await runtime.execute({
      agent_id: 'agn_teacher-python',
      payload: { text: 'recursion' },
      context: { trace_id: FIXTURE_IDS.trace, learner_id: FIXTURE_IDS.learner },
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.output).toEqual({ reply: 'echo:recursion', tool_calls: 1 });
    expect(result.value.execution.outcome).toBe('success');
    expect(result.value.execution.status).toBe('completed');
    expect(result.value.execution.tool_invocations).toHaveLength(1);
    expect(result.value.execution.trace_id).toBe(FIXTURE_IDS.trace);
    expect(executions).toHaveLength(1);
  });

  it('audits a rejected input instead of executing it', async () => {
    const executions: AgentExecution[] = [];
    const { runtime } = buildRuntime({ executions });
    runtime.register(definition(), echoHandler());

    const result = await runtime.execute({
      agent_id: 'agn_teacher-python',
      payload: { text: '' },
      context: { trace_id: FIXTURE_IDS.trace },
    });

    expect(isErr(result)).toBe(true);
    if (isErr(result)) expect(result.error.code).toBe('VALIDATION_FAILED');
    expect(executions[0]?.error_code).toBe('VALIDATION_FAILED');
    expect(executions[0]?.outcome).toBe('failed');
  });

  it('refuses permission escalation beyond the agent definition', async () => {
    const executions: AgentExecution[] = [];
    const { runtime } = buildRuntime({ executions });
    runtime.register(definition({ permissions: ['read:learner_state'] }), echoHandler());

    const result = await runtime.execute({
      agent_id: 'agn_teacher-python',
      payload: { text: 'x' },
      context: { trace_id: FIXTURE_IDS.trace, granted_permissions: ['write:evidence'] },
    });

    expect(isErr(result)).toBe(true);
    if (isErr(result)) expect(result.error.code).toBe('UNAUTHORIZED');
    expect(executions[0]?.outcome).toBe('denied');
  });

  it('retries invalid output and then reports it without corrupting the record', async () => {
    const executions: AgentExecution[] = [];
    const { runtime } = buildRuntime({ executions });
    let attempts = 0;
    runtime.register(
      definition(),
      echoHandler({
        run: async () => {
          attempts += 1;
          return ok({ reply: 123 }) as never;
        },
      }),
    );

    const result = await runtime.execute({
      agent_id: 'agn_teacher-python',
      payload: { text: 'x' },
      context: { trace_id: FIXTURE_IDS.trace },
    });

    expect(isErr(result)).toBe(true);
    if (isErr(result)) expect(result.error.code).toBe('VALIDATION_FAILED');
    expect(attempts).toBe(2);
    expect(executions[0]?.outcome).toBe('invalid_output');
    expect(executions[0]?.retries).toBe(1);
  });

  it('degrades to a deterministic response when the model provider fails', async () => {
    const executions: AgentExecution[] = [];
    const { runtime } = buildRuntime({ executions, failPattern: /explain/ });
    let sawFallback = false;

    runtime.register(
      definition(),
      echoHandler({
        run: async (context: AgentRunContext, _input: { text: string }) => {
          const model = await context.invokeModel({
            capability_class: 'balanced',
            prompt: 'explain recursion',
            prompt_version: 'teacher@1.0.0',
            response_format: 'text',
          });
          if (!model.ok) return model;
          return ok({ reply: model.value.text, tool_calls: 0 });
        },
        fallback: () => {
          sawFallback = true;
          return { reply: 'deterministic explanation unavailable', tool_calls: 0 };
        },
      }),
    );

    const result = await runtime.execute({
      agent_id: 'agn_teacher-python',
      payload: { text: 'x' },
      context: { trace_id: FIXTURE_IDS.trace },
    });

    expect(sawFallback).toBe(true);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.execution.outcome).toBe('success');
      expect(result.value.execution.model_invocations[0]?.outcome).toBe('provider_error');
    }
  });

  it('never registers the same agent version twice', () => {
    const { runtime } = buildRuntime();
    expect(runtime.register(definition(), echoHandler()).ok).toBe(true);
    const duplicate = runtime.register(definition(), echoHandler());
    expect(isErr(duplicate)).toBe(true);
    if (isErr(duplicate)) expect(duplicate.error.code).toBe('CONFLICT');
  });

  it('refuses to execute an unregistered agent', async () => {
    const { runtime } = buildRuntime();
    const result = await runtime.execute({
      agent_id: 'agn_missing-agent',
      payload: {},
      context: { trace_id: FIXTURE_IDS.trace },
    });
    expect(isErr(result)).toBe(true);
  });

  it('propagates a non-retryable agent failure without retrying', async () => {
    const { runtime } = buildRuntime();
    let attempts = 0;
    runtime.register(
      definition(),
      echoHandler({
        run: async () => {
          attempts += 1;
          return { ok: false, error: lpaError('POLICY_VIOLATION', 'domain scope violation') };
        },
      }),
    );

    const result = await runtime.execute({
      agent_id: 'agn_teacher-python',
      payload: { text: 'x' },
      context: { trace_id: FIXTURE_IDS.trace },
    });

    expect(attempts).toBe(1);
    expect(isErr(result)).toBe(true);
  });
});

describe('fingerprinting', () => {
  it('is order-independent and stable', () => {
    expect(fingerprint({ b: 1, a: 2 })).toBe(fingerprint({ a: 2, b: 1 }));
    expect(stableStringify({ a: 1 } as JsonValue)).toBe('{"a":1}');
  });
});
