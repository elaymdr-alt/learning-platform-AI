import type { DomainEvent, DomainEventType } from '@lpa/contracts';
import { newId, type Clock, type IdPrefix } from '@lpa/shared-kernel';

/**
 * Event envelope factory — master §14.
 *
 * Deterministic construction only: the factory stamps identifiers and
 * timestamps, so events are reproducible under an injected clock.
 */

export const EVENT_SCHEMA_VERSION = '1.0.0';

export interface CreateEventInput {
  readonly event_type: DomainEventType;
  readonly aggregate_type: string;
  readonly aggregate_id: string;
  readonly payload: Readonly<Record<string, unknown>>;
  readonly producer: string;
  readonly learner_id?: string | null;
  readonly workflow_id?: string | null;
  readonly trace_id?: string | null;
  readonly correlation_id?: string | null;
  readonly policy_version?: string;
  readonly occurred_at?: Date;
}

export interface EventDependencies {
  readonly clock: Clock;
  readonly idGenerator?: (prefix: IdPrefix) => string;
}

export function createDomainEvent(input: CreateEventInput, deps: EventDependencies): DomainEvent {
  const generate = deps.idGenerator ?? newId;
  const now = deps.clock.now();
  const occurredAt = input.occurred_at ?? now;

  return {
    event_id: generate('evt'),
    event_type: input.event_type,
    event_version: 1,
    occurred_at: occurredAt.toISOString(),
    recorded_at: now.toISOString(),
    aggregate_type: input.aggregate_type,
    aggregate_id: input.aggregate_id,
    learner_id: input.learner_id ?? null,
    workflow_id: input.workflow_id ?? null,
    trace_id: input.trace_id ?? null,
    correlation_id: input.correlation_id ?? null,
    payload: input.payload,
    ...(input.policy_version === undefined ? {} : { policy_version: input.policy_version }),
    producer: input.producer,
    schema_version: EVENT_SCHEMA_VERSION,
  };
}
