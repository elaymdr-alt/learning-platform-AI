/**
 * The personal learning log: study minutes, exercise attempts and explain-back
 * grades. Shaped as `{ repo: { arrays } }` so the generic file snapshot
 * (`attachFileSnapshot`) persists it exactly like the main store.
 */
import type { LearnerProfile, MemoryCard, SkillMastery } from '@lpa/content';

import type { StoredLab } from './lab-service.js';

export interface StudySession {
  readonly date: string;
  readonly minutes: number;
  readonly at: string;
}

export interface ExerciseAttempt {
  readonly exercise_id: string;
  readonly passed: boolean;
  readonly passed_tests: number;
  readonly total_tests: number;
  readonly code_hash: string;
  readonly at: string;
}

export interface ExplainRecord {
  readonly skill_id: string;
  readonly score: number;
  readonly source: 'model' | 'deterministic';
  readonly at: string;
}

export interface TeacherTurn {
  readonly role: 'user' | 'assistant';
  readonly content: string;
  readonly at: string;
}

/** One "ask the teacher" conversation, keyed by the page it belongs to. */
export interface TeacherConversation {
  page: string;
  turns: TeacherTurn[];
  at: string;
}

/** A placement test in progress or finished (see academy/placement-service.ts). */
export interface PlacementSession {
  id: string;
  course_id: string;
  prior_logit: Record<string, number>;
  asked: string[];
  answers: Record<string, { correct: boolean; sure: boolean }>;
  /** The item served and not yet answered. */
  pending: string | null;
  done: boolean;
  started_at: string;
}

/**
 * One comprehensive diagnostic sitting (see academy/diagnostic-service.ts).
 *
 * Answers are stored without the verdict on purpose: the exam is a measurement, so it must not
 * teach the learner which of their guesses was right while the next questions are still coming.
 */
export interface DiagnosticSession {
  id: string;
  started_at: string;
  finished_at: string | null;
  item_ids: string[];
  answers: Record<string, { correct: boolean; sure: boolean; dont_know?: boolean }>;
  done: boolean;
}

export class PersonalStore {
  public readonly log = {
    sessions: [] as StudySession[],
    attempts: [] as ExerciseAttempt[],
    explains: [] as ExplainRecord[],
    /** Academy lessons the learner marked as read. */
    completed: [] as string[],
    /** Academy quiz answers, scored on the server. */
    quiz: [] as { lesson: string; index: number; correct: boolean; at: string; dont_know?: boolean }[],
    /**
     * Teacher conversations, one per page (`lesson:<id>`, `course:<id>`,
     * `exercise:<id>`, `page:<route>`). Persisted by the same file snapshot as the
     * rest of this log — no second database, per PLATFORM-INTEGRATION.md §1.2.5.
     */
    teacher: [] as TeacherConversation[],
    /** One mastery state per academy skill (chapter), updated by academy/mastery-service.ts. */
    mastery: [] as SkillMastery[],
    /** Placement tests (adaptive search for what the learner already knows). */
    placements: [] as PlacementSession[],
    /** Comprehensive diagnostics over the whole academy (the "where do I stand" exam). */
    diagnostics: [] as DiagnosticSession[],
    /**
     * The memory system's cards: what to review, and when. One per skill that has been measured;
     * the mastery state stays the source of truth for "how well known", the card for "when next".
     */
    memory: [] as MemoryCard[],
    /** Every memory review, so the periodic report can say whether reviews are keeping up. */
    memory_reviews: [] as { skill_id: string; item_id: string; correct: boolean; sure: boolean; at: string; dont_know?: boolean }[],
    /** What finished placement tests concluded per chapter (the planner skips known ones). */
    placed: [] as { skill_id: string; verdict: 'known' | 'inferred_known' | 'unknown'; at: string }[],
    /** The learner profile (at most one entry; an array because the file snapshot persists arrays). */
    profile: [] as LearnerProfile[],
    /** One lab session per lesson (lesson-scoped labs with the judge). */
    labs: [] as StoredLab[],
  };
}

/** How much of a conversation is kept: enough for "this" to have a referent, not a transcript. */
export const MAX_TEACHER_TURNS = 12;
/** Oldest conversations are dropped past this; the learner visits a few pages, not thousands. */
export const MAX_TEACHER_PAGES = 40;

export function teacherTurns(store: PersonalStore, page: string): readonly TeacherTurn[] {
  return store.log.teacher.find((c) => c.page === page)?.turns ?? [];
}

/** Appends turns to a page's conversation, trimming to the last `MAX_TEACHER_TURNS`. */
export function appendTeacherTurns(store: PersonalStore, page: string, turns: readonly TeacherTurn[], at: string): void {
  if (page === '' || turns.length === 0) return;
  let conversation = store.log.teacher.find((c) => c.page === page);
  if (conversation === undefined) {
    conversation = { page, turns: [], at };
    store.log.teacher.push(conversation);
    if (store.log.teacher.length > MAX_TEACHER_PAGES) store.log.teacher.shift();
  }
  conversation.turns.push(...turns);
  if (conversation.turns.length > MAX_TEACHER_TURNS) conversation.turns = conversation.turns.slice(-MAX_TEACHER_TURNS);
  conversation.at = at;
}

/** "New conversation": forget this page's turns, keep the page itself. */
export function resetTeacher(store: PersonalStore, page: string): void {
  const index = store.log.teacher.findIndex((c) => c.page === page);
  if (index !== -1) store.log.teacher.splice(index, 1);
}

/** Local calendar date (YYYY-MM-DD) for a timestamp, in the server's time zone. */
export function localDate(at: Date): string {
  const pad = (n: number): string => String(n).padStart(2, '0');
  return `${at.getFullYear()}-${pad(at.getMonth() + 1)}-${pad(at.getDate())}`;
}

/** Consecutive days, ending today or yesterday, with any study minutes. */
export function studyStreak(sessions: readonly StudySession[], today: Date): number {
  const days = new Set(sessions.filter((s) => s.minutes > 0).map((s) => s.date));
  const cursor = new Date(today);
  if (!days.has(localDate(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (days.has(localDate(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function minutesOn(sessions: readonly StudySession[], date: string): number {
  return sessions.filter((s) => s.date === date).reduce((sum, s) => sum + s.minutes, 0);
}
