import type { DomainEvent, DomainEventType, EventDelivery } from '@lpa/contracts';

/**
 * Event bus — master §14.
 *
 * Delivery is at-least-once with an explicit dead-letter channel. Subscriber
 * failures must never roll back the state change that already happened, so
 * `publish` resolves even when subscribers fail and records the failure instead
 * (master §18: dead-letter handling, idempotency).
 */

export type EventHandler = (event: DomainEvent) => void | Promise<void>;

export interface EventSubscription {
  readonly subscriber: string;
  /** `'*'` subscribes to every event type. */
  readonly types: readonly DomainEventType[] | readonly ['*'];
}

export interface EventHistoryFilter {
  readonly learner_id?: string;
  readonly workflow_id?: string;
  readonly event_type?: DomainEventType;
}

export interface EventBus {
  publish(event: DomainEvent): Promise<readonly EventDelivery[]>;
  subscribe(subscription: EventSubscription, handler: EventHandler): () => void;
  history(filter?: EventHistoryFilter): readonly DomainEvent[];
  deadLetters(): readonly EventDelivery[];
}

export const ALL_EVENT_TYPES = '*' as const;

interface Registration {
  readonly subscription: EventSubscription;
  readonly handler: EventHandler;
}

export class InMemoryEventBus implements EventBus {
  private readonly registrations: Registration[] = [];
  private readonly events: DomainEvent[] = [];
  private readonly deliveries: EventDelivery[] = [];
  private readonly deadLetterQueue: EventDelivery[] = [];
  private readonly processedKeys = new Set<string>();

  public subscribe(subscription: EventSubscription, handler: EventHandler): () => void {
    const registration: Registration = { subscription, handler };
    this.registrations.push(registration);
    return () => {
      const index = this.registrations.indexOf(registration);
      if (index >= 0) this.registrations.splice(index, 1);
    };
  }

  public async publish(event: DomainEvent): Promise<readonly EventDelivery[]> {
    this.events.push(event);
    const results: EventDelivery[] = [];

    for (const registration of this.registrations) {
      if (!this.matches(registration.subscription, event)) continue;

      // Idempotency: an event is delivered at most once per (event, subscriber).
      const key = `${event.event_id}:${registration.subscription.subscriber}`;
      if (this.processedKeys.has(key)) continue;
      this.processedKeys.add(key);

      const delivery: EventDelivery = {
        event_id: event.event_id,
        subscriber: registration.subscription.subscriber,
        status: 'pending',
        attempts: 1,
      };

      try {
        await registration.handler(event);
        delivery.status = 'delivered';
      } catch (cause) {
        delivery.status = 'dead_lettered';
        delivery.last_error = cause instanceof Error ? cause.message : String(cause);
        this.deadLetterQueue.push(delivery);
      }

      this.deliveries.push(delivery);
      results.push(delivery);
    }

    return results;
  }

  public history(filter?: EventHistoryFilter): readonly DomainEvent[] {
    if (filter === undefined) return this.events;
    return this.events.filter((event) => {
      if (filter.learner_id !== undefined && event.learner_id !== filter.learner_id) return false;
      if (filter.workflow_id !== undefined && event.workflow_id !== filter.workflow_id) return false;
      if (filter.event_type !== undefined && event.event_type !== filter.event_type) return false;
      return true;
    });
  }

  public deadLetters(): readonly EventDelivery[] {
    return this.deadLetterQueue;
  }

  /** Test/inspection helper: number of deliveries attempted. */
  public deliveryCount(): number {
    return this.deliveries.length;
  }

  private matches(subscription: EventSubscription, event: DomainEvent): boolean {
    const types = subscription.types as readonly string[];
    return types.includes(ALL_EVENT_TYPES) || types.includes(event.event_type);
  }
}
