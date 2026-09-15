import { describe, expect, it } from 'vitest';

import { fixedClock, sequenceRandomHex, newId } from '@lpa/shared-kernel';
import { DomainEventSchema } from '@lpa/contracts';

import { InMemoryEventBus } from './bus.js';
import { createDomainEvent } from './envelope.js';

const deps = {
  clock: fixedClock('2026-09-15T10:00:00.000Z'),
  idGenerator: (prefix: Parameters<typeof newId>[0]) => newId(prefix, sequenceRandomHex()),
};

const learnerId = 'lrn_0123456789abcdef';

const event = () =>
  createDomainEvent(
    {
      event_type: 'EvidenceCaptured',
      aggregate_type: 'LearningEvidence',
      aggregate_id: 'evd_0123456789abcdef',
      payload: { skill: 'python.debugging' },
      producer: 'learner-state',
      learner_id: learnerId,
    },
    deps,
  );

describe('event envelope', () => {
  it('produces a schema-valid, deterministic envelope', () => {
    const parsed = DomainEventSchema.safeParse(event());
    expect(parsed.success).toBe(true);
    expect(event().occurred_at).toBe('2026-09-15T10:00:00.000Z');
  });
});

describe('in-memory event bus', () => {
  it('delivers only to matching subscribers', async () => {
    const bus = new InMemoryEventBus();
    const received: string[] = [];

    bus.subscribe({ subscriber: 'history', types: ['*'] }, (e) => {
      received.push(`history:${e.event_type}`);
    });
    bus.subscribe({ subscriber: 'retention', types: ['RetentionDecayDetected'] }, (e) => {
      received.push(`retention:${e.event_type}`);
    });

    await bus.publish(event());

    expect(received).toEqual(['history:EvidenceCaptured']);
    expect(bus.history()).toHaveLength(1);
    expect(bus.history({ learner_id: learnerId })).toHaveLength(1);
  });

  it('never redelivers the same event to the same subscriber (idempotency)', async () => {
    const bus = new InMemoryEventBus();
    let count = 0;
    bus.subscribe({ subscriber: 'history', types: ['*'] }, () => {
      count += 1;
    });

    const one = event();
    await bus.publish(one);
    await bus.publish(one);

    expect(count).toBe(1);
  });

  it('dead-letters a failing subscriber without losing the event', async () => {
    const bus = new InMemoryEventBus();
    bus.subscribe({ subscriber: 'broken', types: ['*'] }, () => {
      throw new Error('projection offline');
    });

    const deliveries = await bus.publish(event());

    expect(deliveries[0]?.status).toBe('dead_lettered');
    expect(bus.deadLetters()).toHaveLength(1);
    expect(bus.deadLetters()[0]?.last_error).toBe('projection offline');
    expect(bus.history()).toHaveLength(1);
  });

  it('supports unsubscribing', async () => {
    const bus = new InMemoryEventBus();
    let count = 0;
    const unsubscribe = bus.subscribe({ subscriber: 'temp', types: ['*'] }, () => {
      count += 1;
    });
    unsubscribe();
    await bus.publish(event());
    expect(count).toBe(0);
  });
});
