import { describe, expect, it } from 'vitest';

import { DecisionEngine } from '@lpa/intelligence';
import { isErr } from '@lpa/shared-kernel';
import type { DataLifecyclePolicy } from '@lpa/contracts';
import { FIXTURE_IDS, makeEvidence, makeLearnerState, makeWorkflowInstance } from '@lpa/test-support';

import { buildJobs, runCostAggregation, runDataLifecycleScan, runDecisionOutcomeEvaluation, runDecisionQualityMetrics, runEvaluationRun, runMissedLearningDetection, runRetentionScan, runWorkflowRecovery, type JobDependencies } from './jobs.js';
import { composeWorker } from './wiring.js';

/**
 * Background job tests.
 *
 * The retention and outcome jobs are the "observe" half of the learning loop, so
 * they are tested against real canonical state rather than stubs.
 */

const AGED_EVIDENCE = '2026-07-01T10:00:00.000Z';

async function deps(lifecyclePolicy?: DataLifecyclePolicy): Promise<JobDependencies> {
  const composed = await composeWorker(
    { LPA_LOG_LEVEL: 'error' },
    lifecyclePolicy === undefined ? {} : { lifecyclePolicy },
  );
  if (isErr(composed)) throw new Error('worker composition failed');
  return composed.value.deps;
}

describe('retention_scan job (phase 04 §16)', () => {
  it('decays retention from real canonical state and is idempotent', async () => {
    const jobDeps = await deps();
    const ingested = await jobDeps.stateService.ingestEvidence(makeEvidence({ observed_at: AGED_EVIDENCE }));
    expect(ingested.ok).toBe(true);

    const first = await runRetentionScan(jobDeps);
    expect(first.status).toBe('ok');
    expect(first.processed).toBe(1);
    expect(first.details['skills_decayed']).toBe(1);

    const current = await jobDeps.store.learnerStates.getCurrent(FIXTURE_IDS.learner);
    expect(current?.domains.python?.skills[FIXTURE_IDS.skill]?.retention_signal).toBeLessThan(0.5);

    // A second sweep at the same instant must not compound the decay.
    const second = await runRetentionScan(jobDeps);
    expect(second.details['skills_decayed']).toBe(0);
  });
});

describe('evaluate_decision_outcomes job (phase 01 §18)', () => {
  it('measures the outcome of a decision once new evidence exists', async () => {
    const jobDeps = await deps();
    await jobDeps.stateService.ingestEvidence(makeEvidence({ observed_at: AGED_EVIDENCE }));

    const state = await jobDeps.store.learnerStates.getCurrent(FIXTURE_IDS.learner);
    if (state === undefined) throw new Error('state missing');

    const engine = new DecisionEngine({ idGenerator: jobDeps.idGenerator });
    const decided = engine.decide({ learnerId: FIXTURE_IDS.learner, state, now: jobDeps.clock.now() });
    if (!decided.ok) throw new Error('decision failed');
    await jobDeps.store.decisions.save(decided.value.decision);

    // Nothing new yet: the decision must stay pending rather than be scored on
    // the evidence that produced it.
    const pending = await runDecisionOutcomeEvaluation(jobDeps);
    expect(pending.details['decisions_still_pending']).toBe(1);
    expect(pending.details['decisions_evaluated']).toBe(0);

    const newerEvidence = makeEvidence({
      evidence_id: 'evd_0123456789abcde9',
      observed_at: new Date(Date.now() + 60_000).toISOString(),
    });
    await jobDeps.stateService.ingestEvidence(newerEvidence);

    const evaluated = await runDecisionOutcomeEvaluation(jobDeps);
    expect(evaluated.details['decisions_evaluated']).toBe(1);

    const stored = await jobDeps.store.decisions.get(decided.value.decision.decision_id);
    expect(stored?.outcome_ref).not.toBeNull();
    expect(stored?.outcome_ref?.accepted).toBe(true);
    expect(stored?.outcome_ref?.evidence_refs).toContain(newerEvidence.evidence_id);
  });
});

describe('decision_quality_metrics job (phase 01 §18, phase 11 §16, MT-E4-08)', () => {
  it('computes the same quality metrics online, from every recorded decision', async () => {
    const jobDeps = await deps();
    await jobDeps.stateService.ingestEvidence(makeEvidence({ observed_at: AGED_EVIDENCE }));

    const state = await jobDeps.store.learnerStates.getCurrent(FIXTURE_IDS.learner);
    if (state === undefined) throw new Error('state missing');

    const engine = new DecisionEngine({ idGenerator: jobDeps.idGenerator });
    const decided = engine.decide({ learnerId: FIXTURE_IDS.learner, state, now: jobDeps.clock.now() });
    if (!decided.ok) throw new Error('decision failed');
    await jobDeps.store.decisions.save(decided.value.decision);

    const beforeOutcome = await runDecisionQualityMetrics(jobDeps);
    expect(beforeOutcome.status).toBe('ok');
    expect(beforeOutcome.details['decisions']).toBe(1);
    expect(beforeOutcome.details['evaluated']).toBe(0);
    expect(beforeOutcome.details['acceptance_rate']).toBeNull();

    const newerEvidence = makeEvidence({
      evidence_id: 'evd_0123456789abcde9',
      observed_at: new Date(Date.now() + 60_000).toISOString(),
    });
    await jobDeps.stateService.ingestEvidence(newerEvidence);
    await runDecisionOutcomeEvaluation(jobDeps);

    const afterOutcome = await runDecisionQualityMetrics(jobDeps);
    expect(afterOutcome.details['decisions']).toBe(1);
    expect(afterOutcome.details['evaluated']).toBe(1);
    expect(afterOutcome.details['acceptance_rate']).toBe(1);
    expect(afterOutcome.details['prerequisite_violation_rate']).toBe(0);
  });
});

describe('cost_aggregation job (master §22)', () => {
  it('reports known spend and unknown-price records separately', async () => {
    const jobDeps = await deps();
    await jobDeps.store.costs.append({
      record_id: 'cst_known',
      dimension: 'learner',
      dimension_value: FIXTURE_IDS.learner,
      provider: 'stub',
      service: 'model',
      units: 10,
      unit_name: 'output_tokens',
      cost_usd: 0,
      cost_known: true,
      occurred_at: '2026-09-15T10:00:00.000Z',
      trace_id: null,
      workflow_id: null,
      agent_id: null,
    });

    const report = await runCostAggregation(jobDeps);
    expect(report.details['records']).toBe(1);
    expect(report.details['unknown_price_records']).toBe(0);
  });
});

describe('evaluation_run job (phase 11)', () => {
  it('passes the release gate against the reference datasets', async () => {
    const jobDeps = await deps();
    const report = await runEvaluationRun(jobDeps);

    expect(report.status).toBe('ok');
    expect(report.processed).toBe(7);
    expect(report.details['decision']).toBe('pass');
  });
});

describe('data_lifecycle_scan job (phase 07 §17)', () => {
  const IDLE_SINCE = '2020-01-01T10:00:00.000Z';

  function policy(overrides: Partial<{ archive_after_days: number; delete_after_days: number; dry_run: boolean }> = {}) {
    return {
      policy_version: 'lifecycle-policy@1.0.0',
      archive_after_days: 365,
      delete_after_days: 100_000,
      dry_run: true,
      ...overrides,
    } as const;
  }

  it('is a dry run by default and reports candidates without writing', async () => {
    const jobDeps = await deps(policy());
    await jobDeps.store.learnerStates.saveSnapshot(
      makeLearnerState({ state_updated_at: IDLE_SINCE, snapshot_version: 1 }),
    );

    const report = await runDataLifecycleScan(jobDeps);

    expect(report.details['dry_run']).toBe(true);
    expect(report.details['archive_candidates']).toBe(1);
    expect(report.details['archived']).toBe(0);
    expect((await jobDeps.store.learnerStates.getCurrent(FIXTURE_IDS.learner))?.status).toBe('active');
    expect(await jobDeps.store.lifecycle.count()).toBe(0);
  });

  it('archives an inactive learner once and is idempotent on re-runs', async () => {
    const jobDeps = await deps(policy({ dry_run: false }));
    await jobDeps.store.learnerStates.saveSnapshot(
      makeLearnerState({ state_updated_at: IDLE_SINCE, snapshot_version: 1 }),
    );

    const first = await runDataLifecycleScan(jobDeps);
    expect(first.details['archived']).toBe(1);
    const archived = await jobDeps.store.learnerStates.getCurrent(FIXTURE_IDS.learner);
    expect(archived?.status).toBe('archived');
    expect(archived?.snapshot_version).toBe(2);
    expect(await jobDeps.store.lifecycle.count()).toBe(1);

    // Second run: already archived, still inside the deletion window → no-op.
    const second = await runDataLifecycleScan(jobDeps);
    expect(second.details['archived']).toBe(0);
    expect(second.details['delete_candidates']).toBe(0);
    expect(await jobDeps.store.lifecycle.count()).toBe(1);
  });

  it('erases a long-archived learner, records it, and keeps the log', async () => {
    const jobDeps = await deps(policy({ dry_run: false, delete_after_days: 730 }));
    await jobDeps.stateService.ingestEvidence(makeEvidence({ observed_at: IDLE_SINCE }));
    const beforeEvents = await jobDeps.store.events.count();
    expect(beforeEvents).toBeGreaterThan(0);

    // Age the state so the learner is far past the deletion window.
    const current = await jobDeps.store.learnerStates.getCurrent(FIXTURE_IDS.learner);
    if (current === undefined) throw new Error('state missing');
    await jobDeps.store.learnerStates.saveSnapshot({
      ...current,
      status: 'archived',
      snapshot_version: current.snapshot_version + 1,
      state_updated_at: IDLE_SINCE,
    });

    const report = await runDataLifecycleScan(jobDeps);
    expect(report.details['erased']).toBe(1);

    // Everything learner-scoped is gone…
    expect(await jobDeps.store.learnerStates.getCurrent(FIXTURE_IDS.learner)).toBeUndefined();
    expect(await jobDeps.store.evidence.listByLearner(FIXTURE_IDS.learner)).toHaveLength(0);

    // …but the erasure is recorded on the append-only log and as a domain event.
    expect(await jobDeps.store.lifecycle.count()).toBe(1);
    const records = await jobDeps.store.lifecycle.listByLearner(FIXTURE_IDS.learner);
    expect(records[0]?.action).toBe('delete');
    expect(records[0]?.counts['evidence']).toBe(1);
    const events = await jobDeps.store.events.read({ learner_id: FIXTURE_IDS.learner });
    expect(events.map((event) => event.event_type)).toEqual(['LearnerDataErased']);
  });

  it('erases the identity rows (account, credential, session, profile) with the learner', async () => {
    const jobDeps = await deps(policy({ dry_run: false, delete_after_days: 730 }));
    await jobDeps.stateService.ingestEvidence(makeEvidence({ observed_at: IDLE_SINCE }));

    // A real signup leaves four identity rows: a `usr_…` account with its
    // credential and live session, plus the `lrn_…` profile that links them.
    // The identity-purge bug deleted with `user_id = <learnerId>`, so the
    // three account rows all survived "erasure".
    const userId = 'usr_lifecycle0001';
    await jobDeps.accounts.users.create({
      user_id: userId,
      email: 'lifecycle@example.com',
      display_name: 'Lifecycle',
      status: 'active',
      created_at: IDLE_SINCE,
    });
    await jobDeps.accounts.credentials.set({
      user_id: userId,
      password_hash: 'hash',
      password_updated_at: IDLE_SINCE,
    });
    await jobDeps.accounts.sessions.create({
      session_id: 'ath_lifecycle000001',
      user_id: userId,
      issued_at: IDLE_SINCE,
      expires_at: '2020-10-01T00:00:00.000Z',
      revoked_at: null,
    });
    await jobDeps.accounts.learnerProfiles.create({
      learner_id: FIXTURE_IDS.learner,
      user_id: userId,
      timezone: 'UTC',
      preferences: {},
      status: 'active',
      created_at: IDLE_SINCE,
    });

    // Age the state so the learner is far past the deletion window.
    const current = await jobDeps.store.learnerStates.getCurrent(FIXTURE_IDS.learner);
    if (current === undefined) throw new Error('state missing');
    await jobDeps.store.learnerStates.saveSnapshot({
      ...current,
      status: 'archived',
      snapshot_version: current.snapshot_version + 1,
      state_updated_at: IDLE_SINCE,
    });

    const report = await runDataLifecycleScan(jobDeps);
    expect(report.details['erased']).toBe(1);

    // Learning plane is purged…
    expect(await jobDeps.store.learnerStates.getCurrent(FIXTURE_IDS.learner)).toBeUndefined();
    expect(await jobDeps.store.evidence.listByLearner(FIXTURE_IDS.learner)).toHaveLength(0);

    // …and so is the identity plane: all four rows gone, email index included.
    expect(await jobDeps.accounts.learnerProfiles.getById(FIXTURE_IDS.learner)).toBeUndefined();
    expect(await jobDeps.accounts.users.getById(userId)).toBeUndefined();
    expect(await jobDeps.accounts.users.getByEmail('lifecycle@example.com')).toBeUndefined();
    expect(await jobDeps.accounts.credentials.getByUserId(userId)).toBeUndefined();
    expect(await jobDeps.accounts.sessions.getById('ath_lifecycle000001')).toBeUndefined();
  });
});

describe('workflow_recovery job (phase 12 §17)', () => {
  function minutesAgo(minutes: number): string {
    return new Date(Date.now() - minutes * 60_000).toISOString();
  }

  it('is skipped when no recovery sweeper is configured', async () => {
    const jobDeps = await deps();
    const report = await runWorkflowRecovery({ ...jobDeps, workflowRecovery: undefined });
    expect(report.status).toBe('skipped');
    expect(report.details['reason']).toBe('no recovery sweeper configured');
  });

  it('leaves an in-flight workflow alone and reports a stale one it cannot resume', async () => {
    const jobDeps = await deps();
    await jobDeps.store.workflows.save(
      makeWorkflowInstance({ workflow_id: 'wfl_inflight000001', updated_at: minutesAgo(1), completion_status: 'running' }),
    );
    await jobDeps.store.workflows.save(
      makeWorkflowInstance({ workflow_id: 'wfl_stale000000001', updated_at: minutesAgo(30), completion_status: 'running' }),
    );

    const report = await runWorkflowRecovery(jobDeps);
    expect(report.status).toBe('ok');
    expect(report.processed).toBe(2);
    expect(report.details['skipped_active']).toBe(1);
    // No step handler registry is registered in the worker yet, so recovery is
    // report-only rather than resuming into an unhandled step.
    expect(report.details['reported_only']).toBe(1);
    expect((await jobDeps.store.workflows.get('wfl_stale000000001'))?.completion_status).toBe('running');
  });

  it('expires a workflow stuck past the recovery window and clears the incomplete index', async () => {
    const jobDeps = await deps();
    await jobDeps.store.workflows.save(
      makeWorkflowInstance({ workflow_id: 'wfl_zombie00000001', updated_at: minutesAgo(25 * 60), completion_status: 'running' }),
    );

    const report = await runWorkflowRecovery(jobDeps);
    expect(report.details['dead_lettered']).toBe(1);
    expect(await jobDeps.store.workflows.listIncomplete()).toHaveLength(0);

    // Idempotent: nothing incomplete remains, so a re-run does no work.
    const second = await runWorkflowRecovery(jobDeps);
    expect(second.processed).toBe(0);
    expect(second.details['dead_lettered']).toBe(0);
  });
});

describe('detect_missed_learning job', () => {
  it('records inactivity once per day for a learner with old evidence', async () => {
    const jobDeps = await deps();
    await jobDeps.stateService.ingestEvidence(makeEvidence({ observed_at: AGED_EVIDENCE }));

    const first = await runMissedLearningDetection(jobDeps);
    expect(first.details['recorded']).toBe(1);
    const second = await runMissedLearningDetection(jobDeps);
    expect(second.details['recorded']).toBe(0);

    const events = await jobDeps.store.events.read({ event_type: 'LearnerInactivityDetected' });
    expect(events).toHaveLength(1);
  });

  it('records nothing for a learner who studied today', async () => {
    const jobDeps = await deps();
    await jobDeps.stateService.ingestEvidence(makeEvidence({ observed_at: jobDeps.clock.now().toISOString() }));
    const run = await runMissedLearningDetection(jobDeps);
    expect(run.details['recorded']).toBe(0);
  });
});

describe('job scheduling surface', () => {
  it('exposes the scheduled jobs with named reports', async () => {
    const jobDeps = await deps();
    const jobs = buildJobs(jobDeps);
    expect(jobs.map((job) => job.name)).toEqual([
      'retention_scan',
      'evaluate_decision_outcomes',
      'cost_aggregation',
      'evaluation_run',
      'decision_quality_metrics',
      'data_lifecycle_scan',
      'detect_missed_learning',
      'workflow_recovery',
    ]);

    const report = await jobs[2]?.run();
    expect(report?.job).toBe('cost_aggregation');
    expect(report?.ran_at).toMatch(/^\d{4}-\d{2}-\d{2}T/);

    // The recovery sweep is a real scheduled job, not a declaration.
    const recovery = await jobs[7]?.run();
    expect(recovery?.job).toBe('workflow_recovery');
    expect(recovery?.status).toBe('ok');
  });
});
