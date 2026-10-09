import type { DataLifecyclePolicy, EvaluationDataset } from '@lpa/contracts';
import { EvaluationHarness, PHASE_11_DATASETS, PHASE_11_RELEASE_GATE, referenceEvaluators } from '@lpa/evaluation';
import { LearnerStateService, DEFAULT_ESTIMATION_PARAMETERS } from '@lpa/learner-state';
import { JsonLogger } from '@lpa/observability';
import {
  WORKFLOW_DEFINITIONS,
  WorkflowEngine,
  WorkflowRecoveryService,
  createPolicyEngine,
  type StepHandler,
} from '@lpa/orchestration';
import { UnitOfWork, createPgSqlClient, createPostgresAccountStore, createPostgresDataStore, inMemoryAccountStoreFactory, inMemoryDataStoreFactory, type AccountStore, type DataStore } from '@lpa/persistence';
import { loadConfig, type ApprovalRegister, type RawEnvironment } from '@lpa/platform';
import { isErr, newId, systemClock, type IdPrefix, type Result } from '@lpa/shared-kernel';

import type { JobDependencies } from './jobs.js';

/**
 * Loads the configured technology-approval artefact, if any.
 *
 * Only "the file does not exist" may be read as "no approvals": a corrupt or
 * unreadable file must fail composition loudly, because a silently empty
 * register would later blame the postgres gate's refusal on missing approval
 * artefacts rather than on the unreadable file.
 */
export async function loadApprovals(path: string | undefined): Promise<ApprovalRegister> {
  if (path === undefined) return [];
  try {
    const raw = await (await import('node:fs/promises')).readFile(path, 'utf8');
    return JSON.parse(raw) as ApprovalRegister;
  } catch (error) {
    if (isEnoent(error)) return [];
    throw new Error(
      `could not load technology approvals from ${path}: ${error instanceof Error ? error.message : String(error)}`,
      { cause: error },
    );
  }
}

/** The one failure tolerated above: nothing exists at the configured path. */
function isEnoent(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 'ENOENT';
}

async function createStore(config: {
  readonly persistence_adapter: 'memory' | 'postgres';
  readonly database_url?: string;
  readonly approvals_file?: string;
}): Promise<Result<DataStore>> {
  if (config.persistence_adapter === 'memory') {
    return { ok: true, value: await inMemoryDataStoreFactory().connect() };
  }
  if (config.database_url === undefined) {
    return { ok: false, error: { code: 'VALIDATION_FAILED', message: 'DATABASE_URL is required for the postgres adapter', retryable: false } };
  }
  const approvals = await loadApprovals(config.approvals_file);
  const client = createPgSqlClient(config.database_url);
  return createPostgresDataStore({ client, approvals });
}

/**
 * Selects the accounts adapter with the same rules as the API's
 * `createAccounts` (Task 4.5): `postgres` without `DATABASE_URL` is a clear
 * error rather than a silent downgrade to memory, and the ADR-0006 gate
 * gates the accounts store exactly as it gates the data store above. The API
 * and the worker must never disagree about which adapter holds the accounts.
 */
export async function createAccounts(config: {
  readonly persistence_adapter: 'memory' | 'postgres';
  readonly database_url?: string;
  readonly approvals_file?: string;
}): Promise<Result<AccountStore>> {
  if (config.persistence_adapter === 'memory') {
    return { ok: true, value: await inMemoryAccountStoreFactory().connect() };
  }
  if (config.database_url === undefined) {
    return { ok: false, error: { code: 'VALIDATION_FAILED', message: 'DATABASE_URL is required for the postgres adapter', retryable: false } };
  }
  const approvals = await loadApprovals(config.approvals_file);
  return createPostgresAccountStore({ client: createPgSqlClient(config.database_url), approvals });
}

/**
 * Worker composition root — phase 10 §16.
 *
 * Shares the same adapter selection rules as the API: the worker must never run
 * against a different persistence adapter than the API, or evidence written by
 * one would be invisible to the other.
 */

export { PHASE_11_RELEASE_GATE };

export interface WorkerComposition {
  readonly deps: JobDependencies & { readonly logger: JsonLogger };
  readonly datasets: readonly EvaluationDataset[];
}

export async function composeWorker(
  env: RawEnvironment,
  options: {
    readonly datasets?: readonly EvaluationDataset[];
    /** Overrides the environment-derived lifecycle policy (tests, approval runs). */
    readonly lifecyclePolicy?: DataLifecyclePolicy;
  } = {},
): Promise<Result<WorkerComposition>> {
  const config = loadConfig(env);
  if (isErr(config)) return config;

  const clock = systemClock;
  const idGenerator = (prefix: IdPrefix): string => newId(prefix);
  const storeResult = await createStore(config.value);
  if (isErr(storeResult)) return storeResult;
  const store = storeResult.value;
  const accountsResult = await createAccounts(config.value);
  if (isErr(accountsResult)) return accountsResult;
  const accounts = accountsResult.value;
  const unitOfWork = new UnitOfWork({ store });
  const logger = new JsonLogger(config.value.log_level);
  const datasets = options.datasets ?? PHASE_11_DATASETS;

  /**
   * Workflow recovery (phase 12 §17).
   *
   * The engine is constructed with the approved workflow catalogue so recovery
   * is checked against the same definitions the workflows were started from.
   * `resume` is only wired once step handlers are registered: resuming a
   * workflow whose handlers are missing would dead-letter a recoverable
   * workflow, so the sweep stays in report-and-expire mode instead.
   */
  const workflowHandlers = new Map<string, StepHandler>();
  const workflowEngine = new WorkflowEngine({
    store,
    unitOfWork,
    clock,
    idGenerator,
    policy: createPolicyEngine(),
    definitions: WORKFLOW_DEFINITIONS,
    handlers: workflowHandlers,
  });
  const workflowRecovery = new WorkflowRecoveryService({
    store,
    clock,
    ...(workflowHandlers.size === 0 ? {} : { resume: (workflowId: string) => workflowEngine.resume(workflowId) }),
  });

  const deps = {
    store,
    accounts,
    workflowRecovery,
    stateService: new LearnerStateService({
      store,
      unitOfWork,
      clock,
      idGenerator,
      policyVersion: 'decision-policy@1.0.0',
      parameters: DEFAULT_ESTIMATION_PARAMETERS,
    }),
    clock,
    idGenerator,
    harness: new EvaluationHarness({ clock, idGenerator, evaluators: referenceEvaluators() }),
    datasets,
    gate: PHASE_11_RELEASE_GATE,
    logger,
    lifecyclePolicy:
      options.lifecyclePolicy ??
      {
        policy_version: 'lifecycle-policy@1.0.0',
        archive_after_days: config.value.lifecycle_archive_after_days,
        delete_after_days: config.value.lifecycle_delete_after_days,
        dry_run: config.value.lifecycle_dry_run,
      },
  };

  return { ok: true, value: { deps, datasets } };
}
