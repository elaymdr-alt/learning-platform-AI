import {
  analyseDiagnostic,
  buildExam,
  diagnosticPool,
  isDontKnowChoice,
  toQuestion,
  type DiagnosticAnalysis,
  type DiagnosticItem,
  type DiagnosticQuestion,
} from '@lpa/content';

import type { DiagnosticSession, PersonalStore } from '../coach/store.js';

import { recordDontKnow, recordQuizAnswer } from './mastery-service.js';

/**
 * The comprehensive diagnostic, stored as a session so a half-finished exam survives a restart.
 *
 * Two questions per course, one per chapter: enough to touch all twenty-one courses without turning
 * a placement into an exam marathon, and honest about its own resolution (the analysis reports
 * `confidence` next to every level). Answers are graded on the server and the verdict is withheld
 * until the end — a diagnostic that tells you "right" after each question stops being a diagnostic.
 */

const POOL = diagnosticPool();
const BY_ID = new Map<string, DiagnosticItem>(POOL.map((item) => [item.item_id, item]));
/** 21 courses × 2 questions: the full sitting. */
const PER_COURSE = 2;

export interface DiagnosticView {
  readonly session_id: string;
  readonly questions: readonly DiagnosticQuestion[];
  readonly answered: number;
  readonly total: number;
  readonly done: boolean;
}

function view(session: DiagnosticSession): DiagnosticView {
  const questions = session.item_ids
    .map((id) => BY_ID.get(id))
    .filter((item): item is DiagnosticItem => item !== undefined)
    .map(toQuestion);
  return {
    session_id: session.id,
    questions,
    answered: Object.keys(session.answers).length,
    total: session.item_ids.length,
    done: session.done,
  };
}

export function startDiagnostic(store: PersonalStore, now: Date): DiagnosticView {
  // A different seed per sitting: a retake must not be the same forty-two questions, or the second
  // score measures memory of the exam rather than knowledge of the material.
  const exam = buildExam(POOL, { per_course: PER_COURSE, seed: store.log.diagnostics.length + 1 });
  const session: DiagnosticSession = {
    id: `diag-${store.log.diagnostics.length + 1}`,
    started_at: now.toISOString(),
    finished_at: null,
    item_ids: exam.map((item) => item.item_id),
    answers: {},
    done: false,
  };
  store.log.diagnostics.push(session);
  return view(session);
}

export function getDiagnostic(store: PersonalStore, sessionId: string): DiagnosticView | undefined {
  const session = store.log.diagnostics.find((candidate) => candidate.id === sessionId);
  return session === undefined ? undefined : view(session);
}

/**
 * Writes what the exam proved into the planner's placement table.
 *
 * A correct answer becomes `inferred_known`, never `known`: one question cannot prove a chapter, so
 * the planner is told "probably known, confirm cheaply" (it schedules a short check) instead of
 * skipping the chapter for good. A wrong answer clears any earlier optimistic verdict.
 */
function recordPlacement(store: PersonalStore, session: DiagnosticSession, now: Date): void {
  const at = now.toISOString();
  for (const itemId of session.item_ids) {
    const answer = session.answers[itemId];
    const item = BY_ID.get(itemId);
    if (answer === undefined || item === undefined) continue;
    const verdict = answer.correct ? ('inferred_known' as const) : ('unknown' as const);
    const index = store.log.placed.findIndex((entry) => entry.skill_id === item.skill_id);
    if (index === -1) store.log.placed.push({ skill_id: item.skill_id, verdict, at });
    else store.log.placed[index] = { skill_id: item.skill_id, verdict, at };
  }
}

export type DiagnosticAnswerOutcome =
  | { readonly ok: true; readonly answered: number; readonly total: number; readonly done: boolean }
  | { readonly ok: false; readonly code: 'not_found' | 'not_in_exam' | 'already_answered' | 'bad_choice' | 'finished' };

export function answerDiagnostic(
  store: PersonalStore,
  sessionId: string,
  itemId: string,
  choice: number,
  sure: boolean,
  now: Date,
): DiagnosticAnswerOutcome {
  const session = store.log.diagnostics.find((candidate) => candidate.id === sessionId);
  if (session === undefined) return { ok: false, code: 'not_found' };
  if (session.done) return { ok: false, code: 'finished' };
  if (!session.item_ids.includes(itemId)) return { ok: false, code: 'not_in_exam' };
  if (session.answers[itemId] !== undefined) return { ok: false, code: 'already_answered' };
  const item = BY_ID.get(itemId);
  if (item === undefined) return { ok: false, code: 'not_in_exam' };
  // `choice === options.length` is the "I don't know" option (see `isDontKnowChoice`); anything
  // beyond it is a malformed request, not a fifth answer.
  if (!Number.isInteger(choice) || choice < 0 || choice > item.options.length) return { ok: false, code: 'bad_choice' };

  const dontKnow = isDontKnowChoice(choice, item.options.length);
  const correct = !dontKnow && choice === item.answer_index;
  session.answers = { ...session.answers, [itemId]: { correct, sure, dont_know: dontKnow } };
  // The same evidence a lesson quiz would produce: the diagnostic feeds the model, it does not sit
  // beside it with a score of its own. It also lands in the activity log, so the dossier's "what
  // have I actually done" count includes the exam.
  if (dontKnow) recordDontKnow(store, item.lesson_id, now);
  else recordQuizAnswer(store, item.lesson_id, correct, sure, now);
  store.log.quiz.push({ lesson: item.lesson_id, index: Number(itemId.split('#')[1] ?? 0), correct, at: now.toISOString(), dont_know: dontKnow });

  const answered = Object.keys(session.answers).length;
  if (answered >= session.item_ids.length) {
    session.done = true;
    session.finished_at = now.toISOString();
    recordPlacement(store, session, now);
  }
  return { ok: true, answered, total: session.item_ids.length, done: session.done };
}

export interface DiagnosticResult {
  readonly session_id: string;
  readonly finished_at: string | null;
  readonly done: boolean;
  readonly analysis: DiagnosticAnalysis;
}

function resultOf(session: DiagnosticSession, now: Date): DiagnosticResult {
  const items = session.item_ids.map((id) => BY_ID.get(id)).filter((item): item is DiagnosticItem => item !== undefined);
  const answers = Object.entries(session.answers).map(([itemId, answer]) => ({ item_id: itemId, ...answer }));
  return {
    session_id: session.id,
    finished_at: session.finished_at,
    done: session.done,
    analysis: analyseDiagnostic(answers, items, now),
  };
}

/** The most recent finished sitting, or null when the learner has never taken the exam. */
export function latestDiagnostic(store: PersonalStore, now: Date): DiagnosticResult | null {
  const finished = [...store.log.diagnostics].reverse().find((session) => session.done);
  return finished === undefined ? null : resultOf(finished, now);
}

/** A specific sitting (used right after the last answer), falling back to the latest finished one. */
export function diagnosticResult(store: PersonalStore, now: Date, sessionId?: string): DiagnosticResult | null {
  if (sessionId !== undefined) {
    const session = store.log.diagnostics.find((candidate) => candidate.id === sessionId);
    if (session !== undefined) return resultOf(session, now);
  }
  return latestDiagnostic(store, now);
}
