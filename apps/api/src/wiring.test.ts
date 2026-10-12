import { randomUUID } from 'node:crypto';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, describe, expect, it } from 'vitest';
import { isErr } from '@lpa/shared-kernel';

import { compose, createAccounts, createModels, loadApprovals } from './wiring.js';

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

describe('createAccounts adapter selection (Task 4.5)', () => {
  // The accounts adapter is chosen with the same honesty as the data adapter:
  // postgres without a URL is an error (not a silent fallback to memory), and
  // postgres without a recorded ADR-0006 artefact refuses to construct.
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
describe('createModels (ADR-0006 gate for prv_model-provider)', () => {
  const REAL = {
    model_provider: 'openai-compatible',
    model_base_url: 'http://localhost:20128/v1',
    model_api_key: 'sk-test',
    model_name: 'learning',
  } as const;

  const APPROVAL = {
    decision_id: 'prv_model-provider',
    approved_by: 'owner@example.test',
    approved_at: '2026-10-12T00:00:00.000Z',
    note: 'free-tier models behind a local router',
  };

  it('serves the stub with no approvals file at all', async () => {
    const models = await createModels({ model_provider: 'stub' });

    expect(models.ok && models.value.list()).toEqual(['stub']);
  });

  it('refuses a real provider with no approval artefact — it does not fall back to the stub', async () => {
    const models = await createModels({ ...REAL });

    expect(isErr(models)).toBe(true);
    if (isErr(models)) {
      expect(models.error.code).toBe('NOT_IMPLEMENTED');
      expect(models.error.message).toContain('ADR-0006');
    }
  });

  it('refuses a real provider when only an unrelated decision is approved', async () => {
    const file = await temporaryFile(JSON.stringify([{ ...APPROVAL, decision_id: 'prv_persistence-postgres' }]));

    expect(isErr(await createModels({ ...REAL, approvals_file: file }))).toBe(true);
  });

  it('registers the gateway once the artefact is recorded, and it reaches the configured endpoint', async () => {
    const file = await temporaryFile(JSON.stringify([APPROVAL]));
    const seen: string[] = [];
    const fetchImpl = (async (url: string | URL | Request) => {
      seen.push(String(url));
      return new Response(JSON.stringify({ choices: [{ message: { content: 'hello' } }] }));
    }) as typeof fetch;

    const models = await createModels({ ...REAL, approvals_file: file }, fetchImpl);

    expect(models.ok).toBe(true);
    if (!models.ok) return;
    const resolved = models.value.resolve('balanced');
    expect(resolved.ok && resolved.value.name).toBe('openai-compatible');
    if (!resolved.ok) return;
    const reply = await resolved.value.gateway.invoke({
      capability_class: 'balanced',
      prompt: 'hi',
      prompt_version: 'p1',
      response_format: 'text',
    });
    expect(reply.ok && reply.value.text).toBe('hello');
    expect(seen).toEqual(['http://localhost:20128/v1/chat/completions']);
  });

  it('fails composition when a real provider is configured without approval', async () => {
    const composed = await compose({
      LPA_MODEL_PROVIDER: 'openai-compatible',
      LPA_MODEL_API_KEY: 'sk-test',
      LPA_MODEL_BASE_URL: 'http://localhost:20128/v1',
      LPA_MODEL_NAME: 'learning',
      LPA_APPROVALS_FILE: join(tmpdir(), randomUUID(), 'approvals.json'),
    });

    expect(isErr(composed)).toBe(true);
    if (isErr(composed)) expect(composed.error.code).toBe('NOT_IMPLEMENTED');
  });

  it('composes with the stub registry by default', async () => {
    const composed = await compose({ LPA_LOG_LEVEL: 'error' });

    expect(composed.ok && composed.value.deps.models.list()).toEqual(['stub']);
  });
});
