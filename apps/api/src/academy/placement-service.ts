import {
  isDontKnowChoice,
  nextItem,
  placementResult,
  startPlacement,
  submitAnswer,
  type PlacementItem,
  type PlacementResult,
  type PlacementState,
  type SkillMastery,
} from '@lpa/content';

import type { PersonalStore, PlacementSession } from '../coach/store.js';

import { recordDontKnow, recordQuizAnswer } from './mastery-service.js';
import { findLesson } from './teacher.js';

/**
 * Placement test sessions: the adaptive search in `@lpa/content` placement.ts, kept in the personal
 * store (so a half-finished test survives a restart) and wired to the mastery model: every answer is
 * recorded as real quiz evidence for its chapter, exactly like an answer inside a lesson.
 */

export interface ServedItem {
  readonly item_id: string;
  readonly skill_id: string;
  readonly lesson_id: string;
  readonly prompt: string;
  readonly options: readonly string[];
}

function stateOf(store: PersonalStore, session: PlacementSession): PlacementState {
  const masteries: Record<string, SkillMastery> = {};
  for (const m of store.log.mastery) masteries[m.skill_id] = m;
  const fresh = startPlacement(session.course_id, masteries);
  return { ...fresh, asked: session.asked, answers: session.answers, prior_logit: session.prior_logit };
}

function serve(item: PlacementItem | null): ServedItem | null {
  if (item === null) return null;
  const lesson = findLesson(item.lesson_id)?.lesson;
  const question = lesson?.quiz[item.question_index];
  if (question === undefined) return null;
  return { item_id: item.item_id, skill_id: item.skill_id, lesson_id: item.lesson_id, prompt: question.prompt, options: question.options };
}

export interface PlacementView {
  readonly session_id: string;
  readonly course_id: string;
  readonly item: ServedItem | null;
  readonly result: PlacementResult;
}

/** Saves the conclusion of a finished test so the planner can skip what is known (latest test wins per chapter). */
function recordPlaced(store: PersonalStore, result: PlacementResult, now: Date): void {
  for (const skill of result.skills) {
    const verdict = skill.verdict === 'known' || skill.verdict === 'inferred_known' ? skill.verdict : skill.verdict === 'undecided' ? undefined : ('unknown' as const);
    if (verdict === undefined) continue;
    const entry = { skill_id: skill.skill_id, verdict, at: now.toISOString() };
    const index = store.log.placed.findIndex((p) => p.skill_id === skill.skill_id);
    if (index === -1) store.log.placed.push(entry);
    else store.log.placed[index] = entry;
  }
}

function view(store: PersonalStore, session: PlacementSession, now: Date): PlacementView {
  const state = stateOf(store, session);
  const item = nextItem(state);
  session.pending = item?.item_id ?? null;
  session.done = item === null;
  if (session.done) recordPlaced(store, placementResult(state, now), now);
  return { session_id: session.id, course_id: session.course_id, item: serve(item), result: placementResult(state, now) };
}

/** Starts a test for a course, starting from what the mastery model already knows. Returns undefined for an unknown course. */
export function startSession(store: PersonalStore, courseId: string, now: Date): PlacementView | undefined {
  const masteries: Record<string, SkillMastery> = {};
  for (const m of store.log.mastery) masteries[m.skill_id] = m;
  const fresh = startPlacement(courseId, masteries);
  if (Object.keys(fresh.masteries).length === 0) return undefined;
  const session: PlacementSession = {
    id: `placement-${store.log.placements.length + 1}`,
    course_id: courseId,
    prior_logit: { ...fresh.prior_logit },
    asked: [],
    answers: {},
    pending: null,
    done: false,
    started_at: now.toISOString(),
  };
  store.log.placements.push(session);
  return view(store, session, now);
}

export function getSession(store: PersonalStore, sessionId: string, now: Date): PlacementView | undefined {
  const session = store.log.placements.find((s) => s.id === sessionId);
  return session === undefined ? undefined : view(store, session, now);
}

export type AnswerOutcome =
  | { readonly ok: true; readonly correct: boolean; readonly dont_know: boolean; readonly answer_index: number; readonly why: string; readonly view: PlacementView }
  | { readonly ok: false; readonly code: 'not_found' | 'wrong_item' | 'bad_choice' };

/** Scores the pending item on the server, records the evidence and returns the next item. */
export function answerSession(store: PersonalStore, sessionId: string, itemId: string, choice: number, sure: boolean, now: Date): AnswerOutcome {
  const session = store.log.placements.find((s) => s.id === sessionId);
  if (session === undefined) return { ok: false, code: 'not_found' };
  if (session.done || session.pending !== itemId) return { ok: false, code: 'wrong_item' };
  const [lessonId, index] = itemId.split('#') as [string, string];
  const lesson = findLesson(lessonId)?.lesson;
  const question = lesson?.quiz[Number(index)];
  if (lesson === undefined || question === undefined) return { ok: false, code: 'wrong_item' };
  if (!Number.isInteger(choice) || choice < 0 || choice > question.options.length) return { ok: false, code: 'bad_choice' };
  const dontKnow = isDontKnowChoice(choice, question.options.length);
  const correct = !dontKnow && choice === question.answer_index;
  // Update the session first, then the evidence: the answer counts once even if the next step fails.
  // A declared "I don't know" enters the search as an unsure miss: the test should not treat it as a
  // confident wrong answer, because it tells us nothing about which distractor looked plausible.
  const next = submitAnswer(stateOf(store, session), itemId, correct, dontKnow ? false : sure, now);
  session.asked = [...next.asked];
  session.answers = { ...next.answers };
  store.log.quiz.push({ lesson: lessonId, index: Number(index), correct, at: now.toISOString(), dont_know: dontKnow });
  if (dontKnow) recordDontKnow(store, lessonId, now);
  else recordQuizAnswer(store, lessonId, correct, sure, now);
  return { ok: true, correct, dont_know: dontKnow, answer_index: question.answer_index, why: question.why, view: view(store, session, now) };
}
