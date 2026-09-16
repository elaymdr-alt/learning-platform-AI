// Manual verification only: `npx tsx packages/persistence/src/pg-client.smoke.ts`
// Requires the local Docker Postgres running (see Task 4). Not run by `npm test` —
// CI has no live database, matching the documented deferred-driver-binding posture.
import { createPgSqlClient } from './pg-client.js';

async function main(): Promise<void> {
  const client = createPgSqlClient('postgres://lpa:lpa@localhost:5532/lpa');

  const rows = await client.query<{ count: unknown }>('SELECT count(*)::int AS count FROM app_user');
  console.log('app_user row count:', rows[0]?.['count']);

  if (client.transaction === undefined) throw new Error('transaction() must be defined');
  const txResult = await client.transaction(async (tx) => {
    const inside = await tx.query<{ one: unknown }>('SELECT 1 AS one');
    return inside[0]?.['one'];
  });
  console.log('transaction result:', txResult);

  console.log('OK');
}

void main();
