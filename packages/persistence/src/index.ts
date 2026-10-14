/**
 * @lpa/persistence — canonical data plane (phase 07).
 *
 * Adapters: `memory` (the default everywhere) and `postgres` (implemented
 * against the DDL in `migrations/`, adoption gated by ADR-0006 — constructing it
 * requires a recorded approval artefact and otherwise fails closed).
 */

export * from './repositories.js';
export * from './accounts-repositories.js';
export * from './in-memory.js';
export * from './in-memory-accounts.js';
export * from './postgres.js';
export * from './postgres-accounts.js';
export * from './pg-client.js';
export * from './unit-of-work.js';
export * from './snapshot.js';
