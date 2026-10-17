/**
 * The personal learning log: study minutes, exercise attempts and explain-back
 * grades. Shaped as `{ repo: { arrays } }` so the generic file snapshot
 * (`attachFileSnapshot`) persists it exactly like the main store.
 */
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

export class PersonalStore {
  public readonly log = {
    sessions: [] as StudySession[],
    attempts: [] as ExerciseAttempt[],
    explains: [] as ExplainRecord[],
    /** Academy lessons the learner marked as read. */
    completed: [] as string[],
    /** Academy quiz answers, scored on the server. */
    quiz: [] as { lesson: string; index: number; correct: boolean; at: string }[],
  };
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
