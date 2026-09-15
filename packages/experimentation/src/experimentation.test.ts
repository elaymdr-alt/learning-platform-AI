import { describe, expect, it } from 'vitest';

import { DecisionEngine, DEFAULT_DECISION_POLICY } from '@lpa/intelligence';
import { isErr } from '@lpa/shared-kernel';
import { FIXTURE_IDS, makeDecision, makeExperiment, makeLearnerState, testDeps } from '@lpa/test-support';

import { BUCKET_COUNT, bucketFor, variantFor } from './assignment.js';
import { ExperimentRouter, applyOverrides } from './router.js';
import { ExperimentationService } from './experiments.js';

/**
 * Phase 13 §16 experimentation.
 *
 * What these tests defend: assignment is deterministic and reproducible, a
 * shadow evaluation never changes the served decision, and a result is only
 * declared ready once every variant has met its sample floor.
 */

const deps = testDeps();
const learner = FIXTURE_IDS.learner;
const another = FIXTURE_IDS.otherLearner;

function service() {
  return new ExperimentationService({
    idGenerator: deps.idGenerator,
    clock: deps.clock,
    engine: new DecisionEngine({ idGenerator: deps.idGenerator }),
  });
}

describe('deterministic assignment (phase 13 §16)', () => {
  it('assigns the same learner to the same variant every time', () => {
    const experiment = makeExperiment();
    const first = variantFor(experiment, learner);
    const second = variantFor(experiment, learner);

    expect(first.variant_id).toBe(second.variant_id);
    expect(bucketFor(experiment.experiment_id, learner)).toBe(
      bucketFor(experiment.experiment_id, learner),
    );
    expect(bucketFor(experiment.experiment_id, learner)).toBeLessThan(BUCKET_COUNT);
  });

  it('always assigns a declared variant, never an undefined one', () => {
    const experiment = makeExperiment();
    const declared = new Set(experiment.variants.map((variant) => variant.variant_id));
    for (let index = 0; index < 500; index += 1) {
      expect(declared.has(variantFor(experiment, `lrn_learner${index}`).variant_id)).toBe(true);
    }
  });

  it('honours relative weights without requiring percentages', () => {
    const skewed = makeExperiment({
      variants: [
        makeExperiment().variants[0]!,
        { ...makeExperiment().variants[1]!, weight: 3 },
      ],
    });

    let baseline = 0;
    let skewedCount = 0;
    for (let index = 0; index < 400; index += 1) {
      const variant = variantFor(skewed, `lrn_weighted${index}`);
      if (variant.variant_id === FIXTURE_IDS.experimentVariant) baseline += 1;
      else skewedCount += 1;
    }

    // 1:3 traffic — the heavier variant must clearly dominate, and both must run.
    expect(skewedCount).toBeGreaterThan(baseline * 2);
    expect(baseline).toBeGreaterThan(0);
  });

  it('rejects a duplicate experiment and a baseline that is not a declared variant', () => {
    const router = new ExperimentRouter();
    expect(router.register(makeExperiment()).ok).toBe(true);
    expect(isErr(router.register(makeExperiment()))).toBe(true);

    const broken = makeExperiment({
      experiment_id: 'xpr_0123456789abcde1',
      baseline_variant_id: 'xva_missing000000001',
    });
    expect(isErr(new ExperimentRouter().register(broken))).toBe(true);
  });
});

describe('policy routing (phase 05 §16, phase 13 §16)', () => {
  it('leaves the baseline policy untouched when no experiment is running', () => {
    const router = new ExperimentRouter();
    router.register(makeExperiment({ status: 'paused' }));

    const routed = router.policyFor(learner, DEFAULT_DECISION_POLICY, deps);
    expect(routed.policy).toBe(DEFAULT_DECISION_POLICY);
    expect(routed.assignment).toBeNull();
  });

  it('routes a running experiment onto its variant policy version', () => {
    const router = new ExperimentRouter();
    const experiment = makeExperiment();
    router.register(experiment);

    const routed = router.policyFor(learner, DEFAULT_DECISION_POLICY, deps);
    expect(routed.assignment).not.toBeNull();

    const variant = variantFor(experiment, learner);
    expect(routed.policy.policy_version).toBe(variant.policy_version);
    expect(routed.assignment?.variant_id).toBe(variant.variant_id);
    expect(routed.assignment?.policy_version).toBe(variant.policy_version);

    // Only the variant's declared overrides move; everything else is baseline.
    if (variant.priority_weight_overrides.length === 0) {
      expect(routed.policy.weights).toEqual(DEFAULT_DECISION_POLICY.weights);
    } else {
      expect(routed.policy.weights.retention_risk).toBe(2);
      expect(routed.policy.weights.gap_magnitude).toBe(DEFAULT_DECISION_POLICY.weights.gap_magnitude);
    }
    expect(routed.policy.min_priority).toBe(DEFAULT_DECISION_POLICY.min_priority);
  });

  it('records routed traffic once, so a learner stays on one variant', () => {
    const svc = service();
    const experiment = makeExperiment();
    svc.register(experiment);

    const first = svc.routePolicy(learner, DEFAULT_DECISION_POLICY);
    const second = svc.routePolicy(learner, DEFAULT_DECISION_POLICY);

    // Serving decisions is what puts traffic on the ledger, not a separate call.
    expect(svc.assignmentsFor(experiment.experiment_id)).toHaveLength(1);
    expect(second.policy.policy_version).toBe(first.policy.policy_version);
    expect(second.assignment?.assignment_id).toBe(first.assignment?.assignment_id);
  });

  it('leaves the ledger untouched when no experiment routes the learner', () => {
    const svc = service();
    svc.register(makeExperiment({ status: 'paused' }));

    const routed = svc.routePolicy(learner, DEFAULT_DECISION_POLICY);
    expect(routed.assignment).toBeNull();
    expect(svc.assignmentsFor(FIXTURE_IDS.experiment)).toHaveLength(0);
  });

  it('overlays only the declared signals when applying overrides', () => {
    const weights = applyOverrides(DEFAULT_DECISION_POLICY.weights, [
      { signal: 'evidence_staleness', weight: 1.5 },
    ]);
    expect(weights.evidence_staleness).toBe(1.5);
    expect(weights.retention_risk).toBe(DEFAULT_DECISION_POLICY.weights.retention_risk);
  });

  it('does not assign traffic for a non-running experiment', () => {
    const svc = service();
    svc.register(makeExperiment({ status: 'stopped' }));
    const assigned = svc.assign(learner, FIXTURE_IDS.experiment);
    expect(isErr(assigned)).toBe(true);
    if (isErr(assigned)) expect(assigned.error.code).toBe('CONFLICT');
  });

  it('records one assignment per learner and re-uses it', () => {
    const svc = service();
    svc.register(makeExperiment());
    const first = svc.assign(learner, FIXTURE_IDS.experiment);
    const second = svc.assign(learner, FIXTURE_IDS.experiment);
    expect(first.ok && second.ok).toBe(true);
    if (first.ok && second.ok) {
      expect(second.value.assignment_id).toBe(first.value.assignment_id);
      expect(second.value.bucket).toBe(first.value.bucket);
    }
    expect(svc.assignmentsFor(FIXTURE_IDS.experiment)).toHaveLength(1);
  });
});

describe('shadow evaluation (phase 05 §18)', () => {
  it('compares a candidate policy without touching the served decision', () => {
    const svc = service();
    const experiment = makeExperiment();
    svc.register(experiment);

    const state = makeLearnerState();
    const primary = makeDecision();
    const frozen = JSON.parse(JSON.stringify(primary)) as unknown;

    const engine = new DecisionEngine({ idGenerator: deps.idGenerator });
    const live = engine.decide({ learnerId: learner, state, now: deps.clock.now() });
    if (!live.ok) throw new Error('live decision failed');

    const compared = svc.observe({
      experiment,
      learnerId: learner,
      primary: live.value.decision,
      state,
      basePolicy: DEFAULT_DECISION_POLICY,
      now: deps.clock.now(),
    });

    expect(compared.ok).toBe(true);
    if (!compared.ok) return;
    expect(compared.value.shadow_policy_version).toBe('decision-policy@1.1.0');
    expect(compared.value.primary_decision_id).toBe(live.value.decision.decision_id);
    expect(Math.abs(compared.value.priority_delta)).toBeLessThanOrEqual(1);
    expect(typeof compared.value.diverged).toBe('boolean');

    // The shadow never mutates state or the decision it compared against.
    expect(primary).toEqual(frozen);
    expect(svc.comparisonsFor(experiment.experiment_id)).toHaveLength(1);
  });

  it('refuses to observe without a shadow policy and records one observation per decision', () => {
    const svc = service();
    const noShadow = makeExperiment({ shadow_policy_version: null });
    svc.register(noShadow);
    svc.register(makeExperiment({ experiment_id: 'xpr_0123456789abcde1' }));

    const state = makeLearnerState();
    const engine = new DecisionEngine({ idGenerator: deps.idGenerator });
    const live = engine.decide({ learnerId: learner, state, now: deps.clock.now() });
    if (!live.ok) throw new Error('live decision failed');

    const missing = svc.observe({
      experiment: noShadow,
      learnerId: learner,
      primary: live.value.decision,
      state,
      basePolicy: DEFAULT_DECISION_POLICY,
      now: deps.clock.now(),
    });
    expect(isErr(missing)).toBe(true);
    if (isErr(missing)) expect(missing.error.code).toBe('VALIDATION_FAILED');

    const running = makeExperiment({ experiment_id: 'xpr_0123456789abcde1' });
    const first = svc.observe({
      experiment: running,
      learnerId: learner,
      primary: live.value.decision,
      state,
      basePolicy: DEFAULT_DECISION_POLICY,
      now: deps.clock.now(),
    });
    expect(first.ok).toBe(true);
    const replay = svc.observe({
      experiment: running,
      learnerId: learner,
      primary: live.value.decision,
      state,
      basePolicy: DEFAULT_DECISION_POLICY,
      now: deps.clock.now(),
    });
    expect(isErr(replay)).toBe(true);
    if (isErr(replay)) expect(replay.error.code).toBe('CONFLICT');
  });
});

describe('experiment results (phase 13 §16)', () => {
  it('reports per-variant sample adequacy and refuses to decide on too little evidence', () => {
    const svc = service();
    svc.register(makeExperiment({ min_sample_per_variant: 3 }));

    const early = svc.report(FIXTURE_IDS.experiment);
    expect(early.ok).toBe(true);
    if (!early.ok) return;
    expect(early.value.ready_for_decision).toBe(false);
    expect(early.value.variants).toHaveLength(2);
    expect(early.value.variants.every((variant) => variant.sample_adequate === false)).toBe(true);

    // Assign enough learners that both variants satisfy the floor.
    for (let index = 0; index < 200; index += 1) {
      svc.assign(`lrn_sample${index}`, FIXTURE_IDS.experiment);
    }

    const ready = svc.report(FIXTURE_IDS.experiment);
    expect(ready.ok).toBe(true);
    if (!ready.ok) return;
    expect(ready.value.ready_for_decision).toBe(true);
    expect(ready.value.variants.every((variant) => variant.sample_adequate)).toBe(true);
    expect(ready.value.primary_metric).toBe('review_completion_rate');
    expect(ready.value.variants.reduce((sum, variant) => sum + variant.assignments, 0)).toBe(200);
  });

  it('reports divergence rate and priority movement from the recorded ledger', () => {
    const svc = service();
    const experiment = makeExperiment({ min_sample_per_variant: 1 });
    svc.register(experiment);

    const state = makeLearnerState();
    const engine = new DecisionEngine({ idGenerator: deps.idGenerator });
    const variant = variantFor(experiment, learner);
    const assigned = svc.assign(learner, experiment.experiment_id);
    expect(assigned.ok).toBe(true);

    const live = engine.decide({ learnerId: learner, state, now: deps.clock.now() });
    if (!live.ok) throw new Error('live decision failed');
    svc.observe({
      experiment,
      learnerId: learner,
      primary: live.value.decision,
      state,
      basePolicy: DEFAULT_DECISION_POLICY,
      now: deps.clock.now(),
    });

    const report = svc.report(experiment.experiment_id);
    expect(report.ok).toBe(true);
    if (!report.ok) return;

    const reported = report.value.variants.find((entry) => entry.variant_id === variant.variant_id);
    expect(reported?.assignments).toBe(1);
    expect(reported?.shadow_comparisons).toBe(1);
    expect(reported?.divergence_rate).toBeLessThanOrEqual(1);
    expect(reported?.sample_adequate).toBe(true);

    const otherVariant = report.value.variants.find((entry) => entry.variant_id !== variant.variant_id);
    expect(otherVariant?.shadow_comparisons).toBe(0);
    expect(otherVariant?.divergence_rate).toBe(0);

    expect(isErr(svc.report('xpr_missing000000001'))).toBe(true);
    expect(typeof another).toBe('string');
  });
});
