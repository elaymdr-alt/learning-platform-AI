import { randomUUID } from 'node:crypto';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, describe, expect, it } from 'vitest';

import { loadApprovals } from './wiring.js';

/**
 * Composition-root tests for the approvals artefact loader (Task 4.3).
 *
 * The postgres gate's verdict is only trustworthy if this loader never lies:
 * a missing file means "no approvals yet", while a corrupt or unreadable file
 * must surface as an error instead of being swallowed into an empty register.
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