import {
  DOMAIN_EVENT_TYPES,
  type DomainEvent,
  type DomainEventType,
  type WorkflowDefinition,
  type WorkflowInstance,
  type WorkflowName,
  type WorkflowStepDefinition,
} from '@lpa/contracts';
import { createDomainEvent } from '@lpa/events';
import type { DataStore } from '@lpa/persistence';
import type { UnitOfWork } from '@lpa/persistence';
import {
  conflict,
  lpaError,
  notFound,
  ok,
  roundTo,
  type Clock,
  type IdPrefix,
  type Result,
} from '@lpa/shared-kernel';

import type { PolicyEngine } from './policy.js';

/**
 * Durable workflow engine — master §13, phase 06 §16/§17.
 *
 * A learning workflow must survive user disconnect, agent failure, retry, model
 * timeout, partial completion, deployment and replanning. This engine provides:
 *
 *  - declarative step definitions with explicit dependencies
 *  - per-step idempotency keys, so a replayed step never duplicates work
 *  - bounded retries with exponential backoff and a per-attempt timeout
 *  - checkpoints with a state fingerprint after every completed step
 *  - dead-lettering with a recorded reason instead of silent loss
 *  - post-commit event publication through the unit of work outbox
 *
 * Sleeping is injected so tests do not wait on real backoff.
 */

export interface StepContext {
  readonly workflow: WorkflowInstance;
  readonly step: WorkflowStepDefinition;
  readonly attempt: number;
  readonly store: DataStore;
  /** Enqueues a domain event for post-commit publication. */
  enqueue(event: DomainEvent): void;
  readonly state: Readonly<Record<string, unknown>>;
}

/** A step returns a patch merged into the workflow state. */
export type StepHandler = (context: StepContext) => Promise<Result<Readonly<Record<string, unknown>>>>;

export interface WorkflowEngineDependencies {
  readonly store: DataStore;
  readonly unitOfWork: UnitOfWork;
  readonly clock: Clock;
  readonly idGenerator: (prefix: IdPrefix) => string;
  readonly policy: PolicyEngine;
  readonly definitions: readonly WorkflowDefinition[];
  readonly handlers: ReadonlyMap<string, StepHandler>;
  /** Injected so tests and evaluation runs do not sleep. */
  readonly sleep?: (ms: number) => Promise<void>;
}

export interface StartWorkflowInput {
  readonly workflow_name: WorkflowName;
  readonly learner_id?: string;
  readonly trace_id: string;
  readonly payload?: Readonly<Record<string, unknown>>;
}

export class WorkflowEngineError extends Error {}

export class WorkflowEngine {
  private readonly deps: WorkflowEngineDependencies;
  private readonly definitions = new Map<WorkflowName, WorkflowDefinition>();
  private readonly handlers = new Map<string, StepHandler>();

  public constructor(deps: WorkflowEngineDependencies) {
    this.deps = deps;
    for (const definition of deps.definitions) {
      const validation = validateDefinition(definition);
      if (!validation.ok) throw new WorkflowEngineError(validation.error.message);
      this.definitions.set(definition.workflow_name, definition);
    }
    for (const [name, handler] of deps.handlers) this.handlers.set(name, handler);
  }

  public registerHandler(invoke: string, handler: StepHandler): Result<void> {
    if (this.handlers.has(invoke)) {
      return { ok: false, error: conflict(`step handler already registered: ${invoke}`) };
    }
    this.handlers.set(invoke, handler);
    return ok(undefined);
  }

  public definition(name: WorkflowName): WorkflowDefinition | undefined {
    return this.definitions.get(name);
  }

  /**
   * Creates the workflow instance and runs it to completion or to its first
   * blocking failure. Long-running workflows should be started by a worker; the
   * application boundary awaits only up to its own timeout (phase 06 §16).
   */
  public async start(input: StartWorkflowInput): Promise<Result<WorkflowInstance>> {
    const definition = this.definitions.get(input.workflow_name);
    if (definition === undefined) {
      return { ok: false, error: notFound('workflow definition', input.workflow_name) };
    }

    const active = input.learner_id === undefined ? 0 : await this.countActive(input.learner_id);
    const permitted = this.deps.policy.canStartWorkflow(input.workflow_name, active);
    if (!permitted.ok) return permitted;

    const now = this.deps.clock.now();
    const instance: WorkflowInstance = {
      workflow_id: this.deps.idGenerator('wfl'),
      workflow_name: input.workflow_name,
      workflow_version: definition.workflow_version,
      learner_id: input.learner_id ?? null,
      trace_id: input.trace_id,
      current_step: definition.steps[0]?.name ?? 'none',
      steps: definition.steps.map((step, index) => ({
        step_name: step.name,
        sequence: index,
        status: 'pending',
        attempts: 0,
        idempotency_key: `${input.trace_id}:${step.name}`,
      })),
      checkpoints: [],
      state: { ...(input.payload ?? {}) },
      evidence_refs: [],
      decision_refs: [],
      retry_policy: {
        max_attempts: 3,
        initial_backoff_ms: 10,
        backoff_multiplier: 2,
        max_backoff_ms: 200,
        jitter: false,
        timeout_ms: 30_000,
      },
      circuit_breaker: { failure_threshold: 5, reset_timeout_ms: 60_000, half_open_max_calls: 1 },
      retries_total: 0,
      completion_status: 'pending',
      dead_letter_reason: null,
      schema_version: '1.0.0',
      created_at: now.toISOString(),
      provenance: { produced_by: 'control-plane', producer_version: '0.1.0', method: 'deterministic' },
    };

    await this.deps.store.workflows.save(instance);
    return this.advance(instance);
  }

  /** Resumes an interrupted workflow from its stored state. */
  public async resume(workflowId: string): Promise<Result<WorkflowInstance>> {
    const instance = await this.deps.store.workflows.get(workflowId);
    if (instance === undefined) return { ok: false, error: notFound('workflow instance', workflowId) };
    if (instance.completion_status === 'completed') return ok(instance);
    if (instance.completion_status === 'dead_lettered') {
      return {
        ok: false,
        error: lpaError('DEAD_LETTERED', `workflow ${workflowId} is dead-lettered and requires operator action`),
      };
    }
    return this.advance({ ...instance, completion_status: 'running' });
  }

  public async cancel(workflowId: string, reason: string): Promise<Result<WorkflowInstance>> {
    const instance = await this.deps.store.workflows.get(workflowId);
    if (instance === undefined) return { ok: false, error: notFound('workflow instance', workflowId) };
    if (instance.completion_status === 'completed') {
      return { ok: false, error: conflict(`workflow ${workflowId} already completed`) };
    }
    const cancelled: WorkflowInstance = {
      ...instance,
      completion_status: 'cancelled',
      dead_letter_reason: reason,
      updated_at: this.deps.clock.now().toISOString(),
    };
    await this.deps.store.workflows.save(cancelled);
    return ok(cancelled);
  }

  private async advance(instance: WorkflowInstance): Promise<Result<WorkflowInstance>> {
    const definition = this.definitions.get(instance.workflow_name);
    if (definition === undefined) {
      return { ok: false, error: notFound('workflow definition', instance.workflow_name) };
    }

    let current: WorkflowInstance = { ...instance, completion_status: 'running' };

    for (const step of definition.steps) {
      const record = current.steps.find((candidate) => candidate.step_name === step.name);
      // Idempotency: a step already completed in a previous run is never re-run.
      if (record?.status === 'completed') continue;

      const unmet = step.depends_on.filter(
        (dependency) =>
          current.steps.find((candidate) => candidate.step_name === dependency)?.status !== 'completed',
      );
      if (unmet.length > 0) {
        if (step.optional) continue;
        return this.deadLetter(current, `step "${step.name}" has unsatisfied dependencies: ${unmet.join(', ')}`);
      }

      const executed = await this.executeStep(current, step);
      if (!executed.ok) return executed;
      current = executed.value;
    }

    const completed: WorkflowInstance = {
      ...current,
      completion_status: 'completed',
      dead_letter_reason: null,
      updated_at: this.deps.clock.now().toISOString(),
    };
    await this.deps.store.workflows.save(completed);
    await this.emit(completed, definition);
    return ok(completed);
  }

  private async executeStep(
    instance: WorkflowInstance,
    step: WorkflowStepDefinition,
  ): Promise<Result<WorkflowInstance>> {
    const handler = this.handlers.get(step.invoke);
    if (handler === undefined) {
      if (step.optional) return ok(this.markStep(instance, step, 'skipped'));
      return this.deadLetter(instance, `no handler registered for step "${step.name}" (invoke: ${step.invoke})`);
    }

    let attempt = 0;
    let lastError: ReturnType<typeof lpaError> | undefined;
    let retriesTotal = instance.retries_total;

    while (attempt < instance.retry_policy.max_attempts) {
      // Step events are collected and published with the step's own state write,
      // inside one transaction: partially completed work never emits an event.
      const outbox: DomainEvent[] = [];
      const outcome = await this.runWithTimeout(instance, step, handler, attempt, outbox);

      if (outcome.ok) {
        const merged = this.mergeState(instance, outcome.value);
        const next: WorkflowInstance = {
          ...this.markStep(merged, step, 'completed'),
          retries_total: retriesTotal,
          current_step: step.name,
        };
        await this.persist(next, outbox);
        return ok(next);
      }

      lastError = outcome.error;
      if (!outcome.error.retryable) break;
      attempt += 1;
      retriesTotal += 1;
      await this.backoff(instance, attempt);
    }

    if (step.optional) return ok(this.markStep(instance, step, 'skipped'));
    return this.deadLetter(
      { ...instance, retries_total: retriesTotal },
      `step "${step.name}" failed: ${lastError?.message ?? 'unknown error'}`,
    );
  }

  /** State write and step events commit together, or not at all. */
  private async persist(instance: WorkflowInstance, outbox: readonly DomainEvent[]): Promise<void> {
    await this.deps.unitOfWork.run(async (tx) => {
      await tx.store.workflows.save(instance);
      for (const event of outbox) tx.enqueue(event);
    });
  }

  private async runWithTimeout(
    instance: WorkflowInstance,
    step: WorkflowStepDefinition,
    handler: StepHandler,
    attempt: number,
    outbox: DomainEvent[],
  ): Promise<Result<Readonly<Record<string, unknown>>>> {
    const inflight = handler({
      workflow: instance,
      step,
      attempt,
      store: this.deps.store,
      enqueue: (event) => outbox.push(event),
      state: instance.state,
    });

    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<Result<never>>((resolve) => {
      timer = setTimeout(
        () =>
          resolve({
            ok: false,
            error: lpaError('TIMEOUT', `step "${step.name}" exceeded ${instance.retry_policy.timeout_ms}ms`),
          }),
        instance.retry_policy.timeout_ms,
      );
    });

    try {
      return await Promise.race([inflight, timeout]);
    } finally {
      if (timer !== undefined) clearTimeout(timer);
    }
  }

  private async backoff(instance: WorkflowInstance, attempt: number): Promise<void> {
    const policy = instance.retry_policy;
    const delay = Math.min(
      policy.max_backoff_ms,
      policy.initial_backoff_ms * policy.backoff_multiplier ** (attempt - 1),
    );
    // Deterministic jitter factor keeps retries reproducible under test.
    await this.sleep(policy.jitter ? roundTo(delay * 0.9, 0) : delay);
  }

  private sleep(ms: number): Promise<void> {
    if (this.deps.sleep !== undefined) return this.deps.sleep(ms);
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  private mergeState(
    instance: WorkflowInstance,
    patch: Readonly<Record<string, unknown>>,
  ): WorkflowInstance {
    return { ...instance, state: { ...instance.state, ...patch } };
  }

  private markStep(
    instance: WorkflowInstance,
    step: WorkflowStepDefinition,
    status: 'completed' | 'skipped',
  ): WorkflowInstance {
    const now = this.deps.clock.now();
    const steps = instance.steps.map((record) =>
      record.step_name === step.name
        ? {
            ...record,
            status,
            attempts: record.attempts + 1,
            started_at: record.started_at ?? now.toISOString(),
            finished_at: now.toISOString(),
          }
        : record,
    );

    const sequence = (instance.checkpoints.at(-1)?.sequence ?? -1) + 1;
    const checkpoints = step.checkpoint
      ? [
          ...instance.checkpoints,
          {
            checkpoint_id: `${instance.workflow_id}:${sequence}`,
            step_name: step.name,
            sequence,
            state_fingerprint: fingerprintState(instance.state),
            created_at: now.toISOString(),
            resumable: true,
          },
        ]
      : instance.checkpoints;

    return {
      ...instance,
      steps,
      checkpoints,
      current_step: step.name,
      updated_at: now.toISOString(),
    };
  }

  private async deadLetter(instance: WorkflowInstance, reason: string): Promise<Result<WorkflowInstance>> {
    const deadLettered: WorkflowInstance = {
      ...instance,
      completion_status: 'dead_lettered',
      dead_letter_reason: reason,
      updated_at: this.deps.clock.now().toISOString(),
    };
    await this.deps.store.workflows.save(deadLettered);
    return {
      ok: false,
      error: lpaError('DEAD_LETTERED', reason, {
        retryable: false,
        details: { workflow_id: instance.workflow_id },
      }),
    };
  }

  private async emit(instance: WorkflowInstance, definition: WorkflowDefinition): Promise<void> {
    const events = definition.emits.filter((name): name is DomainEventType =>
      (DOMAIN_EVENT_TYPES as readonly string[]).includes(name),
    );
    if (events.length === 0) return;

    await this.deps.unitOfWork.run(async (tx) => {
      for (const eventType of events) {
        tx.enqueue(
          createDomainEvent(
            {
              event_type: eventType,
              aggregate_type: 'WorkflowInstance',
              aggregate_id: instance.workflow_id,
              payload: { workflow_name: instance.workflow_name, state: instance.state },
              producer: 'control-plane',
              learner_id: instance.learner_id,
              workflow_id: instance.workflow_id,
              trace_id: instance.trace_id,
              policy_version: this.deps.policy.policy_version,
            },
            { clock: this.deps.clock, idGenerator: this.deps.idGenerator },
          ),
        );
      }
    });
  }

  private async countActive(learnerId: string): Promise<number> {
    const incomplete = await this.deps.store.workflows.listIncomplete();
    return incomplete.filter(
      (instance) => instance.learner_id === learnerId && instance.completion_status !== 'dead_lettered',
    ).length;
  }
}

/** Validates that emitted events are real domain events and steps have handlers. */
export function validateDefinition(definition: WorkflowDefinition): Result<WorkflowDefinition> {
  const unknownEvents = definition.emits.filter(
    (name) => !(DOMAIN_EVENT_TYPES as readonly string[]).includes(name),
  );
  if (unknownEvents.length > 0) {
    return {
      ok: false,
      error: lpaError('VALIDATION_FAILED', `workflow emits unknown domain events: ${unknownEvents.join(', ')}`, {
        retryable: false,
      }),
    };
  }

  const names = definition.steps.map((step) => step.name);
  const duplicates = names.filter((name, index) => names.indexOf(name) !== index);
  if (duplicates.length > 0) {
    return { ok: false, error: conflict(`duplicate step names: ${duplicates.join(', ')}`) };
  }

  for (const step of definition.steps) {
    const missing = step.depends_on.filter((dependency) => !names.includes(dependency));
    if (missing.length > 0) {
      return {
        ok: false,
        error: lpaError('VALIDATION_FAILED', `step "${step.name}" depends on unknown steps: ${missing.join(', ')}`, {
          retryable: false,
        }),
      };
    }
  }

  return ok(definition);
}

function fingerprintState(state: Readonly<Record<string, unknown>>): string {
  const keys = Object.keys(state).sort();
  return keys.map((key) => `${key}=${String(state[key])}`).join('|');
}
