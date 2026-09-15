import { describe, expect, it } from 'vitest';
import { InMemoryEventBus } from '@lpa/events';
import { InMemoryDataStore, UnitOfWork } from '@lpa/persistence';
import { isErr, lpaError, ok } from '@lpa/shared-kernel';
import { FIXTURE_IDS, makeWorkflowInstance, testDeps } from '@lpa/test-support';
import type { WorkflowDefinition } from '@lpa/contracts';

import { WORKFLOW_DEFINITIONS, definitionFor } from './definitions.js';
import { DEFAULT_POLICY, createPolicyEngine, routeDomain } from './policy.js';
import { WorkflowEngine, validateDefinition, type StepHandler } from './workflow-engine.js';

const noSleep = async (): Promise<void> => undefined;

const simpleDefinition: WorkflowDefinition = {
  workflow_name: 'decide_next_action',
  workflow_version: '1.0.0',
  trigger: 'test',
  steps: [
    { name: 'a', kind: 'deterministic', invoke: 'a', depends_on: [], input_schema_version: '1', output_schema_version: '1', checkpoint: true, optional: false },
    { name: 'b', kind: 'deterministic', invoke: 'b', depends_on: ['a'], input_schema_version: '1', output_schema_version: '1', checkpoint: true, optional: false },
  ],
  emits: ['LearningDecisionCreated'],
  synchronous_boundary: 'none',
  audit_required: true,
};

function build(handlers: Record<string, StepHandler>, definitions: readonly WorkflowDefinition[] = [simpleDefinition]) {
  const deps = testDeps();
  const store = new InMemoryDataStore();
  const bus = new InMemoryEventBus();
  const unitOfWork = new UnitOfWork({ store, bus });
  const engine = new WorkflowEngine({
    store,
    unitOfWork,
    clock: deps.clock,
    idGenerator: deps.idGenerator,
    policy: createPolicyEngine(),
    definitions,
    handlers: new Map(Object.entries(handlers)),
    sleep: noSleep,
  });
  return { engine, store, bus, deps };
}

const okHandler = (patch: Record<string, unknown>): StepHandler => async () => ok(patch);

describe('policy boundary (phase 06 §16)', () => {
  it('refuses a workflow that is not permitted by policy', () => {
    const policy = createPolicyEngine({ ...DEFAULT_POLICY, allowed_workflows: ['capture_evidence'] });
    const result = policy.canStartWorkflow('decide_next_action', 0);
    expect(isErr(result)).toBe(true);
  });

  it('refuses to exceed the concurrent workflow limit for one learner', () => {
    const policy = createPolicyEngine(DEFAULT_POLICY);
    expect(isErr(policy.canStartWorkflow('decide_next_action', 3))).toBe(true);
    expect(policy.canStartWorkflow('decide_next_action', 2).ok).toBe(true);
  });

  it('refuses an agent permission escalation', () => {
    const policy = createPolicyEngine(DEFAULT_POLICY);
    const result = policy.canInvokeAgent('agn_teacher-python', ['write:evidence'], ['read:learner_state']);
    expect(isErr(result)).toBe(true);
    if (isErr(result)) expect(result.error.code).toBe('UNAUTHORIZED');
  });

  it('routes a domain to exactly one Teacher Agent', () => {
    const route = routeDomain('python');
    expect(route.ok).toBe(true);
    if (route.ok) expect(route.value.teacher_agent_id).toBe('agn_teacher-python');
    expect(isErr(routeDomain('not-a-domain' as 'python'))).toBe(true);
  });
});

describe('workflow definitions (master §13)', () => {
  it('declares all eleven approved workflows with unique step names', () => {
    expect(WORKFLOW_DEFINITIONS).toHaveLength(11);
    for (const definition of WORKFLOW_DEFINITIONS) {
      expect(validateDefinition(definition).ok).toBe(true);
      expect(definition.audit_required).toBe(true);
    }
    expect(definitionFor('decide_next_action')?.emits).toEqual(['LearningDecisionCreated']);
  });

  it('rejects a definition that emits something which is not a domain event', () => {
    const invalid = { ...simpleDefinition, emits: ['NotARealEvent'] };
    expect(isErr(validateDefinition(invalid))).toBe(true);
  });

  it('rejects a step that depends on an unknown step', () => {
    const invalid: WorkflowDefinition = {
      ...simpleDefinition,
      steps: [{ ...simpleDefinition.steps[1]!, depends_on: ['missing'] }],
    };
    expect(isErr(validateDefinition(invalid))).toBe(true);
  });
});

describe('workflow engine (durable execution)', () => {
  it('runs steps in dependency order, checkpoints and emits post-commit events', async () => {
    const { engine, store, bus } = build({ a: okHandler({ a: 1 }), b: okHandler({ b: 2 }) });

    const result = await engine.start({
      workflow_name: 'decide_next_action',
      learner_id: FIXTURE_IDS.learner,
      trace_id: FIXTURE_IDS.trace,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.completion_status).toBe('completed');
    expect(result.value.state).toEqual({ a: 1, b: 2 });
    expect(result.value.checkpoints).toHaveLength(2);
    expect(result.value.steps.every((step) => step.status === 'completed')).toBe(true);
    expect(bus.history().map((event) => event.event_type)).toEqual(['LearningDecisionCreated']);
    expect(await store.events.count()).toBe(1);
  });

  it('never re-runs a completed step when resumed', async () => {
    let executions = 0;
    const { engine } = build({
      a: async () => {
        executions += 1;
        return ok({ a: 1 });
      },
      b: okHandler({ b: 2 }),
    });

    const started = await engine.start({
      workflow_name: 'decide_next_action',
      learner_id: FIXTURE_IDS.learner,
      trace_id: FIXTURE_IDS.trace,
    });
    if (!started.ok) throw new Error('start failed');

    const resumed = await engine.resume(started.value.workflow_id);
    expect(resumed.ok).toBe(true);
    expect(executions).toBe(1);
  });

  it('retries a retryable failure and records the retry count', async () => {
    let attempts = 0;
    const { engine } = build({
      a: async () => {
        attempts += 1;
        return attempts < 2 ? err() : ok({ a: 1 });
      },
      b: okHandler({ b: 2 }),
    });

    const result = await engine.start({
      workflow_name: 'decide_next_action',
      learner_id: FIXTURE_IDS.learner,
      trace_id: FIXTURE_IDS.trace,
    });

    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.retries_total).toBe(1);
    expect(attempts).toBe(2);
  });

  it('does not retry a policy violation', async () => {
    let attempts = 0;
    const { engine } = build({
      a: async () => {
        attempts += 1;
        return { ok: false, error: lpaError('POLICY_VIOLATION', 'domain blocked') };
      },
      b: okHandler({ b: 2 }),
    });

    const result = await engine.start({
      workflow_name: 'decide_next_action',
      learner_id: FIXTURE_IDS.learner,
      trace_id: FIXTURE_IDS.trace,
    });

    expect(isErr(result)).toBe(true);
    expect(attempts).toBe(1);
  });

  it('dead-letters an exhausted workflow with a recorded reason', async () => {
    const { engine, store, bus } = build({
      a: async () => err(),
      b: okHandler({ b: 2 }),
    });

    const result = await engine.start({
      workflow_name: 'decide_next_action',
      learner_id: FIXTURE_IDS.learner,
      trace_id: FIXTURE_IDS.trace,
    });

    expect(isErr(result)).toBe(true);
    if (isErr(result)) expect(result.error.code).toBe('DEAD_LETTERED');

    const stored = await store.workflows.listIncomplete();
    expect(stored).toHaveLength(0);
    // A dead-lettered workflow must not emit a success event.
    expect(bus.history()).toHaveLength(0);
  });

  it('skips an optional step whose handler is missing', async () => {
    const definition: WorkflowDefinition = {
      ...simpleDefinition,
      steps: [
        simpleDefinition.steps[0]!,
        { ...simpleDefinition.steps[1]!, invoke: 'unregistered', optional: true },
      ],
    };
    const { engine } = build({ a: okHandler({ a: 1 }) }, [definition]);

    const result = await engine.start({
      workflow_name: 'decide_next_action',
      learner_id: FIXTURE_IDS.learner,
      trace_id: FIXTURE_IDS.trace,
    });

    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.steps[1]?.status).toBe('skipped');
  });

  it('refuses to start a workflow that policy does not permit', async () => {
    const deps = testDeps();
    const store = new InMemoryDataStore();
    const unitOfWork = new UnitOfWork({ store });
    const engine = new WorkflowEngine({
      store,
      unitOfWork,
      clock: deps.clock,
      idGenerator: deps.idGenerator,
      policy: createPolicyEngine({ ...DEFAULT_POLICY, allowed_workflows: ['retention_scan'] }),
      definitions: [simpleDefinition],
      handlers: new Map([['a', okHandler({ a: 1 })], ['b', okHandler({ b: 2 })]]),
      sleep: noSleep,
    });

    const result = await engine.start({
      workflow_name: 'decide_next_action',
      learner_id: FIXTURE_IDS.learner,
      trace_id: FIXTURE_IDS.trace,
    });
    expect(isErr(result)).toBe(true);
  });

  it('cancels an in-flight workflow and refuses to cancel a completed one', async () => {
    const { engine, store } = build({ a: okHandler({ a: 1 }), b: okHandler({ b: 2 }) });

    // Simulate a workflow that is mid-flight (for example, paused for a learner
    // who disconnected while the worker was running it).
    await store.workflows.save(makeWorkflowInstance({ completion_status: 'running' }));

    const cancelled = await engine.cancel(FIXTURE_IDS.workflow, 'learner session ended');
    expect(cancelled.ok).toBe(true);
    if (cancelled.ok) {
      expect(cancelled.value.completion_status).toBe('cancelled');
      expect(cancelled.value.dead_letter_reason).toBe('learner session ended');
    }

    const completed = await engine.start({
      workflow_name: 'decide_next_action',
      learner_id: FIXTURE_IDS.learner,
      trace_id: FIXTURE_IDS.trace,
    });
    if (!completed.ok) throw new Error('start failed');
    const rejected = await engine.cancel(completed.value.workflow_id, 'too late');
    expect(isErr(rejected)).toBe(true);
    if (isErr(rejected)) expect(rejected.error.code).toBe('CONFLICT');
  });
});

function err() {
  return { ok: false as const, error: lpaError('PROVIDER_FAILURE', 'transient upstream failure') };
}
