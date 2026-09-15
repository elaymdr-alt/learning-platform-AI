import type { TeachingLoopStage } from '@lpa/contracts';
import { lpaError, ok, type Result } from '@lpa/shared-kernel';

/**
 * Teaching loop — phase 03 §17.
 *
 * `Objective → Teach → Practice → Observe → Feedback → Check → Continue/Adapt`
 *
 * The loop is a deterministic state machine. Transitions are validated here, not
 * by an agent, so a teaching flow can never skip evidence capture or jump
 * straight from explanation to completion (master §6).
 */

export type TeachingLoopEvent =
  | 'objective_set'
  | 'lesson_delivered'
  | 'practice_completed'
  | 'evidence_recorded'
  | 'feedback_delivered'
  | 'check_passed'
  | 'check_failed'
  | 'mastery_confirmed'
  | 'objective_changed'
  | 'adaptation_applied'
  | 'abandoned';

export const TEACHING_LOOP_STAGES: readonly TeachingLoopStage[] = [
  'objective',
  'teach',
  'practice',
  'observe',
  'feedback',
  'check',
  'continue',
  'adapt',
  'closed',
];

/** Stages at which the loop may pause without losing durable progress. */
export const CHECKPOINT_STAGES: readonly TeachingLoopStage[] = ['observe', 'check', 'continue', 'adapt'];

const TRANSITIONS: Readonly<Record<TeachingLoopStage, Partial<Record<TeachingLoopEvent, TeachingLoopStage>>>> = {
  objective: { objective_set: 'teach', abandoned: 'closed' },
  teach: { lesson_delivered: 'practice', abandoned: 'closed' },
  practice: { practice_completed: 'observe', abandoned: 'closed' },
  observe: { evidence_recorded: 'feedback', abandoned: 'closed' },
  feedback: { feedback_delivered: 'check', abandoned: 'closed' },
  check: { check_passed: 'continue', check_failed: 'adapt', abandoned: 'closed' },
  // `continue` never closes the loop directly: mastery must be confirmed, which
  // requires evidence to have travelled the full observe path.
  continue: { mastery_confirmed: 'closed', objective_changed: 'objective', abandoned: 'closed' },
  adapt: { adaptation_applied: 'practice', abandoned: 'closed' },
  closed: {},
};

export interface TransitionResult {
  readonly stage: TeachingLoopStage;
  readonly checkpoint_required: boolean;
}

export function nextStage(stage: TeachingLoopStage, event: TeachingLoopEvent): Result<TransitionResult> {
  const target = TRANSITIONS[stage][event];
  if (target === undefined) {
    return {
      ok: false,
      error: lpaError('POLICY_VIOLATION', `event "${event}" is not allowed in stage "${stage}"`, {
        retryable: false,
        details: { allowed_events: Object.keys(TRANSITIONS[stage]) },
      }),
    };
  }
  return ok({ stage: target, checkpoint_required: CHECKPOINT_STAGES.includes(target) });
}

export function isTerminal(stage: TeachingLoopStage): boolean {
  return stage === 'closed';
}

/** Stages that must have produced evidence before the loop can close. */
export function requiresEvidenceBeforeClose(stage: TeachingLoopStage): boolean {
  return stage === 'check' || stage === 'continue';
}
