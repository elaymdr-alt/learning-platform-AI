import {
  DEFAULT_LIFECYCLE_POLICY,
  type DataLifecyclePolicy,
  type EvaluationDataset,
  type LearningEvidence,
  type LifecycleActionRecord,
  type ReleaseGate,
} from '@lpa/contracts';
import { createDomainEvent } from '@lpa/events';
import type { EvaluationHarness } from '@lpa/evaluation';
import { computeDecisionQualityMetrics, evaluateDecisionOutcome, type DecisionQualityRecord } from '@lpa/intelligence';
import type { LearnerStateService } from '@lpa/learner-state';
import type { WorkflowRecoveryReport } from '@lpa/orchestration';
import type { AccountStore, DataStore } from '@lpa/persistence';
import { isErr, roundTo, type Clock, type IdPrefix } from '@lpa/shared-kernel';

/**
 * Background jobs — master §13, phase 12 §17, phase 13 §16.
 *
 * The learning loop is not purely request-driven: retention decays, decisions
 * need their outcomes measured, and the platform needs its own regression
 * evaluation. These jobs are the "observe" half of the evolution loop:
 *
 *   Observe → Evaluate → Diagnose → Experiment → Validate → Release → Observe
 *
 * Every job is idempotent: re-running one must not corrupt state. Retention decay
 * is idempotent by construction, and outcome measurement writes a single
 * outcome reference per decision.
 */

export interface JobDependencies {
  readonly store: DataStore;
  readonly accounts: AccountStore;
  readonly stateService: LearnerStateService;
  readonly clock: Clock;
  readonly idGenerator: (prefix: IdPrefix) => string;
  readonly harness?: EvaluationHarness;
  readonly datasets?: readonly EvaluationDataset[];
  readonly gate?: ReleaseGate;
  /** Lifecycle policy (phase 07 §17); the approved default is a dry run. */
  readonly lifecyclePolicy?: DataLifecyclePolicy;
  /** Workflow recovery sweeper (phase 12 §17); absent means the job is skipped. */
  readonly workflowRecovery?: WorkflowRecoveryRunner;
}

/** The slice of `WorkflowRecoveryService` the worker needs. */
export interface WorkflowRecoveryRunner {
  sweep(): Promise<WorkflowRecoveryReport>;
}

export type JobStatus = 'ok' | 'skipped' | 'failed';

export interface JobReport {
  readonly job: string;
  readonly status: JobStatus;
  readonly processed: number;
  readonly details: Readonly<Record<string, unknown>>;
  readonly ran_at: string;
}

export interface Job {
  readonly name: string;
  readonly schedule_hint: string;
  run(): Promise<JobReport>;
}

export function buildJobs(deps: JobDependencies): readonly Job[] {
  return [
    {
      name: 'retention_scan',
      schedule_hint: 'daily',
      run: () => runRetentionScan(deps),
    },
    {
      name: 'evaluate_decision_outcomes',
      schedule_hint: 'hourly',
      run: () => runDecisionOutcomeEvaluation(deps),
    },
    {
      name: 'cost_aggregation',
      schedule_hint: 'hourly',
      run: () => runCostAggregation(deps),
    },
    {
      name: 'evaluation_run',
      schedule_hint: 'on release candidate',
      run: () => runEvaluationRun(deps),
    },
    {
      name: 'decision_quality_metrics',
      schedule_hint: 'hourly',
      run: () => runDecisionQualityMetrics(deps),
    },
    {
      name: 'data_lifecycle_scan',
      schedule_hint: 'daily',
      run: () => runDataLifecycleScan(deps),
    },
    {
      name: 'detect_missed_learning',
      schedule_hint: 'daily',
      run: () => runMissedLearningDetection(deps),
    },
    {
      name: 'workflow_recovery',
      schedule_hint: 'on startup and every 5 minutes',
      run: () => runWorkflowRecovery(deps),
    },
  ];
}

/**
 * Applies time-based retention decay to every learner and records whether the
 * sweep produced a new state version (phase 04 §16).
 */
export async function runRetentionScan(deps: JobDependencies): Promise<JobReport> {
  const learners = await deps.store.learnerStates.listLearnerIds();
  let decayed = 0;
  const failures: string[] = [];

  for (const learnerId of learners) {
    const swept = await deps.stateService.sweepRetention(learnerId);
    if (isErr(swept)) {
      failures.push(`${learnerId}: ${swept.error.code}`);
      continue;
    }
    decayed += swept.value.decayed;
  }

  return report('retention_scan', failures.length === 0 ? 'ok' : 'failed', learners.length, {
    learners: learners.length,
    skills_decayed: decayed,
    failures,
  }, deps.clock);
}

/**
 * Measures the outcome of every decision that has new evidence against it
 * (phase 01 §18/§19, phase 05 §16 layer 6).
 *
 * Before/after mastery comes from the exact learner-state version the decision
 * cited and the current version, so the measurement is derived from canonical
 * state rather than from a re-derived approximation.
 */
export async function runDecisionOutcomeEvaluation(deps: JobDependencies): Promise<JobReport> {
  const learners = await deps.store.learnerStates.listLearnerIds();
  let evaluated = 0;
  let pending = 0;

  for (const learnerId of learners) {
    const decisions = await deps.store.decisions.listPendingOutcome(learnerId);
    const state = await deps.store.learnerStates.getCurrent(learnerId);

    for (const decision of decisions) {
      if (state === undefined || decision.target_skill_id === null) {
        pending += 1;
        continue;
      }

      const evidence = await deps.store.evidence.listByLearner(learnerId, { since: decision.created_at });
      const relevant = evidence.filter((record: LearningEvidence) =>
        record.observations.some((observation) => observation.target_skill_id === decision.target_skill_id),
      );
      if (relevant.length === 0) {
        pending += 1;
        continue;
      }

      const before = await deps.store.learnerStates.getSnapshot(
        learnerId,
        decision.learner_state_ref.snapshot_version,
      );
      const masteryBefore = skillMastery(before, decision.target_skill_id);
      const masteryAfter = skillMastery(state, decision.target_skill_id);

      await deps.store.decisions.save({
        ...decision,
        outcome_ref: evaluateDecisionOutcome({
          decision,
          accepted: true,
          masteryBefore,
          masteryAfter,
          newEvidence: relevant,
          now: deps.clock.now(),
          outcomeId: deps.idGenerator('evl'),
        }),
      });
      evaluated += 1;
    }
  }

  return report(
    'evaluate_decision_outcomes',
    'ok',
    evaluated,
    { decisions_evaluated: evaluated, decisions_still_pending: pending },
    deps.clock,
  );
}

/**
 * Online decision-quality metrics (phase 01 §18, phase 05 §16, phase 11 §16).
 *
 * The offline evaluation harness gates a release candidate against a fixed
 * dataset; this is its online counterpart, recomputed periodically from every
 * decision actually recorded across every learner. Same metric definitions
 * (`computeDecisionQualityMetrics`), live data instead of a static dataset —
 * the "online monitoring after release" phase 11 §16 asks for, without adding
 * a new telemetry category.
 */
export async function runDecisionQualityMetrics(deps: JobDependencies): Promise<JobReport> {
  const learners = await deps.store.learnerStates.listLearnerIds();
  const records: DecisionQualityRecord[] = [];

  for (const learnerId of learners) {
    const decisions = await deps.store.decisions.listByLearner(learnerId);
    for (const decision of decisions) {
      records.push({
        decision,
        outcome: decision.outcome_ref,
        prerequisite_respected: !decision.constraints.some(
          (constraint) => constraint.code === 'prerequisite_unmet' && constraint.blocking,
        ),
      });
    }
  }

  const metrics = computeDecisionQualityMetrics(records);
  return report('decision_quality_metrics', 'ok', metrics.decisions, { ...metrics }, deps.clock);
}

/** Cost observability roll-up by dimension (master §22, phase 09 §19). */
export async function runCostAggregation(deps: JobDependencies): Promise<JobReport> {
  const records = await deps.store.costs.listByDimension('learner');
  const total = records.reduce((sum, record) => sum + (record.cost_usd ?? 0), 0);
  const unknown = records.filter((record) => !record.cost_known).length;

  return report('cost_aggregation', 'ok', records.length, {
    records: records.length,
    known_usd: roundTo(total, 6),
    // Reported separately: unknown price is not free.
    unknown_price_records: unknown,
  }, deps.clock);
}

/** Offline regression run before a release (phase 11 §16/§17). */
export async function runEvaluationRun(deps: JobDependencies): Promise<JobReport> {
  if (deps.harness === undefined || deps.datasets === undefined || deps.gate === undefined) {
    return report('evaluation_run', 'skipped', 0, { reason: 'no harness, datasets or gate configured' }, deps.clock);
  }

  const run = await deps.harness.runAll(deps.datasets, deps.gate);
  if (isErr(run)) {
    return report('evaluation_run', 'failed', 0, { error: run.error.code }, deps.clock);
  }

  return report(
    'evaluation_run',
    run.value.decision.decision === 'pass' ? 'ok' : 'failed',
    run.value.results.length,
    {
      gate_id: run.value.decision.gate_id,
      decision: run.value.decision.decision,
      blocking_failures: run.value.decision.blocking_failures,
    },
    deps.clock,
  );
}

/**
 * Data lifecycle sweep — phase 07 §17 (retention, archival, deletion).
 *
 * Deterministic and idempotent: a learner below the inactivity threshold is
 * untouched; an inactive learner past `archive_after_days` is archived once (the
 * closing snapshot is a no-op on the second run); an archived learner past
 * `delete_after_days` is erased once, and the erasure is recorded on the
 * append-only lifecycle log. `dry_run` (the default) reports candidates without
 * touching anything.
 *
 * Erasure is the one operation allowed to remove append-only records (evidence,
 * events). The removed counts live on in the lifecycle log, so the erasure
 * stays auditable after the data is gone (master §P9).
 */
export async function runDataLifecycleScan(deps: JobDependencies): Promise<JobReport> {
  const policy = deps.lifecyclePolicy ?? DEFAULT_LIFECYCLE_POLICY;
  const now = deps.clock.now();
  const learners = await deps.store.learnerStates.listLearnerIds();

  const archiveCandidates: string[] = [];
  const deleteCandidates: string[] = [];

  for (const learnerId of learners) {
    const state = await deps.store.learnerStates.getCurrent(learnerId);
    if (state === undefined) continue;
    const idleDays = (now.getTime() - Date.parse(state.state_updated_at)) / 86_400_000;
    if (state.status === 'archived') {
      if (idleDays >= policy.delete_after_days) deleteCandidates.push(learnerId);
    } else if (idleDays >= policy.archive_after_days) {
      archiveCandidates.push(learnerId);
    }
  }

  const executed: LifecycleActionRecord[] = [];
  let archived = 0;
  let erased = 0;
  const failures: string[] = [];

  if (!policy.dry_run) {
    for (const learnerId of archiveCandidates) {
      const result = await deps.stateService.archiveLearner(learnerId);
      if (isErr(result)) {
        failures.push(`archive ${learnerId}: ${result.error.code}`);
        continue;
      }
      archived += 1;
      executed.push(
        lifecycleRecord(deps, {
          learner_id: learnerId,
          action: 'archive',
          trigger: 'inactivity',
          dry_run: false,
          counts: { state_snapshots: 1 },
        }),
      );
    }

    for (const learnerId of deleteCandidates) {
      try {
        const counts = await deps.store.purgeLearner(learnerId);
        await deps.accounts.purgeLearner(learnerId);
        erased += 1;
        executed.push(
          lifecycleRecord(deps, {
            learner_id: learnerId,
            action: 'delete',
            trigger: 'inactivity',
            dry_run: false,
            counts,
          }),
        );
      } catch (cause) {
        failures.push(`delete ${learnerId}: ${cause instanceof Error ? cause.message : String(cause)}`);
      }
    }

    for (const record of executed) {
      await deps.store.lifecycle.append(record);
      await deps.store.events.append([
        createDomainEvent(
          {
            event_type: record.action === 'delete' ? 'LearnerDataErased' : 'LearnerArchived',
            aggregate_type: 'LearnerState',
            aggregate_id: record.learner_id,
            payload: {
              action: record.action,
              dry_run: record.dry_run,
              counts: record.counts,
              trigger: record.trigger,
            },
            producer: 'lifecycle',
            learner_id: record.learner_id,
            policy_version: policy.policy_version,
          },
          { clock: deps.clock, idGenerator: deps.idGenerator },
        ),
      ]);
    }
  }

  return report('data_lifecycle_scan', failures.length === 0 ? 'ok' : 'failed', learners.length, {
    policy_version: policy.policy_version,
    dry_run: policy.dry_run,
    archive_candidates: archiveCandidates.length,
    delete_candidates: deleteCandidates.length,
    archived,
    erased,
    failures,
  }, deps.clock);
}

/**
 * Workflow recovery sweep — phase 12 §17.
 *
 * Run at worker startup (a deployment is exactly when interrupted workflows
 * accumulate) and on a short interval. The sweep itself decides per instance
 * between leaving it in flight, resuming it, and expiring it; the job only
 * reports the outcome. Absent the sweeper, the job is skipped rather than
 * silently claiming success.
 */
export async function runWorkflowRecovery(deps: JobDependencies): Promise<JobReport> {
  if (deps.workflowRecovery === undefined) {
    return report('workflow_recovery', 'skipped', 0, { reason: 'no recovery sweeper configured' }, deps.clock);
  }

  const sweep = await deps.workflowRecovery.sweep();
  return report(
    'workflow_recovery',
    sweep.failures.length === 0 ? 'ok' : 'failed',
    sweep.scanned,
    {
      scanned: sweep.scanned,
      stale: sweep.stale,
      resumed: sweep.resumed,
      dead_lettered: sweep.dead_lettered,
      skipped_active: sweep.skipped_active,
      reported_only: sweep.reported_only,
      failures: sweep.failures,
    },
    deps.clock,
  );
}

function lifecycleRecord(
  deps: JobDependencies,
  input: {
    readonly learner_id: string;
    readonly action: LifecycleActionRecord['action'];
    readonly trigger: LifecycleActionRecord['trigger'];
    readonly dry_run: boolean;
    readonly counts: Readonly<Record<string, number>>;
  },
): LifecycleActionRecord {
  return {
    action_id: deps.idGenerator('lca'),
    learner_id: input.learner_id,
    action: input.action,
    trigger: input.trigger,
    dry_run: input.dry_run,
    policy_version: (deps.lifecyclePolicy ?? DEFAULT_LIFECYCLE_POLICY).policy_version,
    counts: input.counts,
    executed_at: deps.clock.now().toISOString(),
    provenance: { produced_by: 'lifecycle', producer_version: '0.1.0', method: 'deterministic' },
  };
}

function report(
  job: string,
  status: JobStatus,
  processed: number,
  details: Readonly<Record<string, unknown>>,
  clock: Clock,
): JobReport {
  return { job, status, processed, details, ran_at: clock.now().toISOString() };
}

function skillMastery(
  state: { readonly domains: Record<string, { readonly skills: Record<string, { readonly mastery: number }> }> } | undefined,
  skillId: string,
): number {
  if (state === undefined) return 0;
  for (const domain of Object.values(state.domains)) {
    const skill = domain.skills[skillId];
    if (skill !== undefined) return skill.mastery;
  }
  return 0;
}

/** A learner with no evidence for this long is recorded as inactive. */
export const MISSED_LEARNING_DAYS = 3;

/**
 * Records `LearnerInactivityDetected` for every learner whose newest evidence
 * is older than `MISSED_LEARNING_DAYS` (or who never produced any).
 *
 * It only writes a fact; nothing is sent to the learner (delivery is an owner
 * decision, ADR-0006). Idempotent per learner per UTC day: a second run on the
 * same day finds the record and adds nothing.
 */
export async function runMissedLearningDetection(deps: JobDependencies): Promise<JobReport> {
  const now = deps.clock.now();
  const cutoff = now.getTime() - MISSED_LEARNING_DAYS * 24 * 60 * 60 * 1000;
  const dayStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())).toISOString();
  const learners = await deps.store.learnerStates.listLearnerIds();
  let recorded = 0;

  for (const learnerId of learners) {
    const [latest] = await deps.store.evidence.listByLearner(learnerId, { limit: 1 });
    const lastSeen = latest === undefined ? undefined : latest.observed_at;
    if (lastSeen !== undefined && new Date(lastSeen).getTime() >= cutoff) continue;

    const already = await deps.store.events.read({
      learner_id: learnerId,
      event_type: 'LearnerInactivityDetected',
      since: dayStart,
    });
    if (already.length > 0) continue;

    await deps.store.events.append([
      createDomainEvent(
        {
          event_type: 'LearnerInactivityDetected',
          aggregate_type: 'LearnerState',
          aggregate_id: learnerId,
          payload: { last_evidence_at: lastSeen ?? null, threshold_days: MISSED_LEARNING_DAYS },
          producer: 'worker',
          learner_id: learnerId,
        },
        { clock: deps.clock, idGenerator: deps.idGenerator },
      ),
    ]);
    recorded += 1;
  }

  return report('detect_missed_learning', 'ok', learners.length, { learners: learners.length, recorded }, deps.clock);
}
