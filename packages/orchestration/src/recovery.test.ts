import { describe, expect, it } from 'vitest';

import { InMemoryDataStore } from '@lpa/persistence';
import { fixedClock, lpaError, ok, type Result } from '@lpa/shared-kernel';
import type { WorkflowInstance } from '@lpa/contracts';
import { FIXTURE_IDS, makeWorkflowInstance } from '@lpa/test-support';

import { DEFAULT_DEAD_LETTER_AFTER_MS, DEFAULT_STALE_AFTER_MS, WorkflowRecoveryService } from './recovery.js';

/**
 * Recovery sweeper — phase 12 §17.
 *
 * After a deployment the sweeper must classify every incomplete workflow
 * exactly once: leave an in-flight one alone, resume a stale one when it can, and
 * expire one that can no longer be trusted to complete.
 */

const NOW = '2026-09-15T10:00:00.000Z';

function minutesBefore(minutes: number): string {
  return new Date(Date.parse(NOW) - minutes * 60_000).toISOString();
}

function harness(instances: readonly WorkflowInstance[], resume?: (id: string) => Promise<Result<WorkflowInstance>>) {
  const store = new InMemoryDataStore();
  const service = new WorkflowRecoveryService({
    store,
    clock: fixedClock(NOW),
    ...(resume === undefined ? {} : { resume }),
  });
  return { store, service, seed: async () => {
    for (const instance of instances) await store.workflows.save(instance);
  } };
}

describe('workflow recovery sweeper (phase 12 §17)', () => {
  it('leaves a workflow touched inside the grace window alone', async () => {
    const { service, seed } = harness([
      makeWorkflowInstance({ updated_at: minutesBefore(1), completion_status: 'running' }),
    ]);
    await seed();

    const report = await service.sweep();
    expect(report.scanned).toBe(1);
    expect(report.skipped_active).toBe(1);
    expect(report.resumed).toBe(0);
    expect(report.dead_lettered).toBe(0);
    expect(report.stale).toBe(0);
  });

  it('resumes a stale workflow when a resume capability is available', async () => {
    const resumed: string[] = [];
    const { service, store, seed } = harness(
      [makeWorkflowInstance({ updated_at: minutesBefore(10), completion_status: 'running' })],
      async (workflowId) => {
        resumed.push(workflowId);
        const instance = await store.workflows.get(workflowId);
        if (instance === undefined) throw new Error('missing');
        const completed: WorkflowInstance = { ...instance, completion_status: 'completed' };
        await store.workflows.save(completed);
        return ok(completed);
      },
    );
    await seed();

    const report = await service.sweep();
    expect(report.stale).toBe(1);
    expect(report.resumed).toBe(1);
    expect(resumed).toEqual([FIXTURE_IDS.workflow]);
    expect(await store.workflows.listIncomplete()).toHaveLength(0);

    // Idempotent: nothing incomplete remains, so a second sweep is a no-op.
    const second = await service.sweep();
    expect(second.scanned).toBe(0);
    expect(second.resumed).toBe(0);
  });

  it('reports a stale workflow without touching it when no resume capability exists', async () => {
    const { service, store, seed } = harness([
      makeWorkflowInstance({ updated_at: minutesBefore(10), completion_status: 'running' }),
    ]);
    await seed();

    const report = await service.sweep();
    expect(report.reported_only).toBe(1);
    expect(report.resumed).toBe(0);
    expect(report.dead_lettered).toBe(0);
    const stored = await store.workflows.get(FIXTURE_IDS.workflow);
    expect(stored?.completion_status).toBe('running');
  });

  it('dead-letters a workflow that has been incomplete past the recovery window', async () => {
    const { service, store, seed } = harness([
      makeWorkflowInstance({
        updated_at: minutesBefore(DEFAULT_DEAD_LETTER_AFTER_MS / 60_000 + 60),
        completion_status: 'running',
      }),
    ]);
    await seed();

    const report = await service.sweep();
    expect(report.dead_lettered).toBe(1);
    const stored = await store.workflows.get(FIXTURE_IDS.workflow);
    expect(stored?.completion_status).toBe('dead_lettered');
    expect(stored?.dead_letter_reason).toContain('recovery window exceeded');
    expect(stored?.dead_letter_reason).toContain('last step');
    expect(await store.workflows.listIncomplete()).toHaveLength(0);
  });

  it('counts a resume that dead-letters itself and reports a non-recoverable failure', async () => {
    const { service, seed } = harness(
      [
        makeWorkflowInstance({ workflow_id: 'wfl_deadletter0001', updated_at: minutesBefore(10), completion_status: 'running' }),
        makeWorkflowInstance({ workflow_id: 'wfl_conflict000001', updated_at: minutesBefore(10), completion_status: 'running' }),
      ],
      async (workflowId) =>
        workflowId === 'wfl_deadletter0001'
          ? { ok: false, error: lpaError('DEAD_LETTERED', 'no handler registered') }
          : { ok: false, error: lpaError('CONFLICT', 'workflow already completed') },
    );
    await seed();

    const report = await service.sweep();
    expect(report.dead_lettered).toBe(1);
    expect(report.failures).toHaveLength(1);
    expect(report.failures[0]).toContain('wfl_conflict000001: CONFLICT');
  });

  it('treats a workflow with no update timestamp as created when it was created', async () => {
    const { service, seed } = harness([
      makeWorkflowInstance({ created_at: NOW, updated_at: undefined, completion_status: 'pending' }),
    ]);
    await seed();

    const report = await service.sweep();
    expect(report.scanned).toBe(1);
    expect(report.skipped_active).toBe(1);
    expect(report.stale).toBe(0);
    expect(DEFAULT_STALE_AFTER_MS).toBeGreaterThan(0);
  });
});
