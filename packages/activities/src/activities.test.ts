import { describe, expect, it } from 'vitest';
import { isErr } from '@lpa/shared-kernel';

import { ACTIVITY_TAXONOMY, activitySpec, selectActivityType, type GapSignals } from './taxonomy.js';
import { CHECKPOINT_STAGES, isTerminal, nextStage } from './teaching-loop.js';

function signals(overrides: Partial<GapSignals> = {}): GapSignals {
  return {
    mastery: 0.5,
    confidence: 0.6,
    evidence_count: 4,
    trend: 'stable',
    retention_signal: 0.9,
    prerequisite_status: 'satisfied',
    repeated_failure_count: 0,
    weakest_aspect: 'practical_skill',
    ...overrides,
  };
}

describe('activity taxonomy (phase 03 §16)', () => {
  it('covers the nine approved activity types with evidence ownership declared', () => {
    expect(ACTIVITY_TAXONOMY).toHaveLength(9);
    expect(ACTIVITY_TAXONOMY.filter((spec) => spec.produces_evidence)).toHaveLength(7);
    expect(activitySpec('explain').produces_evidence).toBe(false);
  });
});

describe('activity selection (phase 03 §16: choose from the gap)', () => {
  it('gathers evidence instead of teaching when the estimate is uncertain', () => {
    const selection = selectActivityType(signals({ evidence_count: 1, confidence: 0.12 }));
    expect(selection.activity_type).toBe('assessment');
    expect(selection.rule_id).toBe('R2.insufficient_evidence');
  });

  it('re-models the solution after repeated failure rather than explaining again', () => {
    const selection = selectActivityType(signals({ trend: 'declining', repeated_failure_count: 3 }));
    expect(selection.activity_type).toBe('worked_example');
    expect(selection.rationale[0]).toMatch(/re-model/);
  });

  it('schedules retrieval practice when retention has decayed', () => {
    expect(selectActivityType(signals({ retention_signal: 0.4 })).activity_type).toBe('retrieval_practice');
  });

  it('withdraws scaffolding only once practical mastery is established', () => {
    expect(selectActivityType(signals({ mastery: 0.75 })).activity_type).toBe('independent_practice');
    expect(selectActivityType(signals({ mastery: 0.3 })).activity_type).toBe('guided_practice');
  });

  it('teaches the foundation when a prerequisite is missing', () => {
    const selection = selectActivityType(signals({ prerequisite_status: 'blocked' }));
    expect(selection.activity_type).toBe('explain');
    expect(selection.rule_id).toBe('R1.prerequisite_blocked');
  });

  it('is deterministic for identical signals', () => {
    expect(selectActivityType(signals())).toEqual(selectActivityType(signals()));
  });
});

describe('teaching loop (phase 03 §17)', () => {
  it('walks the full loop from objective to a confirmed close', () => {
    const events = [
      'objective_set',
      'lesson_delivered',
      'practice_completed',
      'evidence_recorded',
      'feedback_delivered',
      'check_passed',
      'mastery_confirmed',
    ] as const;
    const visited = ['objective'];
    let stage = 'objective' as Parameters<typeof nextStage>[0];

    for (const event of events) {
      const transition = nextStage(stage, event);
      if (!transition.ok) throw new Error(`unexpected rejection at ${stage}/${event}`);
      stage = transition.value.stage;
      visited.push(stage);
    }

    expect(visited).toEqual([
      'objective',
      'teach',
      'practice',
      'observe',
      'feedback',
      'check',
      'continue',
      'closed',
    ]);
    expect(isTerminal(stage)).toBe(true);
  });

  it('marks a failed check for adaptation instead of continuing', () => {
    const transition = nextStage('check', 'check_failed');
    expect(transition.ok).toBe(true);
    if (transition.ok) {
      expect(transition.value.stage).toBe('adapt');
      expect(transition.value.checkpoint_required).toBe(true);
    }
  });

  it('refuses to skip evidence capture', () => {
    const skipped = nextStage('practice', 'evidence_recorded');
    expect(isErr(skipped)).toBe(true);
    if (isErr(skipped)) expect(skipped.error.code).toBe('POLICY_VIOLATION');
  });

  it('refuses to close a loop without confirmation', () => {
    expect(isErr(nextStage('continue', 'check_passed'))).toBe(true);
    expect(isErr(nextStage('closed', 'objective_set'))).toBe(true);
  });

  it('allows abandoning from any non-terminal stage', () => {
    for (const stage of ['objective', 'teach', 'practice', 'observe', 'feedback', 'check', 'continue', 'adapt'] as const) {
      const transition = nextStage(stage, 'abandoned');
      expect(transition.ok).toBe(true);
    }
  });

  it('declares checkpoint stages so a flow can resume after a disconnect', () => {
    expect([...CHECKPOINT_STAGES]).toEqual(['observe', 'check', 'continue', 'adapt']);
  });
});
