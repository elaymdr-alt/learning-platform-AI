import { describe, expect, it } from 'vitest';

import { InMemoryEventBus } from '@lpa/events';
import { InMemoryDataStore, UnitOfWork } from '@lpa/persistence';
import { daysBetween, isErr, ok } from '@lpa/shared-kernel';
import {
  FIXTURE_IDS,
  makeEvidence,
  makeLearnerState,
  makeSkillState,
  testDeps,
} from '@lpa/test-support';
import type { LearnerState } from '@lpa/contracts';

import { applyRetentionDecay, estimateState, stateFingerprint } from './estimation.js';
import { LearnerStateService, bootstrapState } from './service.js';

const AT = '2026-09-15T10:00:00.000Z';
const now = () => new Date(AT);

describe('state estimation (phase 04 §16)', () => {
  it('moves mastery toward the observation without ever jumping to certainty', () => {
    const outcome = estimateState({
      state: makeLearnerState(),
      evidence: makeEvidence({
        observations: [
          { outcome: 'correct', score: 1, weight: 1, aspect: 'practical_skill', target_skill_id: FIXTURE_IDS.skill },
        ],
      }),
      now: now(),
    });

    const skill = outcome.changed[0];
    expect(skill?.previous_mastery).toBe(0.35);
    // step = 0.6 / (1 + 0/4) = 0.6 → 0.35 + 0.6 * 0.65
    expect(skill?.mastery).toBeCloseTo(0.74, 4);
    expect(skill?.mastery).toBeLessThan(1);
    expect(skill?.trend).toBe('improving');
    expect(skill?.version).toBe(2);
    expect(outcome.state.snapshot_version).toBe(2);
  });

  it('discounts confidence when the observation disagrees with the estimate', () => {
    const outcome = estimateState({
      state: makeLearnerState(),
      evidence: makeEvidence({
        observations: [
          { outcome: 'incorrect', score: 0, weight: 1, aspect: 'practical_skill', target_skill_id: FIXTURE_IDS.skill },
        ],
      }),
      now: now(),
    });

    // saturate(1, 4) = 0.2, disagreement = 0.35 → 0.2 * 0.65
    expect(outcome.changed[0]?.confidence).toBeCloseTo(0.13, 4);
    expect(outcome.signals.map((signal) => signal.type)).toContain('RegressionDetected');
  });

  it('shrinks the step as evidence accumulates (adaptation half-life)', () => {
    const many: LearnerState = makeLearnerState({
      domains: {
        python: {
          domain_slug: 'python',
          skills: {
            [FIXTURE_IDS.skill]: makeSkillState({ mastery: 0.8, evidence_count: 8, confidence: 0.7 }),
          },
          mastery_projection: 0.8,
          confidence_projection: 0.7,
          active_plan_ref: null,
        },
      },
    });

    const outcome = estimateState({
      state: many,
      evidence: makeEvidence({
        observations: [
          { outcome: 'incorrect', score: 0.2, weight: 1, aspect: 'practical_skill', target_skill_id: FIXTURE_IDS.skill },
        ],
      }),
      now: now(),
    });

    // step = 0.6 / (1 + 8/4) = 0.2 → 0.8 + 0.2 * (0.2 - 0.8) = 0.68
    expect(outcome.changed[0]?.mastery).toBeCloseTo(0.68, 4);
  });

  it('never mutates the input state', () => {
    const state = makeLearnerState();
    const before = JSON.stringify(state);
    estimateState({ state, evidence: makeEvidence(), now: now() });
    expect(JSON.stringify(state)).toBe(before);
  });

  it('records unattributed evidence without inventing skill state', () => {
    const outcome = estimateState({
      state: makeLearnerState(),
      evidence: makeEvidence({
        observations: [{ outcome: 'observed', score: 0.5, weight: 1, aspect: 'knowledge' }],
      }),
      now: now(),
    });
    expect(outcome.unattributed).toBe(true);
    expect(outcome.changed).toHaveLength(0);
    expect(outcome.state.snapshot_version).toBe(1);
  });

  it('exposes a deterministic fingerprint for decision traceability', () => {
    const state = makeLearnerState();
    expect(stateFingerprint(state)).toBe(stateFingerprint(makeLearnerState()));
    expect(stateFingerprint(state)).toContain('1|');
  });
});

describe('retention decay (phase 04 §16)', () => {
  const aged: LearnerState = makeLearnerState({
    domains: {
      python: {
        domain_slug: 'python',
        skills: {
          [FIXTURE_IDS.skill]: makeSkillState({ last_evidence_at: '2026-09-01T10:00:00.000Z', retention_signal: 1 }),
        },
        mastery_projection: 0.35,
        confidence_projection: 0.2,
        active_plan_ref: null,
      },
    },
  });

  it('halves the retention signal after one half-life', () => {
    expect(daysBetween('2026-09-01T10:00:00.000Z', AT)).toBeCloseTo(14, 6);
    const { state, decayed } = applyRetentionDecay(aged, now());
    expect(decayed).toHaveLength(1);
    expect(state.domains.python?.skills[FIXTURE_IDS.skill]?.retention_signal).toBeCloseTo(0.5, 4);
    expect(state.domains.python?.skills[FIXTURE_IDS.skill]?.change_reason).toBe('retention_decay');
  });

  it('is idempotent: repeating the sweep at the same instant changes nothing', () => {
    const first = applyRetentionDecay(aged, now());
    const second = applyRetentionDecay(first.state, now());
    expect(second.decayed).toHaveLength(0);
    expect(second.state).toBe(first.state);
  });
});

describe('learner state service write boundary (master §8)', () => {
  function build() {
    const deps = testDeps(AT);
    const store = new InMemoryDataStore();
    const bus = new InMemoryEventBus();
    const unitOfWork = new UnitOfWork({ store, bus });
    const service = new LearnerStateService({
      store,
      unitOfWork,
      clock: deps.clock,
      idGenerator: deps.idGenerator,
      policyVersion: 'policy@1.0.0',
    });
    return { deps, store, bus, service };
  }

  it('bootstraps state from the first evidence record', () => {
    const state = bootstrapState(makeEvidence(), AT);
    expect(state.snapshot_version).toBe(1);
    expect(state.domains.python?.mastery_projection).toBe(0);
    expect(state.provenance.method).toBe('deterministic');
  });

  it('appends evidence, versions state and emits events after commit', async () => {
    const { store, bus, service } = build();

    const result = await service.ingestEvidence(makeEvidence());
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.snapshot_version).toBe(2);

    expect(await store.evidence.listByLearner(FIXTURE_IDS.learner)).toHaveLength(1);
    expect((await store.learnerStates.getCurrent(FIXTURE_IDS.learner))?.snapshot_version).toBe(2);
    expect(bus.history().map((event) => event.event_type)).toEqual([
      'EvidenceCaptured',
      'LearnerStateUpdated',
      'MasteryChanged',
    ]);
  });

  it('rejects duplicate evidence instead of double-counting state', async () => {
    const { store, service } = build();
    ok(await service.ingestEvidence(makeEvidence()));

    const duplicate = await service.ingestEvidence(makeEvidence());
    expect(isErr(duplicate)).toBe(true);
    if (isErr(duplicate)) expect(duplicate.error.code).toBe('CONFLICT');
    expect((await store.learnerStates.getCurrent(FIXTURE_IDS.learner))?.snapshot_version).toBe(2);
  });

  it('reports a missing learner instead of creating one implicitly', async () => {
    const { service } = build();
    const state = await service.getState(FIXTURE_IDS.learner);
    expect(isErr(state)).toBe(true);
  });

  it('sweeps retention into a new snapshot', async () => {
    const { store, service } = build();
    await service.ingestEvidence(makeEvidence({ observed_at: '2026-09-01T10:00:00.000Z' }));

    const swept = await service.sweepRetention(FIXTURE_IDS.learner);
    expect(swept.ok).toBe(true);
    if (swept.ok) expect(swept.value.decayed).toBe(1);
    expect((await store.learnerStates.getCurrent(FIXTURE_IDS.learner))?.snapshot_version).toBe(3);
  });
});
