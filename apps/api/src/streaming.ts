import { newId, type Clock, type IdPrefix } from '@lpa/shared-kernel';
import type { InteractionSession } from '@lpa/contracts';

/**
 * Interaction and streaming boundary — phase 12 §18.
 *
 * ```
 * User Session → Interaction / Stream → Workflow / Agent Runtime
 *              → Validated Result → Evidence / Durable State
 * ```
 *
 * Rules enforced here:
 *  - partial streamed output is never canonical learner state
 *  - a disconnect or reconnect never produces duplicate durable evidence
 *  - only a validated result is marked `persisted`; cancellation marks `discarded`
 *  - session state and learner state stay separate objects
 */

export interface SessionRegistryDependencies {
  readonly clock: Clock;
  readonly idGenerator?: (prefix: IdPrefix) => string;
}

export interface StreamFrame {
  readonly event: 'session' | 'stage' | 'partial' | 'result' | 'error' | 'done';
  readonly data: Readonly<Record<string, unknown>>;
}

export class SessionRegistry {
  private readonly sessions = new Map<string, InteractionSession>();
  private readonly claims = new Map<string, string>();
  private readonly clock: Clock;
  private readonly generate: (prefix: IdPrefix) => string;

  public constructor(deps: SessionRegistryDependencies) {
    this.clock = deps.clock;
    this.generate = deps.idGenerator ?? newId;
  }

  public open(input: {
    readonly learner_id: string;
    readonly trace_id: string;
    readonly request_id: string;
    readonly workflow_ref?: string | null;
    readonly activity_ref?: string | null;
  }): InteractionSession {
    const now = this.clock.now().toISOString();
    const session: InteractionSession = {
      session_id: this.generate('ses'),
      learner_id: input.learner_id,
      trace_id: input.trace_id,
      workflow_ref: input.workflow_ref ?? null,
      activity_ref: input.activity_ref ?? null,
      request_id: input.request_id,
      streaming_state: 'streaming',
      partial_output: false,
      finalization_status: 'pending',
      started_at: now,
      last_heartbeat_at: now,
      reconnect_count: 0,
    };
    this.sessions.set(session.session_id, session);
    return session;
  }

  public get(sessionId: string): InteractionSession | undefined {
    return this.sessions.get(sessionId);
  }

  public heartbeat(sessionId: string): void {
    const session = this.sessions.get(sessionId);
    if (session === undefined) return;
    this.sessions.set(sessionId, { ...session, last_heartbeat_at: this.clock.now().toISOString() });
  }

  public markPartial(sessionId: string): void {
    const session = this.sessions.get(sessionId);
    if (session === undefined) return;
    this.sessions.set(sessionId, { ...session, partial_output: true });
  }

  public reconnect(sessionId: string): InteractionSession | undefined {
    const session = this.sessions.get(sessionId);
    if (session === undefined) return undefined;
    const reconnected: InteractionSession = {
      ...session,
      streaming_state: 'streaming',
      reconnect_count: session.reconnect_count + 1,
      last_heartbeat_at: this.clock.now().toISOString(),
    };
    this.sessions.set(sessionId, reconnected);
    return reconnected;
  }

  public cancel(sessionId: string, reason: string): InteractionSession | undefined {
    const session = this.sessions.get(sessionId);
    if (session === undefined) return undefined;
    const cancelled: InteractionSession = {
      ...session,
      streaming_state: 'cancelled',
      // Partial output never becomes durable evidence.
      finalization_status: 'discarded',
      cancelled_at: this.clock.now().toISOString(),
      request_id: `${session.request_id}:${reason}`,
    };
    this.sessions.set(sessionId, cancelled);
    return cancelled;
  }

  /**
   * Finalises a session exactly once.
   *
   * The idempotency claim is keyed by `(learner, request)` so a reconnecting
   * client replaying the same request cannot persist a second result.
   */
  public finalize(sessionId: string, outcome: 'persisted' | 'validated' | 'discarded'): InteractionSession {
    const session = this.sessions.get(sessionId);
    if (session === undefined) throw new Error(`unknown session ${sessionId}`);
    if (session.finalization_status !== 'pending') return session;

    const claimKey = `${session.learner_id}:${session.request_id}`;
    const owner = this.claims.get(claimKey);
    if (owner !== undefined && owner !== sessionId) {
      const duplicate: InteractionSession = { ...session, finalization_status: 'discarded', streaming_state: 'completed' };
      this.sessions.set(sessionId, duplicate);
      return duplicate;
    }
    this.claims.set(claimKey, sessionId);

    const finalized: InteractionSession = { ...session, finalization_status: outcome, streaming_state: 'completed' };
    this.sessions.set(sessionId, finalized);
    return finalized;
  }

  public size(): number {
    return this.sessions.size;
  }
}

/** Serialises a frame as a Server-Sent Event. */
export function toSseFrame(frame: StreamFrame): string {
  return `event: ${frame.event}\ndata: ${JSON.stringify(frame.data)}\n\n`;
}
