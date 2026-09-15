import type { WorkflowInstance } from '@lpa/contracts';
import type { DataStore } from '@lpa/persistence';
import type { Clock, Result } from '@lpa/shared-kernel';

/**
 * Workflow recovery sweeper — phase 12 §17 (recovery and rescheduling).
 *
 * A durable workflow must survive a deployment, a crash or a lost worker. On
 * restart something has to look at every *incomplete* workflow and decide, per
 * instance, between three honest outcomes:
 *
 *  - **still in flight** — touched inside the grace window, so leave it alone;
 *  - **resume** — stale but within the recovery window and a resume capability
 *    is available: run it from its last checkpoint (idempotent by design, so a
 *    step already completed is never re-run);
 *  - **dead-letter** — incomplete for longer than the recovery window: fail
 *    closed and record the reason, rather than letting a zombie workflow sit in
 *    the incomplete index forever and distort capacity policy.
 *
 * The sweep is idempotent: recovered instances leave the incomplete index, so a
 * second sweep finds nothing to do. Without an injected `resume`, the sweep
 * runs in **report-only** mode — it still expires zombies and reports what would
 * have been resumed, which is the honest default when no step handlers are
 * registered in the process (resuming without handlers would dead-letter a
 * recoverable workflow, which is worse than reporting it).
 */

export interface WorkflowRecoveryReport {
  readonly scanned: number;
  /** Incomplete workflows older than the grace window. */
  readonly stale: number;
  readonly resumed: number;
  readonly dead_lettered: number;
  /** Inside the grace window: assumed to be actively running elsewhere. */
  readonly skipped_active: number;
  /** Stale and resumable, but no resume capability was available. */
  readonly reported_only: number;
  readonly failures: readonly string[];
  readonly ran_at: string;
}

export interface WorkflowRecoveryDependencies {
  readonly store: DataStore;
  readonly clock: Clock;
  /** Resumes a workflow from its last checkpoint. Absent means report-only. */
  readonly resume?: (workflowId: string) => Promise<Result<WorkflowInstance>>;
  /** A workflow touched more recently than this is assumed to be in flight. */
  readonly stale_after_ms?: number;
  /** A workflow incomplete for longer than this is dead-lettered. */
  readonly dead_letter_after_ms?: number;
}

/** Five minutes: long enough that an active worker is never interrupted. */
export const DEFAULT_STALE_AFTER_MS = 5 * 60_000;
/** Twenty-four hours: past this, a workflow cannot be trusted to complete. */
export const DEFAULT_DEAD_LETTER_AFTER_MS = 24 * 60 * 60_000;

export class WorkflowRecoveryService {
  private readonly deps: WorkflowRecoveryDependencies;

  public constructor(deps: WorkflowRecoveryDependencies) {
    this.deps = deps;
  }

  public async sweep(): Promise<WorkflowRecoveryReport> {
    const now = this.deps.clock.now();
    const staleAfter = this.deps.stale_after_ms ?? DEFAULT_STALE_AFTER_MS;
    const deadLetterAfter = this.deps.dead_letter_after_ms ?? DEFAULT_DEAD_LETTER_AFTER_MS;

    const incomplete = await this.deps.store.workflows.listIncomplete();
    let stale = 0;
    let resumed = 0;
    let deadLettered = 0;
    let skippedActive = 0;
    let reportedOnly = 0;
    const failures: string[] = [];

    for (const instance of incomplete) {
      const age = now.getTime() - lastTouchedAt(instance);
      if (age < staleAfter) {
        skippedActive += 1;
        continue;
      }
      stale += 1;

      if (age >= deadLetterAfter) {
        await this.expire(instance, age);
        deadLettered += 1;
        continue;
      }

      if (this.deps.resume === undefined) {
        reportedOnly += 1;
        continue;
      }

      const recovered = await this.deps.resume(instance.workflow_id);
      if (recovered.ok) {
        resumed += 1;
        continue;
      }
      // A resume that fails has already recorded its own outcome (dead-lettered
      // with a reason, or a retryable failure); the sweep only reports it.
      if (recovered.error.code === 'DEAD_LETTERED') {
        deadLettered += 1;
      } else {
        failures.push(`${instance.workflow_id}: ${recovered.error.code}`);
      }
    }

    return {
      scanned: incomplete.length,
      stale,
      resumed,
      dead_lettered: deadLettered,
      skipped_active: skippedActive,
      reported_only: reportedOnly,
      failures,
      ran_at: now.toISOString(),
    };
  }

  /** Fail closed: record why the workflow could not be recovered. */
  private async expire(instance: WorkflowInstance, ageMs: number): Promise<void> {
    const now = this.deps.clock.now();
    await this.deps.store.workflows.save({
      ...instance,
      completion_status: 'dead_lettered',
      dead_letter_reason:
        `recovery window exceeded: incomplete for ${Math.round(ageMs / 60_000)} minutes ` +
        `(last step: ${instance.current_step})`,
      updated_at: now.toISOString(),
    });
  }
}

/** When the workflow last made progress: its update, else its creation. */
function lastTouchedAt(instance: WorkflowInstance): number {
  const updated = instance.updated_at === undefined ? undefined : Date.parse(instance.updated_at);
  const created = Date.parse(instance.created_at);
  if (updated === undefined || Number.isNaN(updated)) return Number.isNaN(created) ? 0 : created;
  return updated;
}
