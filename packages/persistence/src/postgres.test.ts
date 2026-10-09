import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import type { CostRecord, EducationalSource, LifecycleActionRecord } from '@lpa/contracts';
import { isErr } from '@lpa/shared-kernel';
import {
  FIXTURE_IDS,
  FIXTURE_INSTANT,
  makeActivity,
  makeDecision,
  makeEvidence,
  makeLearnerState,
  makePath,
  makePlan,
  makeQuestion,
  makeQuestionVersion,
  makeWorkflowInstance,
} from '@lpa/test-support';

import {
  POSTGRES_DECISION_ID,
  PostgresDataStore,
  createPostgresDataStore,
  postgresDataStoreFactory,
  type SqlClient,
  type SqlRow,
} from './postgres.js';
import { createPostgresAccountStore } from './postgres-accounts.js';

/**
 * PostgreSQL adapter — phase 07 §16, ADR-0006.
 *
 * Two things must hold before this adapter can be trusted:
 *
 *  1. it cannot be constructed without a recorded approval artefact, and
 *  2. every row mapping is faithful — `decode(encode(x)) === x`, including the
 *     type coercions a real `pg` client introduces (NUMERIC as a string,
 *     TIMESTAMPTZ as a Date).
 *
 * A fake `SqlClient` supplies (2) without a database, which is what makes the
 * mapping testable in CI with no spend and no network — exactly the trade-off
 * ADR-0006 requires.
 */

const TIMESTAMP_SUFFIXES = ['_at', '_for'];

const NUMERIC_COLUMNS = new Set([
  'snapshot_version',
  'state_snapshot_version',
  'version',
  'priority',
  'confidence',
  'difficulty',
  'discrimination',
  'mastery_achieved',
  'observation_count',
  'duration_seconds',
  'event_version',
  'retries_total',
  'attempts',
  'sequence',
  'units',
  'cost_usd',
]);

/** Primary keys, so the fake can enforce uniqueness like the real schema does. */
const PRIMARY_KEYS: Readonly<Record<string, readonly string[]>> = {
  learner_state_snapshot: ['learner_id', 'snapshot_version'],
  learning_evidence: ['evidence_id'],
  learning_decision: ['decision_id'],
  learning_activity: ['activity_id'],
  learning_path: ['path_id'],
  learning_path_item: ['path_id', 'unit_id'],
  learning_plan: ['plan_id'],
  domain_event: ['event_id'],
  workflow_instance: ['workflow_id'],
  workflow_step: ['workflow_id', 'step_name'],
  workflow_checkpoint: ['workflow_id', 'sequence'],
  question: ['question_id'],
  question_version: ['version_id'],
  educational_source: ['source_id'],
  cost_record: ['record_id'],
  data_lifecycle_action: ['action_id'],
};

/** Applies the coercions a `pg` driver performs when reading a row back. */
function pgCoerce(column: string, value: unknown): unknown {
  if (value === null || value === undefined) return null;
  if (TIMESTAMP_SUFFIXES.some((suffix) => column.endsWith(suffix))) return new Date(value as string);
  if (NUMERIC_COLUMNS.has(column)) return String(value);
  return value;
}

class FakePg implements SqlClient {
  private readonly tables = new Map<string, SqlRow[]>();
  public readonly statements: string[] = [];
  /** Every write the adapter attempted, so DDL drift can be detected statically. */
  public readonly inserts: { readonly table: string; readonly columns: readonly string[] }[] = [];

  public rows(table: string): SqlRow[] {
    const existing = this.tables.get(table);
    if (existing !== undefined) return existing;
    const created: SqlRow[] = [];
    this.tables.set(table, created);
    return created;
  }

  public async query<R extends SqlRow = SqlRow>(
    sql: string,
    params: readonly unknown[] = [],
  ): Promise<readonly R[]> {
    this.statements.push(sql.trim().split('\n')[0] ?? sql);

    // Aggregates are what `countRows()` reads; the fake computes them the way the
    // server would rather than handing back rows without a `count` column.
    const aggregate = /SELECT count\(\*\)(?:::\w+)? AS count FROM ([a-z_]+)/i.exec(sql);
    if (aggregate !== null) {
      const rows = [{ count: this.rows(aggregate[1] as string).length }];
      return rows as unknown as R[];
    }

    const insert = /INSERT INTO ([a-z_]+)\s*\(([^)]+)\)\s*VALUES/i.exec(sql);
    if (insert !== null) {
      const table = insert[1] as string;
      const columns = (insert[2] as string).split(',').map((column) => column.trim());
      this.inserts.push({ table, columns });
      const row: SqlRow = {};
      columns.forEach((column, index) => {
        row[column] = pgCoerce(column, params[index]);
      });

      // Child tables (path items, workflow steps and checkpoints) declare no
      // single-column key, so they are only ever appended.
      const key = PRIMARY_KEYS[table];
      const existing =
        key === undefined
          ? undefined
          : this.rows(table).find((candidate) => key.every((column) => candidate[column] === row[column]));

      if (existing !== undefined) {
        if (sql.includes('DO NOTHING')) return [];
        if (sql.includes('DO UPDATE')) {
          Object.assign(existing, row);
          return sql.includes('RETURNING') ? ([row] as R[]) : [];
        }
        throw new Error(`duplicate key value violates unique constraint on ${table}`);
      }
      this.rows(table).push(row);
      return sql.includes('RETURNING') ? ([row] as R[]) : [];
    }

    const select = /SELECT (?:DISTINCT )?.+? FROM ([a-z_]+)(?: WHERE ([a-z_]+) = \$1)?/i.exec(sql);
    if (select !== null) {
      const table = select[1] as string;
      const column = select[2];
      const rows = this.rows(table).filter(
        (row) => column === undefined || row[column] === params[0],
      );
      return [...rows] as unknown as R[];
    }

    const remove = /DELETE FROM ([a-z_]+)\s*WHERE ([a-z_]+) = \$1/i.exec(sql);
    if (remove !== null) {
      const table = remove[1] as string;
      const column = remove[2] as string;
      const remaining = this.rows(table).filter((row) => row[column] !== params[0]);
      const removed = this.rows(table).filter((row) => row[column] === params[0]);
      this.tables.set(table, remaining);
      return [...removed] as unknown as R[];
    }

    return [];
  }
}

const APPROVAL = {
  decision_id: POSTGRES_DECISION_ID,
  approved_by: 'platform owner',
  approved_at: FIXTURE_INSTANT,
  note: 'self-hosted PostgreSQL 16 on existing infrastructure; zero licence cost',
};

function approvedStore(): { store: PostgresDataStore; pg: FakePg } {
  const pg = new FakePg();
  const created = createPostgresDataStore({ client: pg, approvals: [APPROVAL] });
  if (isErr(created)) throw new Error(`unexpected gate failure: ${created.error.message}`);
  return { store: created.value as PostgresDataStore, pg };
}

const SOURCE: EducationalSource = {
  source_id: FIXTURE_IDS.source,
  title: 'Python debugging reference',
  domain_slug: 'python',
  authority: 'curated_course',
  uri: 'https://example.invalid/python-debugging',
  version_label: 'v1',
  language: 'en',
  ingested_at: FIXTURE_INSTANT,
  status: 'indexed',
  schema_version: '1.0.0',
  created_at: FIXTURE_INSTANT,
  provenance: { produced_by: 'knowledge', producer_version: '0.1.0', method: 'deterministic' },
};

const COST: CostRecord = {
  record_id: 'cst_001',
  dimension: 'learner',
  dimension_value: FIXTURE_IDS.learner,
  provider: 'stub',
  service: 'model',
  units: 120,
  unit_name: 'output_tokens',
  cost_usd: null,
  cost_known: false,
  occurred_at: FIXTURE_INSTANT,
  trace_id: null,
  workflow_id: null,
  agent_id: null,
};

const LIFECYCLE: LifecycleActionRecord = {
  action_id: 'lca_0123456789abcdef',
  learner_id: FIXTURE_IDS.learner,
  action: 'archive',
  trigger: 'inactivity',
  dry_run: false,
  policy_version: 'lifecycle-policy@1.0.0',
  counts: { state_snapshots: 1 },
  executed_at: FIXTURE_INSTANT,
  provenance: { produced_by: 'lifecycle', producer_version: '0.1.0', method: 'deterministic' },
};

describe('ADR-0006 approval gate', () => {
  it('refuses to construct without a recorded approval artefact', () => {
    const refused = createPostgresDataStore({ client: new FakePg() });
    expect(isErr(refused)).toBe(true);
    if (isErr(refused)) {
      expect(refused.error.code).toBe('NOT_IMPLEMENTED');
      expect(refused.error.message).toContain('ADR-0006');
      expect(refused.error.details?.['decision_status']).toBe('approved');
    }

    // The factory is the path a composition root takes, and it refuses too.
    expect(isErr(postgresDataStoreFactory({ client: new FakePg(), approvals: [] }))).toBe(true);
  });

  it('rejects an approval that records no approver, timestamp or rationale', () => {
    const blank = createPostgresDataStore({
      client: new FakePg(),
      approvals: [{ ...APPROVAL, note: '   ' }],
    });
    expect(isErr(blank)).toBe(true);
    if (isErr(blank)) expect(blank.error.code).toBe('VALIDATION_FAILED');

    const unknown = createPostgresDataStore({
      client: new FakePg(),
      approvals: [{ ...APPROVAL, decision_id: 'prv_not-a-decision' }],
    });
    expect(isErr(unknown)).toBe(true);
    if (isErr(unknown)) expect(unknown.error.code).toBe('NOT_FOUND');
  });

  it('constructs once the artefact is recorded, and exposes the postgres adapter', () => {
    const { store } = approvedStore();
    expect(store).toBeInstanceOf(PostgresDataStore);

    const factory = postgresDataStoreFactory({ client: new FakePg(), approvals: [APPROVAL] });
    expect(factory.ok).toBe(true);
    if (factory.ok) expect(factory.value.adapter).toBe('postgres');
  });
});

describe('row mappings are faithful (phase 07 §16)', () => {
  it('round-trips a learner state snapshot through SQL types', async () => {
    const { store } = approvedStore();
    const state = makeLearnerState({ snapshot_version: 3 });
    await store.learnerStates.saveSnapshot(state);

    const loaded = await store.learnerStates.getCurrent(FIXTURE_IDS.learner);
    expect(loaded).toEqual(state);
    expect(await store.learnerStates.getSnapshot(FIXTURE_IDS.learner, 3)).toEqual(state);
    expect(await store.learnerStates.listVersions(FIXTURE_IDS.learner)).toEqual([state]);
    expect(await store.learnerStates.listLearnerIds()).toEqual([FIXTURE_IDS.learner]);
  });

  it('round-trips evidence, decisions, activities, plans and paths', async () => {
    const { store } = approvedStore();

    const evidence = makeEvidence();
    await store.evidence.append(evidence);
    expect(await store.evidence.get(evidence.evidence_id)).toEqual(evidence);
    expect(await store.evidence.listByLearner(FIXTURE_IDS.learner)).toEqual([evidence]);

    const decision = makeDecision();
    await store.decisions.save(decision);
    const loadedDecision = await store.decisions.get(decision.decision_id);
    expect(loadedDecision).toEqual(decision);
    // NUMERIC arrives as a string from `pg`; the adapter must still return numbers.
    expect(typeof loadedDecision?.priority).toBe('number');
    expect(typeof loadedDecision?.learner_state_ref.snapshot_version).toBe('number');

    const activity = makeActivity({ status: 'in_progress', started_at: FIXTURE_INSTANT });
    await store.activities.save(activity);
    expect(await store.activities.get(activity.activity_id)).toEqual(activity);

    const plan = makePlan();
    await store.plans.save(plan);
    expect(await store.plans.get(plan.plan_id)).toEqual(plan);
    expect(await store.plans.getActive(FIXTURE_IDS.learner)).toEqual(plan);

    const path = makePath();
    await store.paths.save(path);
    // Path items live in a child table and must be rehydrated, not dropped.
    expect(await store.paths.get(path.path_id)).toEqual(path);
    expect(await store.paths.getActive(FIXTURE_IDS.learner)).toEqual(path);
  });

  it('round-trips workflows with their steps and checkpoints', async () => {
    const { store } = approvedStore();
    const workflow = makeWorkflowInstance({
      completion_status: 'running',
      steps: [
        {
          step_name: 'load_state',
          sequence: 0,
          status: 'completed',
          attempts: 1,
          idempotency_key: `${FIXTURE_IDS.trace}:load_state`,
          started_at: FIXTURE_INSTANT,
          finished_at: FIXTURE_INSTANT,
        },
      ],
      checkpoints: [
        {
          checkpoint_id: `${FIXTURE_IDS.workflow}:0`,
          step_name: 'load_state',
          sequence: 0,
          state_fingerprint: 'fp',
          created_at: FIXTURE_INSTANT,
          resumable: true,
        },
      ],
    });

    await store.workflows.save(workflow);
    expect(await store.workflows.get(workflow.workflow_id)).toEqual(workflow);
    expect(await store.workflows.listIncomplete()).toEqual([workflow]);
  });

  it('round-trips questions, sources, cost records and lifecycle actions', async () => {
    const { store } = approvedStore();

    const question = makeQuestion();
    const version = makeQuestionVersion();
    await store.questions.saveQuestion(question);
    await store.questions.saveVersion(version);
    expect(await store.questions.getQuestion(question.question_id)).toEqual(question);
    expect(await store.questions.getVersion(version.version_id)).toEqual(version);
    expect(await store.questions.listByObjective(question.objective_id)).toEqual([question]);

    await store.sources.saveSource(SOURCE);
    expect(await store.sources.getSource(SOURCE.source_id)).toEqual(SOURCE);
    expect(await store.sources.listByDomain('python')).toEqual([SOURCE]);

    await store.costs.append(COST);
    expect(await store.costs.listByDimension('learner')).toEqual([COST]);

    await store.lifecycle.append(LIFECYCLE);
    expect(await store.lifecycle.listByLearner(FIXTURE_IDS.learner)).toEqual([LIFECYCLE]);
    expect(await store.lifecycle.count()).toBe(1);
  });
});

/**
 * Every column the migrations declare, per table.
 *
 * Reads the DDL rather than a fixture, so the check below fails when a mapping
 * and the schema drift apart in either direction.
 */
function migrationColumns(): Map<string, Set<string>> {
  const files = [
    '0001_core_learning_graph.sql',
    '0002_evidence_loop_and_workflow.sql',
    '0003_assessment_knowledge_agent_governance.sql',
    '0004_lifecycle_and_adapter_columns.sql',
    '0005_accounts.sql',
  ];
  const tables = new Map<string, Set<string>>();
  for (const file of files) {
    const sql = readFileSync(new URL(`../migrations/${file}`, import.meta.url), 'utf8');
    for (const match of sql.matchAll(/CREATE TABLE IF NOT EXISTS ([a-z_]+) \(([\s\S]*?)\n\);/g)) {
      const columns = new Set<string>();
      for (const line of (match[2] as string).split('\n')) {
        const column = /^\s{2}([a-z_][a-z0-9_]*)\s+[A-Z]/.exec(line);
        if (column !== null) columns.add(column[1] as string);
      }
      tables.set(match[1] as string, columns);
    }
    for (const match of sql.matchAll(/ALTER TABLE ([a-z_]+)\s+ADD COLUMN(?: IF NOT EXISTS)? ([a-z_]+)/g)) {
      tables.get(match[1] as string)?.add(match[2] as string);
    }
  }
  return tables;
}

describe('DDL and adapter mappings agree (phase 07 §16)', () => {
  it('only ever writes columns the migrations declare', async () => {
    const { store, pg } = approvedStore();

    // Exercise every mapped write path, so no table is silently unchecked.
    await store.learnerStates.saveSnapshot(makeLearnerState());
    await store.evidence.append(makeEvidence());
    await store.decisions.save(makeDecision());
    await store.activities.save(makeActivity());
    await store.plans.save(makePlan());
    await store.paths.save(makePath());
    await store.workflows.save(makeWorkflowInstance({ completion_status: 'running' }));
    await store.questions.saveQuestion(makeQuestion());
    await store.questions.saveVersion(makeQuestionVersion());
    await store.sources.saveSource(SOURCE);
    await store.costs.append(COST);
    await store.lifecycle.append(LIFECYCLE);

    const accountsCreated = await createPostgresAccountStore({ client: pg, approvals: [APPROVAL] });
    if (isErr(accountsCreated)) throw new Error(`unexpected gate failure: ${accountsCreated.error.message}`);
    const accounts = accountsCreated.value;
    const testUser = {
      user_id: 'usr_ddltest00000001',
      email: 'ddltest@example.com',
      display_name: 'DDL Test',
      status: 'active' as const,
      created_at: FIXTURE_INSTANT,
    };
    await accounts.users.create(testUser);
    await accounts.credentials.set({
      user_id: testUser.user_id,
      password_hash: 'scrypt$0000$0000',
      password_updated_at: FIXTURE_INSTANT,
    });
    await accounts.sessions.create({
      session_id: 'ath_ddltest00000001',
      user_id: testUser.user_id,
      issued_at: FIXTURE_INSTANT,
      expires_at: FIXTURE_INSTANT,
      revoked_at: null,
    });
    await accounts.learnerProfiles.create({
      learner_id: 'lrn_ddltest00000001',
      user_id: testUser.user_id,
      timezone: 'UTC',
      preferences: {},
      status: 'active',
      created_at: FIXTURE_INSTANT,
    });

    const schema = migrationColumns();
    expect(schema.size).toBeGreaterThan(20);
    expect(pg.inserts.length).toBeGreaterThan(10);

    const unknownTables = new Set<string>();
    const unknownColumns: string[] = [];
    for (const write of pg.inserts) {
      const declared = schema.get(write.table);
      if (declared === undefined) {
        unknownTables.add(write.table);
        continue;
      }
      for (const column of write.columns) {
        if (!declared.has(column)) unknownColumns.push(`${write.table}.${column}`);
      }
    }

    // A column the adapter writes but the schema lacks is a mapping that would
    // fail only against a real database — the expensive place to find out.
    expect([...unknownTables]).toEqual([]);
    expect(unknownColumns).toEqual([]);
  });
});

describe('invariants expressed in SQL (phase 07 §18)', () => {
  it('refuses to overwrite a learner state snapshot', async () => {
    const { store } = approvedStore();
    const state = makeLearnerState({ snapshot_version: 2 });
    await store.learnerStates.saveSnapshot(state);
    await expect(store.learnerStates.saveSnapshot(state)).rejects.toThrow(/immutable/);
  });

  it('keeps evidence and events append-only', async () => {
    const { store } = approvedStore();
    const evidence = makeEvidence();
    await store.evidence.append(evidence);
    await expect(store.evidence.append(evidence)).rejects.toThrow(/append-only/);

    const event = {
      event_id: 'evt_0123456789abcdef',
      event_type: 'EvidenceCaptured' as const,
      event_version: 1,
      occurred_at: FIXTURE_INSTANT,
      recorded_at: FIXTURE_INSTANT,
      aggregate_type: 'LearningEvidence',
      aggregate_id: evidence.evidence_id,
      learner_id: FIXTURE_IDS.learner,
      workflow_id: null,
      trace_id: null,
      correlation_id: null,
      payload: {},
      producer: 'learner-state',
      schema_version: '1.0.0',
    };
    await store.events.append([event]);
    await expect(store.events.append([event])).rejects.toThrow(/append-only/);
    expect(await store.events.count()).toBe(1);
    expect(await store.events.read({ learner_id: FIXTURE_IDS.learner })).toEqual([event]);
  });

  it('refuses an edited question version rather than silently revising history', async () => {
    const { store } = approvedStore();
    const version = makeQuestionVersion();
    await store.questions.saveVersion(version);
    await expect(store.questions.saveVersion(version)).rejects.toThrow(/immutable/);
  });

  it('fails closed for the telemetry repositories that have no mapping yet', async () => {
    const { store } = approvedStore();
    await expect(store.evaluations.saveResult()).rejects.toThrow(/NOT_IMPLEMENTED|no row mapping/);
    await expect(store.agentExecutions.get()).rejects.toThrow(/no row mapping/);
  });
});

describe('learner erasure (phase 07 §17)', () => {
  it('removes every learner-scoped row and reports what it removed', async () => {
    const { store } = approvedStore();

    await store.learnerStates.saveSnapshot(makeLearnerState({ snapshot_version: 1 }));
    await store.evidence.append(makeEvidence());
    await store.decisions.save(makeDecision());
    await store.activities.save(makeActivity());
    await store.plans.save(makePlan());
    await store.paths.save(makePath());
    await store.workflows.save(makeWorkflowInstance({ completion_status: 'running' }));

    const counts = await store.purgeLearner(FIXTURE_IDS.learner);

    expect(counts).toEqual({
      evidence: 1,
      events: 0,
      decisions: 1,
      activities: 1,
      paths: 1,
      plans: 1,
      agent_executions: 0,
      workflows: 1,
      state_snapshots: 1,
    });
    expect(await store.learnerStates.getCurrent(FIXTURE_IDS.learner)).toBeUndefined();
    expect(await store.evidence.listByLearner(FIXTURE_IDS.learner)).toEqual([]);
    expect(await store.workflows.listIncomplete()).toEqual([]);
  });
});
