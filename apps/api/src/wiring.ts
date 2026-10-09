import { readFile } from 'node:fs/promises';

import { AuthService } from '@lpa/accounts';
import { InMemoryEventBus, type EventBus } from '@lpa/events';
import { ExperimentationService } from '@lpa/experimentation';
import { DecisionEngine, DEFAULT_DECISION_POLICY } from '@lpa/intelligence';
import { LearningFlowService } from '@lpa/learning-flow';
import { LearnerStateService } from '@lpa/learner-state';
import { InMemoryTracer, JsonLogger, type Logger, type Tracer } from '@lpa/observability';
import {
  createPgSqlClient,
  createPostgresAccountStore,
  createPostgresDataStore,
  inMemoryAccountStoreFactory,
  inMemoryDataStoreFactory,
  UnitOfWork,
  type AccountStore,
  type DataStore,
} from '@lpa/persistence';
import { loadConfig, type ApprovalRegister, type PlatformConfig, type RawEnvironment } from '@lpa/platform';
import { isErr, newId, systemClock, type Clock, type IdPrefix, type Result } from '@lpa/shared-kernel';

import { createApp } from './app.js';
import { SessionRegistry } from './streaming.js';

/**
 * Composition root — phase 10 §16.
 *
 * The single place where adapters are chosen from configuration and handed to
 * the domain packages. Domain packages never construct their own adapters, which
 * is what makes the `memory` and a future `postgres` adapter interchangeable.
 */

export interface CompositionDependencies {
  readonly config: PlatformConfig;
  readonly store: DataStore;
  readonly bus: EventBus;
  readonly unitOfWork: UnitOfWork;
  readonly stateService: LearnerStateService;
  readonly decisionEngine: DecisionEngine;
  readonly experiments: ExperimentationService;
  readonly flowService: LearningFlowService;
  readonly sessions: SessionRegistry;
  readonly tracer: Tracer;
  readonly logger: Logger;
  readonly clock: Clock;
  readonly idGenerator: (prefix: IdPrefix) => string;
  readonly policyVersion: string;
  readonly auth: AuthService;
}

export interface Composition {
  readonly deps: CompositionDependencies;
  readonly handler: ReturnType<typeof createApp>;
}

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
    const raw = await readFile(path, 'utf8');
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

async function createStore(config: PlatformConfig): Promise<Result<DataStore>> {
  switch (config.persistence_adapter) {
    case 'memory':
      return { ok: true, value: await inMemoryDataStoreFactory().connect() };
    case 'postgres': {
      if (config.database_url === undefined) {
        return { ok: false, error: { code: 'VALIDATION_FAILED', message: 'DATABASE_URL is required for the postgres adapter', retryable: false } };
      }
      const approvals = await loadApprovals(config.approvals_file);
      const client = createPgSqlClient(config.database_url);
      return createPostgresDataStore({ client, approvals });
    }
    default:
      return {
        ok: false,
        error: {
          code: 'VALIDATION_FAILED',
          message: `unsupported persistence adapter: ${String(config.persistence_adapter)}`,
          retryable: false,
        },
      };
  }
}

async function createAccounts(config: PlatformConfig): Promise<AccountStore> {
  if (config.persistence_adapter === 'postgres' && config.database_url !== undefined) {
    return createPostgresAccountStore(createPgSqlClient(config.database_url));
  }
  return inMemoryAccountStoreFactory().connect();
}

/** Loads configuration and builds the whole object graph. */
export async function compose(env: RawEnvironment): Promise<Result<Composition>> {
  const config = loadConfig(env);
  if (isErr(config)) return config;

  const storeResult = await createStore(config.value);
  if (isErr(storeResult)) return storeResult;

  const clock = systemClock;
  const idGenerator = (prefix: IdPrefix): string => newId(prefix);
  const store = storeResult.value;
  const accountStore = await createAccounts(config.value);
  const auth = new AuthService({ store: accountStore, clock, idGenerator });
  const bus = new InMemoryEventBus();
  const unitOfWork = new UnitOfWork({ store, bus });
  const policyVersion = DEFAULT_DECISION_POLICY.policy_version;

  const decisionEngine = new DecisionEngine({ idGenerator });
  const stateService = new LearnerStateService({ store, unitOfWork, clock, idGenerator, policyVersion });
  const flowService = new LearningFlowService({
    store,
    unitOfWork,
    stateService,
    clock,
    idGenerator,
    policyVersion,
  });

  const deps: CompositionDependencies = {
    config: config.value,
    store,
    bus,
    unitOfWork,
    stateService,
    decisionEngine,
    // No experiment is registered at boot: the router returns the baseline policy
    // until one is registered and running (ADR-0010).
    experiments: new ExperimentationService({ idGenerator, clock, engine: decisionEngine }),
    flowService,
    sessions: new SessionRegistry({ clock, idGenerator }),
    tracer: new InMemoryTracer({ clock, idGenerator }),
    logger: new JsonLogger(config.value.log_level),
    clock,
    idGenerator,
    policyVersion,
    auth,
  };

  return { ok: true, value: { deps, handler: createApp(deps) } };
}
