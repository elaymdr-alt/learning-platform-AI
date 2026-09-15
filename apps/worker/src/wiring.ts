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
import { UnitOfWork, inMemoryDataStoreFactory } from '@lpa/persistence';
import { loadConfig, type RawEnvironment } from '@lpa/platform';
import { isErr, newId, systemClock, type IdPrefix, type Result } from '@lpa/shared-kernel';

import type { JobDependencies } from './jobs.js';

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

  if (config.value.persistence_adapter === 'postgres') {
    return {
      ok: false,
      error: {
        code: 'NOT_IMPLEMENTED',
        message:
          'the postgres persistence adapter is a deferred technology decision; ' +
          'run with LPA_PERSISTENCE_ADAPTER=memory until it is approved and implemented',
        retryable: false,
      },
    };
  }

  const clock = systemClock;
  const idGenerator = (prefix: IdPrefix): string => newId(prefix);
  const store = await inMemoryDataStoreFactory().connect();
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
