import { randomUUID } from 'node:crypto';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, describe, expect, it } from 'vitest';
import { isErr } from '@lpa/shared-kernel';

import { createAccounts, loadApprovals } from './wiring.js';

/**
 * Composition-root tests for the approvals artefact loader (Task 4.3).
 *
 * The worker shares this loader's semantics with the API: the two composition
 * roots must never disagree about whether an artefact is absent (empty
 * register) or unreadable (fail loudly), or their postgres gates would drift.
 */

const temporaryDirectories: string[] = [];

afterEach(async () => {
  await Promise.all(temporaryDirectories.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

async function temporaryFile(contents: string): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'lpa-approvals-'));
  temporaryDirectories.push(dir);
  const file = join(dir, 'approvals.json');
  await writeFile(file, contents, 'utf8');
  return file;
}

describe('loadApprovals', () => {
  it('treats an unset path as an empty register', async () => {
    await expect(loadApprovals(undefined)).resolves.toEqual([]);
  });

  it('treats a missing file (ENOENT) as an empty register', async () => {
    const missing = join(tmpdir(), randomUUID(), 'approvals.json');
    await expect(loadApprovals(missing)).resolves.toEqual([]);
  });

  it('returns the parsed register for a valid artefact', async () => {
    const approvals = [
      {
        decision_id: 'prv_persistence-postgres',
        approved_by: 'ops@example.test',
        approved_at: '2026-10-08T00:00:00.000Z',
        note: 'phase-10 onboarding',
      },
    ];
    const file = await temporaryFile(JSON.stringify(approvals));
    await expect(loadApprovals(file)).resolves.toEqual(approvals);
  });

  it('throws a clear error for corrupt JSON instead of swallowing it', async () => {
    const file = await temporaryFile('{ this is not json');
    await expect(loadApprovals(file)).rejects.toThrow(`could not load technology approvals from ${file}`);
  });
});

describe('createAccounts adapter selection (Task 4.5)', () => {
  // Mirrors the API's `createAccounts` tests: the worker's adapter selection
  // must follow the same rules (its doc comment commits to exactly that).
  it('composes the in-memory accounts store for the memory adapter', async () => {
    const created = await createAccounts({ persistence_adapter: 'memory' });
    expect(created.ok).toBe(true);
    if (created.ok) expect(created.value.users).toBeDefined();
  });

  it('refuses postgres without DATABASE_URL instead of falling back to memory', async () => {
    const created = await createAccounts({ persistence_adapter: 'postgres' });
    expect(isErr(created)).toBe(true);
    if (isErr(created)) {
      expect(created.error.code).toBe('VALIDATION_FAILED');
      expect(created.error.message).toBe('DATABASE_URL is required for the postgres adapter');
    }
  });

  it('refuses postgres without a recorded approval artefact (ADR-0006 gate)', async () => {
    const created = await createAccounts({
      persistence_adapter: 'postgres',
      database_url: 'postgres://lpa@localhost:5432/lpa',
    });
    expect(isErr(created)).toBe(true);
    if (isErr(created)) {
      expect(created.error.code).toBe('NOT_IMPLEMENTED');
      expect(created.error.message).toContain('ADR-0006');
    }
  });

  it('constructs the gated postgres accounts store when the artefact is recorded', async () => {
    const file = await temporaryFile(
      JSON.stringify([
        {
          decision_id: 'prv_persistence-postgres',
          approved_by: 'ops@example.test',
          approved_at: '2026-10-08T00:00:00.000Z',
          note: 'phase-10 onboarding',
        },
      ]),
    );
    const created = await createAccounts({
      persistence_adapter: 'postgres',
      database_url: 'postgres://lpa@localhost:5432/lpa',
      approvals_file: file,
    });
    expect(created.ok).toBe(true);
    if (created.ok) expect(created.value.users).toBeDefined();
  });
});