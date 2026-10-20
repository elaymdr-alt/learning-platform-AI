import { exerciseById, EXERCISES, type Exercise } from '@lpa/content';
import type { LearningEvidence } from '@lpa/contracts';
import { lpaError, type Result } from '@lpa/shared-kernel';

import { recordLabRun } from '../academy/mastery-service.js';
import { hashCode, materialFor, skillInfo, type CoachDeps } from './context.js';
import type { RunResult } from './runner.js';
import { localDate } from './store.js';
import type { ChatMessage, ExplainGrade, TutorReply } from './tutor.js';

/** The exercise as the learner sees it before solving: no solution. */
export function publicExercise(exercise: Exercise, solved: boolean, attempted: boolean) {
  const { solution: _solution, ...rest } = exercise;
  void _solution;
  return { ...rest, solved, attempted, solution: attempted ? exercise.solution : null };
}

export function listExercises(deps: CoachDeps) {
  const passed = new Set(deps.store.log.attempts.filter((a) => a.passed).map((a) => a.exercise_id));
  const tried = new Set(deps.store.log.attempts.map((a) => a.exercise_id));
  return EXERCISES.map((e) => publicExercise(e, passed.has(e.id), tried.has(e.id)));
}

function evidence(
  deps: CoachDeps,
  learnerId: string,
  skillId: string,
  type: 'practical_task' | 'explanation',
  aspect: 'practical_skill' | 'conceptual_understanding',
  score: number,
  sourceRef: string,
): LearningEvidence | undefined {
  const info = skillInfo(skillId);
  if (info === undefined) return undefined;
  const now = deps.clock.now().toISOString();
  return {
    evidence_id: deps.idGenerator('evd'),
    learner_id: learnerId,
    evidence_type: type,
    target: { domain_slug: info.domain_slug, skill_id: skillId },
    observations: [
      {
        outcome: score >= 0.999 ? 'correct' : score > 0 ? 'partially_correct' : 'incorrect',
        score,
        weight: 1,
        aspect,
        target_skill_id: skillId,
      },
    ],
    observed_at: now,
    source_ref: sourceRef,
    status: 'recorded',
    schema_version: '1.0.0',
    created_at: now,
    provenance: { produced_by: 'coach', producer_version: '0.1.0', method: 'deterministic' },
  } as LearningEvidence;
}

/**
 * Runs the learner's code. A run whose code compiled counts as practical evidence
 * (score = share of tests passed); re-running identical code adds nothing, so
 * mastery reflects distinct attempts, not button presses.
 */
export async function runExercise(
  deps: CoachDeps,
  learnerId: string,
  exerciseId: string,
  code: string,
  hints?: number,
  solutionViewed?: boolean,
): Promise<Result<RunResult & { readonly solution: string | null; readonly evidence_recorded: boolean }>> {
  const exercise = exerciseById(exerciseId);
  if (exercise === undefined) {
    return { ok: false, error: lpaError('NOT_FOUND', `exercise ${exerciseId} not found`, { retryable: false }) };
  }
  const result = await deps.runner(code, exercise.tests, exercise.language ?? 'python');
  const total = exercise.tests.length;
  const passedTests = result.results.filter((r) => r.passed).length;
  const codeHash = hashCode(code);
  const duplicate = deps.store.log.attempts.some((a) => a.exercise_id === exerciseId && a.code_hash === codeHash);

  deps.store.log.attempts.push({
    exercise_id: exerciseId,
    passed: result.passed,
    passed_tests: passedTests,
    total_tests: total,
    code_hash: codeHash,
    at: deps.clock.now().toISOString(),
  });

  recordLabRun(deps.store, { exercise_id: exerciseId, passed: result.passed && result.compile_error === null && !result.timed_out, ...(hints === undefined ? {} : { hints }), ...(solutionViewed === true ? { solution_viewed: true } : {}) }, deps.clock.now());

  let recorded = false;
  if (!duplicate && result.compile_error === null && !result.timed_out) {
    const record = evidence(deps, learnerId, exercise.skill_id, 'practical_task', 'practical_skill', passedTests / total, `exercise:${exerciseId}`);
    if (record !== undefined) {
      const ingested = await deps.stateService.ingestEvidence(record);
      if (!ingested.ok) return ingested;
      recorded = true;
    }
  }
  return { ok: true, value: { ...result, solution: exercise.solution, evidence_recorded: recorded } };
}

export function logStudy(deps: CoachDeps, minutes: number): Result<{ readonly today_minutes: number }> {
  if (!Number.isFinite(minutes) || minutes <= 0 || minutes > 600) {
    return { ok: false, error: lpaError('VALIDATION_FAILED', 'minutes must be between 1 and 600', { retryable: false }) };
  }
  const now = deps.clock.now();
  const date = localDate(now);
  deps.store.log.sessions.push({ date, minutes: Math.round(minutes), at: now.toISOString() });
  const today = deps.store.log.sessions.filter((s) => s.date === date).reduce((sum, s) => sum + s.minutes, 0);
  return { ok: true, value: { today_minutes: today } };
}

export async function chat(deps: CoachDeps, messages: readonly ChatMessage[], skillId: string | null): Promise<TutorReply> {
  return deps.tutor.chat(messages, skillId === null ? null : materialFor(deps, skillId));
}

/** Feynman explain-back: graded understanding becomes conceptual evidence. */
export async function explainBack(
  deps: CoachDeps,
  learnerId: string,
  skillId: string,
  explanation: string,
): Promise<Result<ExplainGrade>> {
  const material = materialFor(deps, skillId);
  if (material === null) {
    return { ok: false, error: lpaError('NOT_FOUND', `no material for skill ${skillId}`, { retryable: false }) };
  }
  if (explanation.trim().length < 20) {
    return { ok: false, error: lpaError('VALIDATION_FAILED', 'explanation is too short', { retryable: false }) };
  }
  const grade = await deps.tutor.gradeExplanation(explanation, material);
  deps.store.log.explains.push({ skill_id: skillId, score: grade.score, source: grade.source, at: deps.clock.now().toISOString() });
  // A keyword-only grade is too weak to move mastery; only a model grade counts as evidence.
  if (grade.source === 'model') {
    const record = evidence(deps, learnerId, skillId, 'explanation', 'conceptual_understanding', grade.score, `explain:${skillId}`);
    if (record !== undefined) {
      const ingested = await deps.stateService.ingestEvidence(record);
      if (!ingested.ok) return ingested;
    }
  }
  return { ok: true, value: grade };
}
