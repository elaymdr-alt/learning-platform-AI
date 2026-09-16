import { Pool, type PoolClient } from 'pg';

import type { SqlClient, SqlRow } from './postgres.js';

/**
 * Real `SqlClient` over the `pg` driver — closes the "driver binding" half of
 * `prv_persistence-postgres` (ADR-0006), approved 2026-09-17. The adapter
 * itself (`postgres.ts`) has been implemented and tested against a fake
 * driver since before this; this file is what makes it talk to an actual
 * PostgreSQL server.
 */
export function createPgSqlClient(connectionString: string): SqlClient {
  const pool = new Pool({ connectionString });

  return {
    async query<R extends SqlRow = SqlRow>(text: string, params: readonly unknown[] = []): Promise<readonly R[]> {
      const result = await pool.query(text, params as unknown[]);
      return result.rows as R[];
    },
    async transaction<T>(work: (tx: SqlClient) => Promise<T>): Promise<T> {
      const client: PoolClient = await pool.connect();
      try {
        await client.query('BEGIN');
        const txClient: SqlClient = {
          query: async <R extends SqlRow = SqlRow>(text: string, params: readonly unknown[] = []) => {
            const result = await client.query(text, params as unknown[]);
            return result.rows as R[];
          },
        };
        const result = await work(txClient);
        await client.query('COMMIT');
        return result;
      } catch (cause) {
        await client.query('ROLLBACK');
        throw cause;
      } finally {
        client.release();
      }
    },
  };
}
