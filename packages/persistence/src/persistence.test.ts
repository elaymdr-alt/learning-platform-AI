import { beforeEach, describe, expect, it } from 'vitest';

import { InMemoryEventBus } from '@lpa/events';
import { isErr } from '@lpa/shared-kernel';
import {
  FIXTURE_IDS,
  makeActivity,
  makeAgentExecution,
  makeDecision,
  makeDomainEvent,
  makeEvidence,
  makeLearnerState,
  makeWorkflowInstance,
} from '@lpa/test-support';

import { InMemoryDataStore, inMemoryDataStoreFactory } from './in-memory.js';
import { UnitOfWork, runAsResult } from './unit-of-work.js';

describe('learner state repository (phase 04 §P3)', () => {
  it('keeps history and never overwrites a snapshot', async () => {
    const store = new InMemoryDataStore();
    await store.learnerStates.saveSnapshot(makeLearnerState({ snapshot_version: 1 }));
    await store.learnerStates.saveSnapshot(makeLearnerState({ snapshot_version: 2 }));

    expect((await store.learnerStates.getCurrent(FIXTURE_IDS.learner))?.snapshot_version).toBe(2);
    expect(await store.learnerStates.listVersions(FIXTURE_IDS.learner)).toHaveLength(2);

    await expect(store.learnerStates.saveSnapshot(makeLearnerState({ snapshot_version: 1 }))).rejects.toThrow(
      /immutable/,
    );
  });
});

describe('evidence repository (phase 07 §18.1)', () => {
  it('is append-only and queryable by learner and skill', async () => {
    const store = new InMemoryDataStore();
    await store.evidence.append(makeEvidence());

    expect(await store.evidence.listByLearner(FIXTURE_IDS.learner)).toHaveLength(1);
    expect(await store.evidence.listBySkill(FIXTURE_IDS.skill)).toHaveLength(1);
    expect(await store.evidence.listBySkill('skl_ffffffffffffffff')).toHaveLength(0);
    await expect(store.evidence.append(makeEvidence())).rejects.toThrow(/append-only/);
  });
});

describe('event store (master §14)', () => {
  it('is append-only', async () => {
    const store = new InMemoryDataStore();
    const event = makeDomainEvent();
    await store.events.append([event]);
    await expect(store.events.append([event])).rejects.toThrow(/append-only/);
    expect(await store.events.count()).toBe(1);
  });
});

describe('unit of work (master §13, §18)', () => {
  let store: InMemoryDataStore;
  let bus: InMemoryEventBus;
  let unitOfWork: UnitOfWork;

  beforeEach(() => {
    store = new InMemoryDataStore();
    bus = new InMemoryEventBus();
    unitOfWork = new UnitOfWork({ store, bus });
  });

  it('publishes enqueued events only after the transaction commits', async () => {
    const observedDuringTransaction: number[] = [];

    await unitOfWork.run(async (tx) => {
      await tx.store.evidence.append(makeEvidence());
      tx.enqueue(makeDomainEvent());
      observedDuringTransaction.push(bus.history().length);
    });

    expect(observedDuringTransaction).toEqual([0]);
    expect(bus.history()).toHaveLength(1);
    expect(await store.events.count()).toBe(1);
  });

  it('discards the outbox and emits nothing when the transaction fails', async () => {
    const result = await runAsResult(unitOfWork, async (tx) => {
      tx.enqueue(makeDomainEvent());
      throw new Error('state boundary rejected the update');
    });

    expect(isErr(result)).toBe(true);
    expect(bus.history()).toHaveLength(0);
    expect(await store.events.count()).toBe(0);
  });

  it('serialises concurrent transactions so no half-applied state is observed', async () => {
    const order: string[] = [];
    await Promise.all([
      unitOfWork.run(async () => {
        order.push('a-start');
        await new Promise((resolve) => setTimeout(resolve, 5));
        order.push('a-end');
      }),
      unitOfWork.run(async () => {
        order.push('b-start');
        order.push('b-end');
      }),
    ]);

    expect(order).toEqual(['a-start', 'a-end', 'b-start', 'b-end']);
  });
});

describe('learner erasure (phase 07 §17)', () => {
  it('purges every learner-scoped record and returns what was removed', async () => {
    const store = new InMemoryDataStore();
    await store.evidence.append(makeEvidence());
    await store.learnerStates.saveSnapshot(makeLearnerState());
    await store.decisions.save(makeDecision());
    await store.activities.save(makeActivity());
    await store.events.append([makeDomainEvent()]);
    await store.agentExecutions.save(makeAgentExecution());
    await store.workflows.save(makeWorkflowInstance());

    const counts = await store.purgeLearner(FIXTURE_IDS.learner);

    expect(counts.evidence).toBe(1);
    expect(counts.decisions).toBe(1);
    expect(counts.activities).toBe(1);
    expect(counts.events).toBe(1);
    expect(counts.agent_executions).toBe(1);
    expect(counts.workflows).toBe(1);
    expect(counts.state_snapshots).toBe(1);

    expect(await store.evidence.get(FIXTURE_IDS.evidence)).toBeUndefined();
    expect(await store.learnerStates.getCurrent(FIXTURE_IDS.learner)).toBeUndefined();
    expect(await store.decisions.get(FIXTURE_IDS.decision)).toBeUndefined();
    expect(await store.activities.get(FIXTURE_IDS.activity)).toBeUndefined();
    expect(await store.events.count()).toBe(0);

    // The lifecycle log itself must survive the purge of the same learner.
    await store.lifecycle.append({
      action_id: 'lca_0123456789abcdef',
      learner_id: FIXTURE_IDS.learner,
      action: 'delete',
      trigger: 'erasure_request',
      dry_run: false,
      policy_version: 'lifecycle-policy@1.0.0',
      counts: { evidence: counts.evidence, events: counts.events },
      executed_at: '2026-09-15T10:00:00.000Z',
      provenance: { produced_by: 'lifecycle', producer_version: '0.1.0', method: 'deterministic' },
    });
    expect(await store.lifecycle.count()).toBe(1);
  });

  it('purges an unknown learner without touching other learners', async () => {
    const store = new InMemoryDataStore();
    await store.evidence.append(makeEvidence());

    const counts = await store.purgeLearner('lrn_ffffffffffffffff');
    expect(counts.evidence).toBe(0);
    expect(await store.evidence.listByLearner(FIXTURE_IDS.learner)).toHaveLength(1);
  });
});

describe('data store factory', () => {
  it('connects the memory adapter', async () => {
    const factory = inMemoryDataStoreFactory();
    expect(factory.adapter).toBe('memory');
    const connected = await factory.connect();
    expect(await connected.events.count()).toBe(0);
    await factory.close();
  });
});
