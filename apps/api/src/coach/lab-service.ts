import type { ProviderRegistry } from '@lpa/agent-runtime';
import { ACADEMY_COURSES, allowedConceptsUpTo, lessonLab, skillOfLesson, type LabTask, type LessonLab } from '@lpa/content';
import { lpaError, type Result } from '@lpa/shared-kernel';

import { recordEvidence } from '../academy/mastery-service.js';
import { hashCode, type CoachDeps } from './context.js';
import { LabJudge, type JudgeVerdict } from './lab-judge.js';
import { advance, currentTask, newSession, pickVariant, type LabSession, type SessionStatus } from './lab-session.js';

/** A session as persisted: the engine's state plus the last verdict shown to the learner. */
export type StoredLab = LabSession & { last_verdict?: JudgeVerdict };

/** The task as the learner sees it: no solution, no tests, no keywords. */
export interface PublicTask {
  readonly id: string;
  readonly kind: LabTask['kind'];
  readonly prompt: string;
  readonly language: LabTask['language'] | null;
  readonly starter: string | null;
  /** Ordering tasks: the steps in a fixed shuffled order. */
  readonly items: readonly string[] | null;
  readonly hints: readonly string[];
}

export interface LabView {
  readonly lesson_id: string;
  readonly status: SessionStatus;
  readonly intro: string;
  readonly worked_example: LessonLab['worked_example'];
  readonly task: PublicTask;
  readonly attempt: number;
  readonly max_attempts: 2;
  readonly failed_tasks: number;
  readonly last_verdict: JudgeVerdict | null;
  readonly solution: string | null;
  readonly review_hint: string | null;
}

export const MAX_ANSWER_CHARS = 4000;

/** Used when the wiring supplies no judge: always answers deterministically. */
const NO_MODELS = { resolve: () => ({ ok: false }) } as unknown as ProviderRegistry;

function judgeOf(deps: CoachDeps): LabJudge {
  return deps.judge ?? new LabJudge(NO_MODELS);
}

function lessonText(lessonId: string): string {
  const course = ACADEMY_COURSES.find((c) => lessonId.startsWith(`${c.id}-c`));
  const lesson = course?.chapters.flatMap((ch) => ch.lessons).find((l) => l.id === lessonId);
  return lesson === undefined ? '' : lesson.sections.flatMap((s) => s.paragraphs).join('\n').slice(0, 6000);
}

function allowedConcepts(lab: LessonLab): readonly string[] {
  const course = ACADEMY_COURSES.find((c) => lab.lesson_id.startsWith(`${c.id}-c`));
  const upTo = course === undefined ? [] : allowedConceptsUpTo(course, lab.lesson_id);
  return [...new Set([...upTo, ...lab.allowed_concepts])];
}

function publicTask(task: LabTask): PublicTask {
  const order = task.order;
  return {
    id: task.id,
    kind: task.kind,
    prompt: task.prompt,
    language: task.language ?? null,
    starter: task.starter ?? null,
    items: order === undefined ? null : [...order.slice(1), ...order.slice(0, 1)],
    hints: task.hints,
  };
}

function viewOf(lab: LessonLab, session: StoredLab): LabView {
  const task = currentTask(lab, session);
  const finished = session.status !== 'active';
  return {
    lesson_id: lab.lesson_id,
    status: session.status,
    intro: lab.intro,
    worked_example: lab.worked_example,
    task: publicTask(task),
    attempt: session.attempts_on_task,
    max_attempts: 2,
    failed_tasks: session.failed_tasks,
    last_verdict: session.last_verdict ?? null,
    solution: finished ? task.solution : null,
    review_hint: session.status === 'review_lesson' ? 'این تمرین هنوز جا نیفتاده؛ یک بار دیگر درس را بخوان و بعد دوباره امتحان کن.' : null,
  };
}

function sessionFor(deps: CoachDeps, lessonId: string): StoredLab {
  let session = deps.store.log.labs.find((s) => s.lesson_id === lessonId);
  if (session === undefined) {
    session = newSession(lessonId);
    deps.store.log.labs.push(session);
  }
  return session;
}

const notFound = (lessonId: string) => lpaError('NOT_FOUND', `no lab for lesson ${lessonId}`, { retryable: false });

type LabLookup = (lessonId: string) => LessonLab | undefined;

export function getLab(deps: CoachDeps, lessonId: string, find: LabLookup = lessonLab): Result<LabView> {
  const lab = find(lessonId);
  if (lab === undefined) return { ok: false, error: notFound(lessonId) };
  return { ok: true, value: viewOf(lab, sessionFor(deps, lessonId)) };
}

export function restartLab(deps: CoachDeps, lessonId: string, find: LabLookup = lessonLab): Result<LabView> {
  const lab = find(lessonId);
  if (lab === undefined) return { ok: false, error: notFound(lessonId) };
  const fresh: StoredLab = newSession(lessonId);
  const at = deps.store.log.labs.findIndex((s) => s.lesson_id === lessonId);
  if (at === -1) deps.store.log.labs.push(fresh);
  else deps.store.log.labs[at] = fresh;
  return { ok: true, value: viewOf(lab, fresh) };
}

export async function submitLab(deps: CoachDeps, lessonId: string, answer: string, find: LabLookup = lessonLab): Promise<Result<LabView>> {
  const lab = find(lessonId);
  if (lab === undefined) return { ok: false, error: notFound(lessonId) };
  const text = answer.trim();
  if (text.length === 0 || text.length > MAX_ANSWER_CHARS) {
    return { ok: false, error: lpaError('VALIDATION_FAILED', `answer must be 1..${MAX_ANSWER_CHARS} characters`, { retryable: false }) };
  }
  const session = sessionFor(deps, lessonId);
  if (session.status !== 'active') {
    return { ok: false, error: lpaError('VALIDATION_FAILED', 'this lab session is finished; restart it first', { retryable: false }) };
  }
  const task = currentTask(lab, session);
  const answerHash = hashCode(text);
  const last = session.history[session.history.length - 1];
  if (last !== undefined && last.answer_hash === answerHash && JSON.stringify(last.task) === JSON.stringify(session.task)) {
    return { ok: true, value: viewOf(lab, session) };
  }

  const run = task.kind === 'code' ? await deps.runner(text, task.tests, task.language ?? 'python') : null;
  const judge = judgeOf(deps);
  const verdict = await judge.judge({ task, answer: text, run, allowed_concepts: allowedConcepts(lab), lesson_text: lessonText(lessonId), attempt: session.attempts_on_task + 1 });
  const now = deps.clock.now();
  const attempt = { task: session.task, answer_hash: answerHash, understood: verdict.understood, score: verdict.score, at: now.toISOString() };

  const { session: advanced, step } = advance(session, verdict.understood, verdict.source === 'model');
  const next: StoredLab = { ...advanced, history: [...session.history, attempt], last_verdict: verdict };
  if (step === 'next_variant') {
    const pick = pickVariant(lab, session, verdict.gaps);
    if (pick !== undefined) {
      next.task = { kind: 'variant', index: pick };
      next.used_variants = [...session.used_variants, pick];
    }
  }
  if (step === 'generate') {
    const generated = await judge.generateTask({ lab, gaps: verdict.gaps, lesson_text: lessonText(lessonId), n: session.generated.length });
    if (generated === undefined) {
      next.status = 'review_lesson';
      next.task = session.task;
    }
    else next.generated = [...session.generated, generated];
  }

  const skill = skillOfLesson(lessonId);
  if (skill !== undefined) {
    if (step === 'done') recordEvidence(deps.store, skill, { kind: 'lab', passed: true, hints: session.attempts_on_task }, now);
    else if (session.history.length === 0) recordEvidence(deps.store, skill, { kind: 'lab', passed: false }, now);
  }

  const index = deps.store.log.labs.findIndex((s) => s.lesson_id === lessonId);
  deps.store.log.labs[index] = next;
  return { ok: true, value: viewOf(lab, next) };
}
