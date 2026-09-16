import { describe, expect, it } from 'vitest';

import type { SqlClient, SqlRow } from './postgres.js';
import { createPostgresAccountStore } from './postgres-accounts.js';

/** Minimal in-memory fake of the pg wire protocol, table-agnostic. */
function fakeClient(): SqlClient & { readonly tables: Map<string, SqlRow[]> } {
  const tables = new Map<string, SqlRow[]>();
  const rowsFor = (name: string): SqlRow[] => {
    const existing = tables.get(name);
    if (existing !== undefined) return existing;
    const created: SqlRow[] = [];
    tables.set(name, created);
    return created;
  };

  return {
    tables,
    async query<R extends SqlRow = SqlRow>(text: string, params: readonly unknown[] = []): Promise<readonly R[]> {
      const insertMatch = /INSERT INTO (\w+) \(([^)]+)\)/i.exec(text);
      if (insertMatch) {
        const [, table, columnList] = insertMatch;
        const columns = (columnList as string).split(',').map((c) => c.trim());
        const row: SqlRow = {};
        columns.forEach((column, index) => {
          row[column] = params[index] ?? null;
        });
        rowsFor(table as string).push(row);
        return [] as unknown as R[];
      }
      const selectByIdMatch = /SELECT \* FROM (\w+) WHERE (\w+) = \$1/i.exec(text);
      if (selectByIdMatch) {
        const [, table, column] = selectByIdMatch;
        const match = rowsFor(table as string).filter((row) => row[column as string] === params[0]);
        return match as unknown as R[];
      }
      throw new Error(`fakeClient cannot handle query: ${text}`);
    },
  };
}

describe('PostgresAccountStore (mapping contract, fake driver)', () => {
  it('creates and reads a user by id', async () => {
    const store = createPostgresAccountStore(fakeClient());
    await store.users.create({
      user_id: 'usr_test0001',
      email: 'ada@example.com',
      display_name: 'Ada',
      status: 'active',
      created_at: '2026-09-17T00:00:00.000Z',
    });

    const loaded = await store.users.getById('usr_test0001');
    expect(loaded?.email).toBe('ada@example.com');
    expect(loaded?.display_name).toBe('Ada');
  });

  it('sets and reads a credential', async () => {
    const store = createPostgresAccountStore(fakeClient());
    await store.credentials.set({
      user_id: 'usr_test0001',
      password_hash: 'hash',
      password_updated_at: '2026-09-17T00:00:00.000Z',
    });
    expect((await store.credentials.getByUserId('usr_test0001'))?.password_hash).toBe('hash');
  });

  it('creates and reads a learner profile with default timezone/preferences round-tripped as jsonb', async () => {
    const store = createPostgresAccountStore(fakeClient());
    await store.learnerProfiles.create({
      learner_id: 'lrn_test0001',
      user_id: 'usr_test0001',
      timezone: 'UTC',
      preferences: { theme: 'dark' },
      status: 'active',
      created_at: '2026-09-17T00:00:00.000Z',
    });
    const loaded = await store.learnerProfiles.getById('lrn_test0001');
    expect(loaded?.preferences).toEqual({ theme: 'dark' });
  });

  it('transaction runs work against a client wrapping BEGIN/COMMIT when the driver supports it', async () => {
    const client = fakeClient();
    const store = createPostgresAccountStore(client);
    const result = await store.transaction(async (tx) => {
      await tx.users.create({
        user_id: 'usr_test0002',
        email: 'grace@example.com',
        display_name: 'Grace',
        status: 'active',
        created_at: '2026-09-17T00:00:00.000Z',
      });
      return 'done';
    });
    expect(result).toBe('done');
    expect(await store.users.getById('usr_test0002')).toBeDefined();
  });
});
