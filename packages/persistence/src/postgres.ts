import type {
  AgentExecution,
  CostRecord,
  DomainEvent,
  DomainSlug,
  EducationalSource,
  EvaluationResult,
  LearningActivity,
  LearningDecision,
  LearningEvidence,
  LearningPath,
  LearningPlan,
  LearnerState,
  LifecycleActionRecord,
  Question,
  QuestionVersion,
  WorkflowCheckpoint,
  WorkflowInstance,
  WorkflowStepRecord,
} from '@lpa/contracts';
import {
  assertTechnologyApproved,
  validateApprovalRegister,
  type ApprovalRegister,
} from '@lpa/platform';
import {
  LpaException,
  fingerprint,
  isErr,
  notImplemented,
  ok,
  type JsonValue,
  type Result,
} from '@lpa/shared-kernel';

import type {
  ActivityRepository,
  AgentExecutionRepository,
  CostStore,
  DataStore,
  DataStoreFactory,
  DecisionRepository,
  ErasureCounts,
  EvaluationRepository,
  EvidenceQuery,
  EvidenceRepository,
  EventStore,
  EventStoreFilter,
  LearnerStateRepository,
  LifecycleRepository,
  PathRepository,
  PlanRepository,
  QuestionBankRepository,
  SourceRepository,
  WorkflowRepository,
} from './repositories.js';

/**
 * PostgreSQL adapter — phase 07 §16, phase 10 §19.
 *
 * Adoption is gated by ADR-0006: constructing this adapter requires a recorded
 * approval artefact and otherwise fails closed with `NOT_IMPLEMENTED`. That is
 * what lets the code exist, be reviewed and be tested while the platform still
 * cannot spend money by accident.
 *
 * Design decisions worth naming:
 *
 *  - **The driver is a port** (`SqlClient`). The adapter owns SQL and mappings,
 *    never connection management, so a `pg` client or pool is bound by the
 *    composition root. The `pg` driver itself remains a deferred dependency.
 *  - **Mappings are explicit** (`TableSpec`): one descriptor per table names the
 *    real migration columns, so a schema change fails loudly instead of silently
 *    dropping a field. `fromRow(toRow(x)) === x` is asserted for every
 *    descriptor in the tests.
 *  - **Invariants are expressed in SQL as well as in code**: snapshots are
 *    insert-only, evidence and events are append-only (a duplicate append is a
 *    unique violation and is reported as such), and a learner erasure is the one
 *    operation allowed to delete them.
 *  - **Composite writes are only atomic when the client says so**: `withTx` uses
 *    `SqlClient.transaction` when it is provided and otherwise runs the
 *    statements in sequence.
 *
 * Not mapped yet: `evaluation_result` and `agent_execution` rows. Both are
 * derived telemetry, and both fail closed with an explicit error rather than
 * returning empty results, so a missing mapping can never look like "no data".
 */

export type SqlRow = Record<string, unknown>;

/** The database port. Bind a `pg` client or pool here. */
export interface SqlClient {
  query<R extends SqlRow = SqlRow>(text: string, params?: readonly unknown[]): Promise<readonly R[]>;
  /** Optional: gives composite writes real transaction isolation. */
  transaction?<T>(work: (tx: SqlClient) => Promise<T>): Promise<T>;
}

export interface PostgresAdapterOptions {
  readonly client: SqlClient;
  /** Recorded ADR-0006 approval artefacts. Empty means the adapter refuses. */
  readonly approvals?: ApprovalRegister;
}

export const POSTGRES_DECISION_ID = 'prv_persistence-postgres';

// -------------------------------------------------------------------- helpers

export const text = (value: unknown): string => (value instanceof Date ? value.toISOString() : String(value));

export const textOpt = (value: unknown): string | undefined =>
  value === null || value === undefined ? undefined : text(value);

export const timestamp = (value: unknown): string => (value instanceof Date ? value.toISOString() : String(value));

export const timestampOpt = (value: unknown): string | undefined =>
  value === null || value === undefined ? undefined : timestamp(value);

export const numeric = (value: unknown): number => (typeof value === 'number' ? value : Number(value));

const numericNullable = (value: unknown): number | null =>
  value === null || value === undefined ? null : numeric(value);

export const flag = (value: unknown): boolean => value === true || value === 1 || value === 't' || value === 'true';

const stringList = (value: unknown): string[] =>
  Array.isArray(value) ? value.map((item) => String(item)) : [];

export const json = <T>(value: unknown): T => value as T;

export const isUniqueViolation = (cause: unknown): boolean =>
  cause instanceof Error && /duplicate key|unique/i.test(cause.message);

/** Adds an optional field only when the column holds a value. */
export function present(key: string, value: unknown): SqlRow {
  return value === null || value === undefined ? {} : { [key]: value };
}

interface TableSpec<T> {
  readonly table: string;
  readonly idColumn: string;
  readonly columns: readonly string[];
  readonly encode: (entity: T) => SqlRow;
  readonly decode: (row: SqlRow) => T;
  /** `error` = append-only insert, `update` = upsert, `nothing` = idempotent insert. */
  readonly conflict: 'error' | 'update' | 'nothing';
  /** Composite conflict target; defaults to `idColumn`. */
  readonly conflictTarget?: readonly string[];
}

/** Shared SQL behaviour for one table: parameter binding, upsert, read, count. */
export class SqlTable<T> {
  protected readonly client: SqlClient;
  private readonly spec: TableSpec<T>;

  public constructor(client: SqlClient, spec: TableSpec<T>) {
    this.client = client;
    this.spec = spec;
  }

  public get tableName(): string {
    return this.spec.table;
  }

  public decode(row: SqlRow): T {
    return this.spec.decode(row);
  }

  protected parameters(entity: T): unknown[] {
    const row = this.spec.encode(entity);
    return this.spec.columns.map((column) => row[column] ?? null);
  }

  protected insertSql(): string {
    const { table, columns, idColumn, conflict } = this.spec;
    const placeholders = columns.map((_, index) => `$${index + 1}`).join(', ');
    const base = `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${placeholders})`;
    const target = (this.spec.conflictTarget ?? [idColumn]).join(', ');
    if (conflict === 'error') return base;
    if (conflict === 'nothing') return `${base} ON CONFLICT (${target}) DO NOTHING`;
    const updates = columns
      .filter((column) => !(this.spec.conflictTarget ?? [idColumn]).includes(column))
      .map((column) => `${column} = EXCLUDED.${column}`)
      .join(', ');
    return `${base} ON CONFLICT (${target}) DO UPDATE SET ${updates}`;
  }

  public async save(entity: T): Promise<T> {
    await this.client.query(this.insertSql(), this.parameters(entity));
    return entity;
  }

  /** Insert with `RETURNING`, so a refused insert is observable. */
  public async saveReturning(entity: T, returning: string): Promise<readonly SqlRow[]> {
    return this.client.query(`${this.insertSql()} RETURNING ${returning}`, this.parameters(entity));
  }

  public async load(id: string): Promise<T | undefined> {
    const rows = await this.client.query(
      `SELECT * FROM ${this.spec.table} WHERE ${this.spec.idColumn} = $1`,
      [id],
    );
    const row = rows[0];
    return row === undefined ? undefined : this.spec.decode(row);
  }

  /** Alias so a subclass satisfies a repository's `get(id)` by inheritance. */
  public get(id: string): Promise<T | undefined> {
    return this.load(id);
  }

  protected async select(sql: string, params: readonly unknown[] = []): Promise<readonly T[]> {
    const rows = await this.client.query(sql, params);
    return rows.map((row) => this.spec.decode(row));
  }

  /** Public read for repositories that compose several tables. */
  public async find(sql: string, params: readonly unknown[] = []): Promise<readonly T[]> {
    return this.select(sql, params);
  }

  public async countRows(): Promise<number> {
    const rows = await this.client.query<{ count: unknown }>(
      `SELECT count(*)::int AS count FROM ${this.spec.table}`,
    );
    const row = rows[0];
    return row === undefined ? 0 : numeric(row['count']);
  }

  /** Physically removes every row for one column value; returns how many. */
  public async deleteWhere(column: string, value: unknown): Promise<number> {
    const rows = await this.client.query(
      `DELETE FROM ${this.spec.table} WHERE ${column} = $1 RETURNING ${column}`,
      [value],
    );
    return rows.length;
  }

  protected withTx<R>(work: (client: SqlClient) => Promise<R>): Promise<R> {
    const client = this.client;
    return client.transaction === undefined ? work(client) : client.transaction(work);
  }
}

// ----------------------------------------------- learner state (snapshots)

const LEARNER_STATE_TABLE = 'learner_state_snapshot';

class PostgresLearnerStateRepository implements LearnerStateRepository {
  public constructor(private readonly client: SqlClient) {}

  public async getCurrent(learnerId: string): Promise<LearnerState | undefined> {
    const rows = await this.client.query(
      `SELECT state FROM ${LEARNER_STATE_TABLE} WHERE learner_id = $1 ORDER BY snapshot_version DESC LIMIT 1`,
      [learnerId],
    );
    const row = rows[0];
    return row === undefined ? undefined : json<LearnerState>(row['state']);
  }

  public async getSnapshot(learnerId: string, version: number): Promise<LearnerState | undefined> {
    const rows = await this.client.query(
      `SELECT state FROM ${LEARNER_STATE_TABLE} WHERE learner_id = $1 AND snapshot_version = $2`,
      [learnerId, version],
    );
    const row = rows[0];
    return row === undefined ? undefined : json<LearnerState>(row['state']);
  }

  public async listVersions(learnerId: string): Promise<readonly LearnerState[]> {
    const rows = await this.client.query(
      `SELECT state FROM ${LEARNER_STATE_TABLE} WHERE learner_id = $1 ORDER BY snapshot_version ASC`,
      [learnerId],
    );
    return rows.map((row) => json<LearnerState>(row['state']));
  }

  public async listLearnerIds(): Promise<readonly string[]> {
    const rows = await this.client.query(
      `SELECT DISTINCT learner_id FROM ${LEARNER_STATE_TABLE} ORDER BY learner_id`,
    );
    return rows.map((row) => text(row['learner_id']));
  }

  /**
   * Snapshots are immutable: a conflicting version is refused rather than
   * overwritten — the SQL expression of "history is never destroyed"
   * (phase 07 §18.2, ADR-0005).
   */
  public async saveSnapshot(state: LearnerState): Promise<LearnerState> {
    const rows = await this.client.query(
      `INSERT INTO ${LEARNER_STATE_TABLE}
         (learner_id, snapshot_version, schema_version, state_fingerprint, state,
          state_updated_at, created_at, provenance, audit_ref)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       ON CONFLICT (learner_id, snapshot_version) DO NOTHING
       RETURNING learner_id`,
      [
        state.learner_id,
        state.snapshot_version,
        state.schema_version,
        fingerprint(JSON.parse(JSON.stringify(state)) as JsonValue),
        state,
        state.state_updated_at,
        state.created_at,
        state.provenance,
        state.audit_ref ?? null,
      ],
    );
    if (rows.length === 0) {
      throw new Error(`learner state snapshot is immutable: ${state.learner_id}@${state.snapshot_version}`);
    }
    return state;
  }

  public async deleteByLearner(learnerId: string): Promise<number> {
    const rows = await this.client.query(
      `DELETE FROM ${LEARNER_STATE_TABLE} WHERE learner_id = $1 RETURNING learner_id`,
      [learnerId],
    );
    return rows.length;
  }
}

// ------------------------------------------------------------------ evidence

const EVIDENCE_COLUMNS = [
  'evidence_id',
  'learner_id',
  'domain_slug',
  'skill_id',
  'concept_id',
  'evidence_type',
  'observations',
  'observation_count',
  'observed_at',
  'source_ref',
  'activity_ref',
  'workflow_ref',
  'agent_execution_ref',
  'trace_id',
  'status',
  'schema_version',
  'created_at',
  'updated_at',
  'provenance',
  'audit_ref',
] as const;

class PostgresEvidenceRepository extends SqlTable<LearningEvidence> implements EvidenceRepository {
  public constructor(client: SqlClient) {
    super(client, {
      table: 'learning_evidence',
      idColumn: 'evidence_id',
      columns: EVIDENCE_COLUMNS,
      encode: (evidence) => ({
        evidence_id: evidence.evidence_id,
        learner_id: evidence.learner_id,
        domain_slug: evidence.target.domain_slug,
        skill_id: evidence.target.skill_id ?? null,
        concept_id: evidence.target.concept_id ?? null,
        evidence_type: evidence.evidence_type,
        observations: evidence.observations,
        observation_count: evidence.observations.length,
        observed_at: evidence.observed_at,
        source_ref: evidence.source_ref,
        activity_ref: evidence.activity_ref ?? null,
        workflow_ref: evidence.workflow_ref ?? null,
        agent_execution_ref: evidence.agent_execution_ref ?? null,
        trace_id: evidence.trace_id ?? null,
        status: evidence.status,
        schema_version: evidence.schema_version,
        created_at: evidence.created_at,
        updated_at: evidence.updated_at ?? null,
        provenance: evidence.provenance,
        audit_ref: evidence.audit_ref ?? null,
      }),
      decode: (row) => ({
        evidence_id: text(row['evidence_id']),
        learner_id: text(row['learner_id']),
        evidence_type: text(row['evidence_type']) as LearningEvidence['evidence_type'],
        target: {
          domain_slug: text(row['domain_slug']) as DomainSlug,
          ...present('skill_id', textOpt(row['skill_id'])),
          ...present('concept_id', textOpt(row['concept_id'])),
        },
        observations: json<LearningEvidence['observations']>(row['observations']),
        observed_at: timestamp(row['observed_at']),
        source_ref: text(row['source_ref']),
        ...present('activity_ref', textOpt(row['activity_ref'])),
        ...present('workflow_ref', textOpt(row['workflow_ref'])),
        ...present('agent_execution_ref', textOpt(row['agent_execution_ref'])),
        ...present('trace_id', textOpt(row['trace_id'])),
        status: text(row['status']) as LearningEvidence['status'],
        schema_version: text(row['schema_version']),
        created_at: timestamp(row['created_at']),
        ...present('updated_at', timestampOpt(row['updated_at'])),
        provenance: json<LearningEvidence['provenance']>(row['provenance']),
        ...present('audit_ref', row['audit_ref']),
      }),
      conflict: 'error',
    });
  }

  public async append(evidence: LearningEvidence): Promise<LearningEvidence> {
    try {
      return await this.save(evidence);
    } catch (cause) {
      if (isUniqueViolation(cause)) {
        throw new Error(`evidence is append-only: ${evidence.evidence_id} already exists`);
      }
      throw cause;
    }
  }

  public override async get(evidenceId: string): Promise<LearningEvidence | undefined> {
    return this.load(evidenceId);
  }

  public async listByLearner(
    learnerId: string,
    query?: EvidenceQuery,
  ): Promise<readonly LearningEvidence[]> {
    const conditions = ['learner_id = $1'];
    const params: unknown[] = [learnerId];
    if (query?.since !== undefined) {
      params.push(query.since);
      conditions.push(`observed_at >= $${params.length}`);
    }
    if (query?.until !== undefined) {
      params.push(query.until);
      conditions.push(`observed_at <= $${params.length}`);
    }
    const limit = query?.limit === undefined ? '' : ` LIMIT ${query.limit}`;
    return this.select(
      `SELECT * FROM learning_evidence WHERE ${conditions.join(' AND ')} ORDER BY observed_at ASC${limit}`,
      params,
    );
  }

  public async listBySkill(skillId: string): Promise<readonly LearningEvidence[]> {
    return this.select(
      `SELECT * FROM learning_evidence
        WHERE EXISTS (
          SELECT 1 FROM jsonb_array_elements(observations) AS observation
           WHERE observation ->> 'target_skill_id' = $1
        )
        ORDER BY observed_at ASC`,
      [skillId],
    );
  }

  public async count(): Promise<number> {
    return this.countRows();
  }
}

// ------------------------------------------------------------------ decisions

const DECISION_COLUMNS = [
  'decision_id',
  'learner_id',
  'target_domain',
  'target_skill_id',
  'action_type',
  'priority',
  'confidence',
  'rationale',
  'evidence_refs',
  'constraints',
  'expected_outcome',
  'state_snapshot_version',
  'state_fingerprint',
  'policy_version',
  'engine_version',
  'trace_id',
  'workflow_ref',
  'outcome_ref',
  'status',
  'schema_version',
  'created_at',
  'updated_at',
  'provenance',
  'audit_ref',
] as const;

class PostgresDecisionRepository extends SqlTable<LearningDecision> implements DecisionRepository {
  public constructor(client: SqlClient) {
    super(client, {
      table: 'learning_decision',
      idColumn: 'decision_id',
      columns: DECISION_COLUMNS,
      encode: (decision) => ({
        decision_id: decision.decision_id,
        learner_id: decision.learner_id,
        target_domain: decision.target_domain,
        target_skill_id: decision.target_skill_id,
        action_type: decision.action_type,
        priority: decision.priority,
        confidence: decision.confidence,
        rationale: decision.rationale,
        evidence_refs: [...decision.evidence_refs],
        constraints: decision.constraints,
        expected_outcome: decision.expected_outcome,
        state_snapshot_version: decision.learner_state_ref.snapshot_version,
        state_fingerprint: decision.learner_state_ref.fingerprint,
        policy_version: decision.policy_version,
        engine_version: decision.engine_version,
        trace_id: decision.trace_id ?? null,
        workflow_ref: decision.workflow_ref ?? null,
        outcome_ref: decision.outcome_ref,
        status: decision.status,
        schema_version: decision.schema_version,
        created_at: decision.created_at,
        updated_at: decision.updated_at ?? null,
        provenance: decision.provenance,
        audit_ref: decision.audit_ref ?? null,
      }),
      decode: (row) => ({
        decision_id: text(row['decision_id']),
        learner_id: text(row['learner_id']),
        target_domain: text(row['target_domain']) as LearningDecision['target_domain'],
        target_skill_id: textOpt(row['target_skill_id']) ?? null,
        action_type: text(row['action_type']) as LearningDecision['action_type'],
        priority: numeric(row['priority']),
        confidence: numeric(row['confidence']),
        rationale: json<LearningDecision['rationale']>(row['rationale']),
        evidence_refs: stringList(row['evidence_refs']),
        constraints: json<LearningDecision['constraints']>(row['constraints']),
        expected_outcome: json<LearningDecision['expected_outcome']>(row['expected_outcome']),
        learner_state_ref: {
          learner_id: text(row['learner_id']),
          snapshot_version: numeric(row['state_snapshot_version']),
          fingerprint: text(row['state_fingerprint']),
        },
        policy_version: text(row['policy_version']),
        engine_version: text(row['engine_version']),
        ...present('trace_id', textOpt(row['trace_id'])),
        ...present('workflow_ref', textOpt(row['workflow_ref'])),
        outcome_ref:
          row['outcome_ref'] === null || row['outcome_ref'] === undefined
            ? null
            : json<NonNullable<LearningDecision['outcome_ref']>>(row['outcome_ref']),
        status: text(row['status']) as LearningDecision['status'],
        schema_version: text(row['schema_version']),
        created_at: timestamp(row['created_at']),
        ...present('updated_at', timestampOpt(row['updated_at'])),
        provenance: json<LearningDecision['provenance']>(row['provenance']),
        ...present('audit_ref', row['audit_ref']),
      }),
      conflict: 'update',
    });
  }

  public async listByLearner(
    learnerId: string,
    status?: LearningDecision['status'],
  ): Promise<readonly LearningDecision[]> {
    const sql =
      status === undefined
        ? 'SELECT * FROM learning_decision WHERE learner_id = $1 ORDER BY created_at DESC'
        : 'SELECT * FROM learning_decision WHERE learner_id = $1 AND status = $2 ORDER BY created_at DESC';
    return this.select(sql, status === undefined ? [learnerId] : [learnerId, status]);
  }

  public async listPendingOutcome(learnerId: string): Promise<readonly LearningDecision[]> {
    return this.select(
      `SELECT * FROM learning_decision
        WHERE learner_id = $1 AND outcome_ref IS NULL AND status IN ('accepted', 'proposed')`,
      [learnerId],
    );
  }
}

// ------------------------------------------------------- activities & plans

const ACTIVITY_COLUMNS = [
  'activity_id',
  'learner_id',
  'domain_slug',
  'unit_id',
  'plan_id',
  'decision_ref',
  'activity_type',
  'teacher_agent_id',
  'objective',
  'stage',
  'difficulty',
  'content_ref',
  'started_at',
  'completed_at',
  'duration_seconds',
  'evidence_refs',
  'status',
  'schema_version',
  'created_at',
  'updated_at',
  'provenance',
  'audit_ref',
] as const;

class PostgresActivityRepository extends SqlTable<LearningActivity> implements ActivityRepository {
  public constructor(client: SqlClient) {
    super(client, {
      table: 'learning_activity',
      idColumn: 'activity_id',
      columns: ACTIVITY_COLUMNS,
      encode: (activity) => ({
        activity_id: activity.activity_id,
        learner_id: activity.learner_id,
        domain_slug: activity.domain_slug,
        unit_id: activity.unit_id,
        plan_id: activity.plan_id,
        decision_ref: activity.decision_ref,
        activity_type: activity.activity_type,
        teacher_agent_id: activity.teacher_agent_id,
        objective: activity.objective,
        stage: activity.stage,
        difficulty: activity.difficulty,
        content_ref: activity.content_ref,
        started_at: activity.started_at ?? null,
        completed_at: activity.completed_at ?? null,
        duration_seconds: activity.duration_seconds,
        evidence_refs: [...activity.evidence_refs],
        status: activity.status,
        schema_version: activity.schema_version,
        created_at: activity.created_at,
        updated_at: activity.updated_at ?? null,
        provenance: activity.provenance,
        audit_ref: activity.audit_ref ?? null,
      }),
      decode: (row) => ({
        activity_id: text(row['activity_id']),
        learner_id: text(row['learner_id']),
        domain_slug: text(row['domain_slug']) as DomainSlug,
        unit_id: textOpt(row['unit_id']) ?? null,
        plan_id: textOpt(row['plan_id']) ?? null,
        decision_ref: textOpt(row['decision_ref']) ?? null,
        activity_type: text(row['activity_type']) as LearningActivity['activity_type'],
        teacher_agent_id: text(row['teacher_agent_id']),
        objective: text(row['objective']),
        stage: text(row['stage']) as LearningActivity['stage'],
        difficulty: numeric(row['difficulty']),
        content_ref: textOpt(row['content_ref']) ?? null,
        ...present('started_at', timestampOpt(row['started_at'])),
        ...present('completed_at', timestampOpt(row['completed_at'])),
        duration_seconds: numericNullable(row['duration_seconds']),
        evidence_refs: stringList(row['evidence_refs']),
        status: text(row['status']) as LearningActivity['status'],
        schema_version: text(row['schema_version']),
        created_at: timestamp(row['created_at']),
        ...present('updated_at', timestampOpt(row['updated_at'])),
        provenance: json<LearningActivity['provenance']>(row['provenance']),
        ...present('audit_ref', row['audit_ref']),
      }),
      conflict: 'update',
    });
  }

  public async listOpenByLearner(learnerId: string): Promise<readonly LearningActivity[]> {
    return this.select(
      `SELECT * FROM learning_activity
        WHERE learner_id = $1 AND status NOT IN ('completed', 'abandoned')`,
      [learnerId],
    );
  }

  public async listByLearner(learnerId: string): Promise<readonly LearningActivity[]> {
    return this.select(
      `SELECT * FROM learning_activity WHERE learner_id = $1 ORDER BY started_at ASC NULLS FIRST`,
      [learnerId],
    );
  }
}

const PLAN_COLUMNS = [
  'plan_id',
  'learner_id',
  'path_id',
  'decision_ref',
  'pacing',
  'focus_skill_ids',
  'preserved_evidence_refs',
  'replan_trigger',
  'status',
  'schema_version',
  'created_at',
  'updated_at',
  'provenance',
  'audit_ref',
] as const;

class PostgresPlanRepository extends SqlTable<LearningPlan> implements PlanRepository {
  public constructor(client: SqlClient) {
    super(client, {
      table: 'learning_plan',
      idColumn: 'plan_id',
      columns: PLAN_COLUMNS,
      encode: (plan) => ({
        plan_id: plan.plan_id,
        learner_id: plan.learner_id,
        path_id: plan.path_id,
        decision_ref: plan.decision_ref,
        pacing: plan.pacing,
        focus_skill_ids: [...plan.focus_skill_ids],
        preserved_evidence_refs: [...plan.preserved_evidence_refs],
        replan_trigger: plan.replan_trigger,
        status: plan.status,
        schema_version: plan.schema_version,
        created_at: plan.created_at,
        updated_at: plan.updated_at ?? null,
        provenance: plan.provenance,
        audit_ref: plan.audit_ref ?? null,
      }),
      decode: (row) => ({
        plan_id: text(row['plan_id']),
        learner_id: text(row['learner_id']),
        path_id: text(row['path_id']),
        decision_ref: text(row['decision_ref']),
        pacing: json<LearningPlan['pacing']>(row['pacing']),
        focus_skill_ids: stringList(row['focus_skill_ids']),
        preserved_evidence_refs: stringList(row['preserved_evidence_refs']),
        replan_trigger: textOpt(row['replan_trigger']) ?? null,
        status: text(row['status']) as LearningPlan['status'],
        schema_version: text(row['schema_version']),
        created_at: timestamp(row['created_at']),
        ...present('updated_at', timestampOpt(row['updated_at'])),
        provenance: json<LearningPlan['provenance']>(row['provenance']),
        ...present('audit_ref', row['audit_ref']),
      }),
      conflict: 'update',
    });
  }

  public async getActive(learnerId: string): Promise<LearningPlan | undefined> {
    const rows = await this.select(
      `SELECT * FROM learning_plan WHERE learner_id = $1 AND status = 'active' LIMIT 1`,
      [learnerId],
    );
    return rows[0];
  }
}

// --------------------------------------------------------------------- paths

const PATH_COLUMNS = [
  'path_id',
  'learner_id',
  'goal_id',
  'version',
  'supersedes_path_id',
  'status',
  'schema_version',
  'created_at',
  'updated_at',
  'provenance',
  'audit_ref',
] as const;

const PATH_ITEM_COLUMNS = [
  'path_id',
  'unit_id',
  'domain_slug',
  'sequence',
  'state',
  'mastery_achieved',
  'evidence_refs',
  'scheduled_for',
  'decision_ref',
] as const;

class PostgresPathRepository extends SqlTable<LearningPath> implements PathRepository {
  public constructor(client: SqlClient) {
    super(client, {
      table: 'learning_path',
      idColumn: 'path_id',
      columns: PATH_COLUMNS,
      encode: (path) => ({
        path_id: path.path_id,
        learner_id: path.learner_id,
        goal_id: path.goal_id ?? null,
        version: path.version,
        supersedes_path_id: path.supersedes_path_id,
        status: path.status,
        schema_version: path.schema_version,
        created_at: path.created_at,
        updated_at: path.updated_at ?? null,
        provenance: path.provenance,
        audit_ref: path.audit_ref ?? null,
      }),
      // Items live in `learning_path_item` and are loaded separately.
      decode: (row) => ({
        path_id: text(row['path_id']),
        learner_id: text(row['learner_id']),
        ...present('goal_id', textOpt(row['goal_id'])),
        items: [],
        version: numeric(row['version']),
        supersedes_path_id: textOpt(row['supersedes_path_id']) ?? null,
        status: text(row['status']) as LearningPath['status'],
        schema_version: text(row['schema_version']),
        created_at: timestamp(row['created_at']),
        ...present('updated_at', timestampOpt(row['updated_at'])),
        provenance: json<LearningPath['provenance']>(row['provenance']),
        ...present('audit_ref', row['audit_ref']),
      }),
      conflict: 'update',
    });
  }

  public override async save(path: LearningPath): Promise<LearningPath> {
    await this.withTx(async (client) => {
      await super.save(path);
      // Path items are replaced wholesale: a path revision is a new statement of
      // what remains, so removed items must not linger (phase 02 §18).
      await client.query('DELETE FROM learning_path_item WHERE path_id = $1', [path.path_id]);
      for (const [index, item] of path.items.entries()) {
        await client.query(
          `INSERT INTO learning_path_item (${PATH_ITEM_COLUMNS.join(', ')})
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
          [
            path.path_id,
            item.unit_id,
            item.domain_slug,
            item.sequence ?? index,
            item.state,
            item.mastery_achieved,
            [...item.evidence_refs],
            item.scheduled_for ?? null,
            item.decision_ref,
          ],
        );
      }
    });
    return path;
  }

  public override async get(pathId: string): Promise<LearningPath | undefined> {
    const path = await this.load(pathId);
    return path === undefined ? undefined : this.withItems(path);
  }

  public async getActive(learnerId: string): Promise<LearningPath | undefined> {
    const rows = await this.select(
      `SELECT * FROM learning_path WHERE learner_id = $1 AND status = 'active' ORDER BY version DESC LIMIT 1`,
      [learnerId],
    );
    const path = rows[0];
    return path === undefined ? undefined : this.withItems(path);
  }

  public async listVersions(learnerId: string): Promise<readonly LearningPath[]> {
    const paths = await this.select(
      'SELECT * FROM learning_path WHERE learner_id = $1 ORDER BY version ASC',
      [learnerId],
    );
    const result: LearningPath[] = [];
    for (const path of paths) result.push(await this.withItems(path));
    return result;
  }

  private async withItems(path: LearningPath): Promise<LearningPath> {
    const rows = await this.client.query(
      `SELECT ${PATH_ITEM_COLUMNS.join(', ')} FROM learning_path_item
        WHERE path_id = $1 ORDER BY sequence ASC`,
      [path.path_id],
    );
    return {
      ...path,
      items: rows.map((row) => ({
        unit_id: text(row['unit_id']),
        domain_slug: text(row['domain_slug']) as DomainSlug,
        sequence: numeric(row['sequence']),
        state: text(row['state']) as LearningPath['items'][number]['state'],
        mastery_achieved: numericNullable(row['mastery_achieved']),
        evidence_refs: stringList(row['evidence_refs']),
        ...present('scheduled_for', timestampOpt(row['scheduled_for'])),
        decision_ref: textOpt(row['decision_ref']) ?? null,
      })),
    };
  }
}

// -------------------------------------------------------------------- events

const EVENT_COLUMNS = [
  'event_id',
  'event_type',
  'event_version',
  'aggregate_type',
  'aggregate_id',
  'learner_id',
  'workflow_id',
  'trace_id',
  'correlation_id',
  'payload',
  'policy_version',
  'producer',
  'schema_version',
  'occurred_at',
  'recorded_at',
] as const;

class PostgresEventStore extends SqlTable<DomainEvent> implements EventStore {
  public constructor(client: SqlClient) {
    super(client, {
      table: 'domain_event',
      idColumn: 'event_id',
      columns: EVENT_COLUMNS,
      encode: (event) => ({
        event_id: event.event_id,
        event_type: event.event_type,
        event_version: event.event_version,
        aggregate_type: event.aggregate_type,
        aggregate_id: event.aggregate_id,
        learner_id: event.learner_id,
        workflow_id: event.workflow_id,
        trace_id: event.trace_id,
        correlation_id: event.correlation_id,
        payload: event.payload,
        policy_version: 'policy_version' in event ? (event as { policy_version?: string }).policy_version ?? null : null,
        producer: event.producer,
        schema_version: event.schema_version,
        occurred_at: event.occurred_at,
        recorded_at: event.recorded_at,
      }),
      decode: (row) => ({
        event_id: text(row['event_id']),
        event_type: text(row['event_type']) as DomainEvent['event_type'],
        event_version: numeric(row['event_version']),
        occurred_at: timestamp(row['occurred_at']),
        recorded_at: timestamp(row['recorded_at']),
        aggregate_type: text(row['aggregate_type']),
        aggregate_id: text(row['aggregate_id']),
        learner_id: textOpt(row['learner_id']) ?? null,
        workflow_id: textOpt(row['workflow_id']) ?? null,
        trace_id: textOpt(row['trace_id']) ?? null,
        correlation_id: textOpt(row['correlation_id']) ?? null,
        payload: json<DomainEvent['payload']>(row['payload']),
        producer: text(row['producer']),
        schema_version: text(row['schema_version']),
        ...present('policy_version', textOpt(row['policy_version'])),
      }),
      conflict: 'error',
    });
  }

  public async append(events: readonly DomainEvent[]): Promise<void> {
    for (const event of events) {
      try {
        await this.save(event);
      } catch (cause) {
        if (isUniqueViolation(cause)) {
          throw new Error(`event store is append-only: ${event.event_id} already exists`);
        }
        throw cause;
      }
    }
  }

  public async read(filter?: EventStoreFilter): Promise<readonly DomainEvent[]> {
    const conditions: string[] = [];
    const params: unknown[] = [];
    if (filter?.aggregate_id !== undefined) {
      params.push(filter.aggregate_id);
      conditions.push(`aggregate_id = $${params.length}`);
    }
    if (filter?.learner_id !== undefined) {
      params.push(filter.learner_id);
      conditions.push(`learner_id = $${params.length}`);
    }
    if (filter?.event_type !== undefined) {
      params.push(filter.event_type);
      conditions.push(`event_type = $${params.length}`);
    }
    if (filter?.since !== undefined) {
      params.push(filter.since);
      conditions.push(`occurred_at >= $${params.length}`);
    }
    const where = conditions.length === 0 ? '' : ` WHERE ${conditions.join(' AND ')}`;
    return this.select(`SELECT * FROM domain_event${where} ORDER BY occurred_at ASC`, params);
  }

  public async count(): Promise<number> {
    return this.countRows();
  }
}

// ----------------------------------------------------------------- workflows

const WORKFLOW_COLUMNS = [
  'workflow_id',
  'workflow_name',
  'workflow_version',
  'learner_id',
  'trace_id',
  'current_step',
  'state',
  'evidence_refs',
  'decision_refs',
  'retry_policy',
  'circuit_breaker',
  'retries_total',
  'completion_status',
  'dead_letter_reason',
  'schema_version',
  'created_at',
  'updated_at',
  'provenance',
  'audit_ref',
] as const;

const WORKFLOW_STEP_COLUMNS = [
  'workflow_id',
  'step_name',
  'sequence',
  'status',
  'attempts',
  'idempotency_key',
  'started_at',
  'finished_at',
  'error_code',
  'output_ref',
] as const;

const WORKFLOW_CHECKPOINT_COLUMNS = [
  'checkpoint_id',
  'workflow_id',
  'step_name',
  'sequence',
  'state_fingerprint',
  'resumable',
  'created_at',
] as const;

class PostgresWorkflowRepository extends SqlTable<WorkflowInstance> implements WorkflowRepository {
  public constructor(client: SqlClient) {
    super(client, {
      table: 'workflow_instance',
      idColumn: 'workflow_id',
      columns: WORKFLOW_COLUMNS,
      encode: (instance) => ({
        workflow_id: instance.workflow_id,
        workflow_name: instance.workflow_name,
        workflow_version: instance.workflow_version,
        learner_id: instance.learner_id,
        trace_id: instance.trace_id,
        current_step: instance.current_step,
        state: instance.state,
        evidence_refs: [...instance.evidence_refs],
        decision_refs: [...instance.decision_refs],
        retry_policy: instance.retry_policy,
        circuit_breaker: instance.circuit_breaker,
        retries_total: instance.retries_total,
        completion_status: instance.completion_status,
        dead_letter_reason: instance.dead_letter_reason,
        schema_version: instance.schema_version,
        created_at: instance.created_at,
        updated_at: instance.updated_at ?? null,
        provenance: instance.provenance,
        audit_ref: instance.audit_ref ?? null,
      }),
      // Steps and checkpoints live in their own tables; see `withChildren`.
      decode: (row) => ({
        workflow_id: text(row['workflow_id']),
        workflow_name: text(row['workflow_name']) as WorkflowInstance['workflow_name'],
        workflow_version: text(row['workflow_version']),
        learner_id: textOpt(row['learner_id']) ?? null,
        trace_id: text(row['trace_id']),
        current_step: text(row['current_step']),
        steps: [],
        checkpoints: [],
        state: json<WorkflowInstance['state']>(row['state']),
        evidence_refs: stringList(row['evidence_refs']),
        decision_refs: stringList(row['decision_refs']),
        retry_policy: json<WorkflowInstance['retry_policy']>(row['retry_policy']),
        circuit_breaker: json<WorkflowInstance['circuit_breaker']>(row['circuit_breaker']),
        retries_total: numeric(row['retries_total']),
        completion_status: text(row['completion_status']) as WorkflowInstance['completion_status'],
        dead_letter_reason: textOpt(row['dead_letter_reason']) ?? null,
        schema_version: text(row['schema_version']),
        created_at: timestamp(row['created_at']),
        ...present('updated_at', timestampOpt(row['updated_at'])),
        provenance: json<WorkflowInstance['provenance']>(row['provenance']),
        ...present('audit_ref', row['audit_ref']),
      }),
      conflict: 'update',
    });
  }

  public override async save(instance: WorkflowInstance): Promise<WorkflowInstance> {
    await this.withTx(async (client) => {
      await super.save(instance);
      for (const step of instance.steps) {
        await client.query(
          `INSERT INTO workflow_step (${WORKFLOW_STEP_COLUMNS.join(', ')})
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
           ON CONFLICT (workflow_id, step_name) DO UPDATE SET
             sequence = EXCLUDED.sequence,
             status = EXCLUDED.status,
             attempts = EXCLUDED.attempts,
             idempotency_key = EXCLUDED.idempotency_key,
             started_at = EXCLUDED.started_at,
             finished_at = EXCLUDED.finished_at,
             error_code = EXCLUDED.error_code,
             output_ref = EXCLUDED.output_ref`,
          [
            instance.workflow_id,
            step.step_name,
            step.sequence,
            step.status,
            step.attempts,
            step.idempotency_key,
            step.started_at ?? null,
            step.finished_at ?? null,
            step.error_code ?? null,
            step.output_ref ?? null,
          ],
        );
      }
      for (const checkpoint of instance.checkpoints) {
        await client.query(
          `INSERT INTO workflow_checkpoint (${WORKFLOW_CHECKPOINT_COLUMNS.join(', ')})
           VALUES ($1, $2, $3, $4, $5, $6, $7)
           ON CONFLICT (workflow_id, sequence) DO UPDATE SET
             checkpoint_id = EXCLUDED.checkpoint_id,
             step_name = EXCLUDED.step_name,
             state_fingerprint = EXCLUDED.state_fingerprint,
             resumable = EXCLUDED.resumable,
             created_at = EXCLUDED.created_at`,
          [
            checkpoint.checkpoint_id,
            instance.workflow_id,
            checkpoint.step_name,
            checkpoint.sequence,
            checkpoint.state_fingerprint,
            checkpoint.resumable,
            checkpoint.created_at,
          ],
        );
      }
    });
    return instance;
  }

  public override async get(workflowId: string): Promise<WorkflowInstance | undefined> {
    const instance = await this.load(workflowId);
    return instance === undefined ? undefined : this.withChildren(instance);
  }

  public async listIncomplete(): Promise<readonly WorkflowInstance[]> {
    const instances = await this.select(
      `SELECT * FROM workflow_instance WHERE completion_status IN ('pending', 'running') ORDER BY created_at ASC`,
    );
    const result: WorkflowInstance[] = [];
    for (const instance of instances) result.push(await this.withChildren(instance));
    return result;
  }

  private async withChildren(instance: WorkflowInstance): Promise<WorkflowInstance> {
    const stepRows = await this.client.query(
      `SELECT ${WORKFLOW_STEP_COLUMNS.join(', ')} FROM workflow_step
        WHERE workflow_id = $1 ORDER BY sequence ASC`,
      [instance.workflow_id],
    );
    const checkpointRows = await this.client.query(
      `SELECT ${WORKFLOW_CHECKPOINT_COLUMNS.join(', ')} FROM workflow_checkpoint
        WHERE workflow_id = $1 ORDER BY sequence ASC`,
      [instance.workflow_id],
    );
    return {
      ...instance,
      steps: stepRows.map(
        (row): WorkflowStepRecord => ({
          step_name: text(row['step_name']),
          sequence: numeric(row['sequence']),
          status: text(row['status']) as WorkflowStepRecord['status'],
          attempts: numeric(row['attempts']),
          idempotency_key: text(row['idempotency_key']),
          ...present('started_at', timestampOpt(row['started_at'])),
          ...present('finished_at', timestampOpt(row['finished_at'])),
          ...present('error_code', textOpt(row['error_code'])),
          ...present('output_ref', textOpt(row['output_ref'])),
        }),
      ),
      checkpoints: checkpointRows.map(
        (row): WorkflowCheckpoint => ({
          checkpoint_id: text(row['checkpoint_id']),
          step_name: text(row['step_name']),
          sequence: numeric(row['sequence']),
          state_fingerprint: text(row['state_fingerprint']),
          created_at: timestamp(row['created_at']),
          resumable: flag(row['resumable']),
        }),
      ),
    };
  }
}

// ---------------------------------------------------------- question bank etc.

const QUESTION_COLUMNS = [
  'question_id',
  'domain_slug',
  'objective_id',
  'capability_level',
  'format',
  'current_version_id',
  'source_refs',
  'status',
  'schema_version',
  'created_at',
  'updated_at',
  'provenance',
  'audit_ref',
] as const;

const QUESTION_VERSION_COLUMNS = [
  'version_id',
  'question_id',
  'version',
  'prompt',
  'expected_answer',
  'rubric',
  'difficulty',
  'discrimination',
  'generated_by',
  'validation_status',
  'validation_notes',
  'schema_version',
  'created_at',
  'provenance',
  'audit_ref',
] as const;

const SOURCE_COLUMNS = [
  'source_id',
  'title',
  'domain_slug',
  'authority',
  'uri',
  'version_label',
  'language',
  'license',
  'ingested_at',
  'status',
  'schema_version',
  'created_at',
  'updated_at',
  'provenance',
  'audit_ref',
] as const;

class PostgresQuestionBankRepository implements QuestionBankRepository {
  private readonly questions: SqlTable<Question>;
  private readonly versions: SqlTable<QuestionVersion>;

  public constructor(client: SqlClient) {
    this.questions = new SqlTable<Question>(client, {
      table: 'question',
      idColumn: 'question_id',
      columns: QUESTION_COLUMNS,
      encode: (question) => ({
        question_id: question.question_id,
        domain_slug: question.domain_slug,
        objective_id: question.objective_id,
        capability_level: question.capability_level,
        format: question.format,
        current_version_id: question.current_version_id,
        source_refs: [...question.source_refs],
        status: question.status,
        schema_version: question.schema_version,
        created_at: question.created_at,
        updated_at: question.updated_at ?? null,
        provenance: question.provenance,
        audit_ref: question.audit_ref ?? null,
      }),
      decode: (row) => ({
        question_id: text(row['question_id']),
        domain_slug: text(row['domain_slug']) as DomainSlug,
        objective_id: text(row['objective_id']),
        capability_level: text(row['capability_level']) as Question['capability_level'],
        format: text(row['format']) as Question['format'],
        current_version_id: text(row['current_version_id']),
        source_refs: stringList(row['source_refs']),
        status: text(row['status']) as Question['status'],
        schema_version: text(row['schema_version']),
        created_at: timestamp(row['created_at']),
        ...present('updated_at', timestampOpt(row['updated_at'])),
        provenance: json<Question['provenance']>(row['provenance']),
        ...present('audit_ref', row['audit_ref']),
      }),
      conflict: 'update',
    });

    this.versions = new SqlTable<QuestionVersion>(client, {
      table: 'question_version',
      idColumn: 'version_id',
      columns: QUESTION_VERSION_COLUMNS,
      encode: (version) => ({
        version_id: version.version_id,
        question_id: version.question_id,
        version: version.version,
        prompt: version.prompt,
        expected_answer: version.expected_answer,
        rubric: [...version.rubric],
        difficulty: version.difficulty,
        discrimination: version.discrimination,
        generated_by: version.generated_by,
        validation_status: version.validation_status,
        validation_notes: [...version.validation_notes],
        schema_version: version.schema_version,
        created_at: version.created_at,
        provenance: version.provenance,
        audit_ref: version.audit_ref ?? null,
      }),
      decode: (row) => ({
        version_id: text(row['version_id']),
        question_id: text(row['question_id']),
        version: numeric(row['version']),
        prompt: text(row['prompt']),
        expected_answer: text(row['expected_answer']),
        rubric: stringList(row['rubric']),
        difficulty: numeric(row['difficulty']),
        discrimination: numericNullable(row['discrimination']),
        generated_by: text(row['generated_by']) as QuestionVersion['generated_by'],
        validation_status: text(row['validation_status']) as QuestionVersion['validation_status'],
        validation_notes: stringList(row['validation_notes']),
        schema_version: text(row['schema_version']),
        created_at: timestamp(row['created_at']),
        provenance: json<QuestionVersion['provenance']>(row['provenance']),
        ...present('audit_ref', row['audit_ref']),
      }),
      // Question versions are immutable: editing a question creates a new one.
      conflict: 'nothing',
    });
  }

  public async saveQuestion(question: Question): Promise<Question> {
    return this.questions.save(question);
  }

  public async saveVersion(version: QuestionVersion): Promise<QuestionVersion> {
    const rows = await this.versions.saveReturning(version, 'version_id');
    if (rows.length === 0) {
      throw new Error(`question version is immutable: ${version.question_id}@${version.version}`);
    }
    return version;
  }

  public async getQuestion(questionId: string): Promise<Question | undefined> {
    return this.questions.load(questionId);
  }

  public async getVersion(versionId: string): Promise<QuestionVersion | undefined> {
    return this.versions.load(versionId);
  }

  public async listByObjective(objectiveId: string): Promise<readonly Question[]> {
    return this.questions.find('SELECT * FROM question WHERE objective_id = $1', [objectiveId]);
  }
}

const SOURCE_TABLE = 'educational_source';

class PostgresSourceRepository implements SourceRepository {
  private readonly table: SqlTable<EducationalSource>;

  public constructor(client: SqlClient) {
    this.table = new SqlTable<EducationalSource>(client, {
      table: SOURCE_TABLE,
      idColumn: 'source_id',
      columns: SOURCE_COLUMNS,
      encode: (source) => ({
        source_id: source.source_id,
        title: source.title,
        domain_slug: source.domain_slug,
        authority: source.authority,
        uri: source.uri ?? null,
        version_label: source.version_label,
        language: source.language,
        license: source.license ?? null,
        ingested_at: source.ingested_at,
        status: source.status,
        schema_version: source.schema_version,
        created_at: source.created_at,
        updated_at: source.updated_at ?? null,
        provenance: source.provenance,
        audit_ref: source.audit_ref ?? null,
      }),
      decode: (row) => ({
        source_id: text(row['source_id']),
        title: text(row['title']),
        domain_slug: text(row['domain_slug']) as DomainSlug,
        authority: text(row['authority']) as EducationalSource['authority'],
        ...present('uri', textOpt(row['uri'])),
        version_label: text(row['version_label']),
        language: text(row['language']),
        ...present('license', textOpt(row['license'])),
        ingested_at: timestamp(row['ingested_at']),
        status: text(row['status']) as EducationalSource['status'],
        schema_version: text(row['schema_version']),
        created_at: timestamp(row['created_at']),
        ...present('updated_at', timestampOpt(row['updated_at'])),
        provenance: json<EducationalSource['provenance']>(row['provenance']),
        ...present('audit_ref', row['audit_ref']),
      }),
      conflict: 'update',
    });
  }

  public async saveSource(source: EducationalSource): Promise<EducationalSource> {
    return this.table.save(source);
  }

  public async getSource(sourceId: string): Promise<EducationalSource | undefined> {
    return this.table.load(sourceId);
  }

  public async listByDomain(domainSlug: string): Promise<readonly EducationalSource[]> {
    return this.table.find('SELECT * FROM educational_source WHERE domain_slug = $1', [domainSlug]);
  }
}

const COST_COLUMNS = [
  'record_id',
  'dimension',
  'dimension_value',
  'provider',
  'service',
  'units',
  'unit_name',
  'cost_usd',
  'cost_known',
  'trace_id',
  'workflow_id',
  'agent_id',
  'occurred_at',
] as const;

class PostgresCostStore extends SqlTable<CostRecord> implements CostStore {
  public constructor(client: SqlClient) {
    super(client, {
      table: 'cost_record',
      idColumn: 'record_id',
      columns: COST_COLUMNS,
      encode: (record) => ({
        record_id: record.record_id,
        dimension: record.dimension,
        dimension_value: record.dimension_value,
        provider: record.provider,
        service: record.service,
        units: record.units,
        unit_name: record.unit_name,
        cost_usd: record.cost_usd,
        cost_known: record.cost_known,
        trace_id: record.trace_id,
        workflow_id: record.workflow_id,
        agent_id: record.agent_id,
        occurred_at: record.occurred_at,
      }),
      decode: (row) => ({
        record_id: text(row['record_id']),
        dimension: text(row['dimension']) as CostRecord['dimension'],
        dimension_value: text(row['dimension_value']),
        provider: text(row['provider']),
        service: text(row['service']),
        units: numeric(row['units']),
        unit_name: text(row['unit_name']) as CostRecord['unit_name'],
        cost_usd: numericNullable(row['cost_usd']),
        cost_known: flag(row['cost_known']),
        trace_id: textOpt(row['trace_id']) ?? null,
        workflow_id: textOpt(row['workflow_id']) ?? null,
        agent_id: textOpt(row['agent_id']) ?? null,
        occurred_at: timestamp(row['occurred_at']),
      }),
      conflict: 'error',
    });
  }

  public async append(record: CostRecord): Promise<CostRecord> {
    return this.save(record);
  }

  public async listByDimension(dimension: CostRecord['dimension']): Promise<readonly CostRecord[]> {
    return this.select('SELECT * FROM cost_record WHERE dimension = $1 ORDER BY occurred_at ASC', [dimension]);
  }
}

const LIFECYCLE_COLUMNS = [
  'action_id',
  'learner_id',
  'action',
  'trigger',
  'dry_run',
  'policy_version',
  'counts',
  'executed_at',
  'schema_version',
  'provenance',
] as const;

class PostgresLifecycleRepository extends SqlTable<LifecycleActionRecord> implements LifecycleRepository {
  public constructor(client: SqlClient) {
    super(client, {
      table: 'data_lifecycle_action',
      idColumn: 'action_id',
      columns: LIFECYCLE_COLUMNS,
      encode: (record) => ({
        action_id: record.action_id,
        learner_id: record.learner_id,
        action: record.action,
        trigger: record.trigger,
        dry_run: record.dry_run,
        policy_version: record.policy_version,
        counts: record.counts,
        executed_at: record.executed_at,
        schema_version: '1.0.0',
        provenance: record.provenance,
      }),
      decode: (row) => ({
        action_id: text(row['action_id']),
        learner_id: text(row['learner_id']),
        action: text(row['action']) as LifecycleActionRecord['action'],
        trigger: text(row['trigger']) as LifecycleActionRecord['trigger'],
        dry_run: flag(row['dry_run']),
        policy_version: text(row['policy_version']),
        counts: json<LifecycleActionRecord['counts']>(row['counts']),
        executed_at: timestamp(row['executed_at']),
        provenance: json<LifecycleActionRecord['provenance']>(row['provenance']),
      }),
      conflict: 'error',
    });
  }

  public async append(record: LifecycleActionRecord): Promise<LifecycleActionRecord> {
    try {
      return await this.save(record);
    } catch (cause) {
      if (isUniqueViolation(cause)) {
        throw new Error(`lifecycle log is append-only: ${record.action_id} already exists`);
      }
      throw cause;
    }
  }

  public async listByLearner(learnerId: string): Promise<readonly LifecycleActionRecord[]> {
    return this.select(
      'SELECT * FROM data_lifecycle_action WHERE learner_id = $1 ORDER BY executed_at ASC',
      [learnerId],
    );
  }

  public async count(): Promise<number> {
    return this.countRows();
  }
}

// ------------------------------------------ not yet mapped: fail closed

/**
 * Rejected, never thrown: every caller awaits a repository method, and a
 * synchronous throw would escape the `Result`/promise discipline the rest of
 * the platform relies on.
 */
async function unmapped<R>(what: string, table: string): Promise<R> {
  throw new LpaException(
    notImplemented(`${what} (PostgreSQL table ${table} has no row mapping yet)`),
  );
}

/** `evaluation_result` mapping is not implemented; it fails closed. */
class PostgresEvaluationRepository implements EvaluationRepository {
  public saveResult(): Promise<EvaluationResult> {
    return unmapped('EvaluationRepository.saveResult', 'evaluation_result');
  }

  public getResult(): Promise<EvaluationResult | undefined> {
    return unmapped('EvaluationRepository.getResult', 'evaluation_result');
  }

  public listByDataset(): Promise<readonly EvaluationResult[]> {
    return unmapped('EvaluationRepository.listByDataset', 'evaluation_result');
  }
}

/** `agent_execution` mapping is not implemented; it fails closed. */
class PostgresAgentExecutionRepository implements AgentExecutionRepository {
  public save(): Promise<AgentExecution> {
    return unmapped('AgentExecutionRepository.save', 'agent_execution');
  }

  public get(): Promise<AgentExecution | undefined> {
    return unmapped('AgentExecutionRepository.get', 'agent_execution');
  }

  public listByTrace(): Promise<readonly AgentExecution[]> {
    return unmapped('AgentExecutionRepository.listByTrace', 'agent_execution');
  }
}

// ------------------------------------------------------------- the data store

export class PostgresDataStore implements DataStore {
  public readonly learnerStates: PostgresLearnerStateRepository;
  public readonly evidence: PostgresEvidenceRepository;
  public readonly decisions: PostgresDecisionRepository;
  public readonly paths: PostgresPathRepository;
  public readonly plans: PostgresPlanRepository;
  public readonly activities: PostgresActivityRepository;
  public readonly events: PostgresEventStore;
  public readonly agentExecutions = new PostgresAgentExecutionRepository();
  public readonly workflows: PostgresWorkflowRepository;
  public readonly questions: PostgresQuestionBankRepository;
  public readonly sources: PostgresSourceRepository;
  public readonly evaluations = new PostgresEvaluationRepository();
  public readonly costs: PostgresCostStore;
  public readonly lifecycle: PostgresLifecycleRepository;

  public constructor(private readonly client: SqlClient) {
    this.learnerStates = new PostgresLearnerStateRepository(client);
    this.evidence = new PostgresEvidenceRepository(client);
    this.decisions = new PostgresDecisionRepository(client);
    this.paths = new PostgresPathRepository(client);
    this.plans = new PostgresPlanRepository(client);
    this.activities = new PostgresActivityRepository(client);
    this.events = new PostgresEventStore(client);
    this.workflows = new PostgresWorkflowRepository(client);
    this.questions = new PostgresQuestionBankRepository(client);
    this.sources = new PostgresSourceRepository(client);
    this.costs = new PostgresCostStore(client);
    this.lifecycle = new PostgresLifecycleRepository(client);
  }

  /**
   * Physical erasure of every learner-scoped record (phase 07 §17).
   *
   * Append-only stores are the exception to their own rule here: an approved
   * erasure removes them, and the count of what was removed is returned so the
   * caller records it on the lifecycle log. Child rows (path items, workflow
   * steps and checkpoints) go with their parents by foreign key.
   */
  public async purgeLearner(learnerId: string): Promise<ErasureCounts> {
    const affected = async (table: string, column: string): Promise<readonly SqlRow[]> =>
      this.client.query(`DELETE FROM ${table} WHERE ${column} = $1 RETURNING ${column}`, [learnerId]);

    // Workflows and paths are owned through their parent row, so they are
    // removed first; the children cascade.
    const workflows = await affected('workflow_instance', 'learner_id');
    const paths = await affected('learning_path', 'learner_id');
    const plans = await affected('learning_plan', 'learner_id');
    const activities = await affected('learning_activity', 'learner_id');
    const decisions = await affected('learning_decision', 'learner_id');
    const evidenceRows = await affected('learning_evidence', 'learner_id');
    const events = await affected('domain_event', 'learner_id');
    const snapshots = await this.learnerStates.deleteByLearner(learnerId);

    return {
      evidence: evidenceRows.length,
      events: events.length,
      decisions: decisions.length,
      activities: activities.length,
      paths: paths.length,
      plans: plans.length,
      agent_executions: 0,
      workflows: workflows.length,
      state_snapshots: snapshots,
    };
  }
}

/**
 * Builds the adapter, refusing without an ADR-0006 approval artefact.
 */
export function createPostgresDataStore(options: PostgresAdapterOptions): Result<DataStore> {
  // Malformed or unresolvable artefacts are refused before the gate is
  // consulted, so a register that could not have been recorded honestly can
  // never be mistaken for "this decision is simply not approved yet".
  const register = validateApprovalRegister(options.approvals ?? []);
  if (isErr(register)) return register;
  const approved = assertTechnologyApproved(POSTGRES_DECISION_ID, register.value);
  if (isErr(approved)) return approved;
  return ok(new PostgresDataStore(options.client));
}

/** Adapter factory, so a composition root can select it like the memory one. */
export function postgresDataStoreFactory(options: PostgresAdapterOptions): Result<DataStoreFactory> {
  const created = createPostgresDataStore(options);
  if (isErr(created)) return created;
  const store = created.value;
  return ok({
    adapter: 'postgres',
    connect: async () => store,
    close: async () => undefined,
  });
}
