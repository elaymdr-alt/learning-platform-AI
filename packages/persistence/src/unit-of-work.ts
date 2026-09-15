import type { DomainEvent } from '@lpa/contracts';
import type { EventBus } from '@lpa/events';
import { LpaException, lpaError, type Result } from '@lpa/shared-kernel';

import type { DataStore } from './repositories.js';

/**
 * Transaction boundary — master §13/§18, phase 07 §6, phase 12 §17.
 *
 * Contract:
 *  1. all repository writes inside `run` belong to one logical transaction
 *  2. domain events are *enqueued*, never published mid-transaction
 *  3. events are published only after the transaction commits (outbox pattern),
 *     so a partially completed workflow can never emit a phantom event
 *  4. a failed transaction discards the outbox and never publishes
 *
 * The in-memory adapter cannot roll back partial writes; it enforces the same
 * *ordering contract* so callers written against it remain correct on
 * PostgreSQL, where the writes become atomic.
 */

export interface TransactionContext {
  readonly store: DataStore;
  /** Enqueue a domain event for post-commit publication. */
  enqueue(event: DomainEvent): void;
  readonly enqueued: readonly DomainEvent[];
}

export interface UnitOfWorkDependencies {
  readonly store: DataStore;
  readonly bus?: EventBus;
}

export class UnitOfWork {
  private readonly store: DataStore;
  private readonly bus: EventBus | undefined;
  private queue: Promise<unknown> = Promise.resolve();

  public constructor(deps: UnitOfWorkDependencies) {
    this.store = deps.store;
    this.bus = deps.bus;
  }

  /**
   * Serialised: this adapter runs one transaction at a time so that interleaved
   * async work cannot observe a half-applied state. A PostgreSQL adapter would
   * instead rely on real transaction isolation and drop this queue.
   */
  public async run<T>(work: (tx: TransactionContext) => Promise<T>): Promise<T> {
    const previous = this.queue;
    let release: () => void = () => undefined;
    this.queue = new Promise<void>((resolve) => {
      release = resolve;
    });

    await previous;
    try {
      return await this.execute(work);
    } finally {
      release();
    }
  }

  private async execute<T>(work: (tx: TransactionContext) => Promise<T>): Promise<T> {
    const outbox: DomainEvent[] = [];
    const tx: TransactionContext = {
      store: this.store,
      enqueue: (event) => {
        outbox.push(event);
      },
      get enqueued() {
        return [...outbox];
      },
    };

    let result: T;
    try {
      result = await work(tx);
    } catch (cause) {
      // Transaction failed: the outbox is discarded and never published.
      throw cause;
    }

    for (const event of outbox) {
      await this.store.events.append([event]);
      if (this.bus !== undefined) await this.bus.publish(event);
    }

    return result;
  }
}

/**
 * Runs a unit of work and converts thrown exceptions into the Result channel,
 * so HTTP/agent boundaries can map failures without try/catch everywhere.
 */
export async function runAsResult<T>(
  unitOfWork: UnitOfWork,
  work: (tx: TransactionContext) => Promise<T>,
): Promise<Result<T>> {
  try {
    return { ok: true, value: await unitOfWork.run(work) };
  } catch (cause) {
    if (cause instanceof LpaException) return { ok: false, error: cause.error };
    return {
      ok: false,
      error: lpaError('PROVIDER_FAILURE', cause instanceof Error ? cause.message : String(cause), {
        retryable: true,
      }),
    };
  }
}
