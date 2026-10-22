import {
  ACADEMY_SKILLS,
  academySkillById,
  applyEvidence,
  confidence,
  effectiveMastery,
  initialMastery,
  reviewDueAt,
  skillOfLesson,
  skillsOfExercise,
  statusOf,
  type Evidence,
  type MasteryStatus,
  type SkillMastery,
} from '@lpa/content';

import type { PersonalStore } from '../coach/store.js';

/**
 * Turns what the learner does (quiz answers, lab runs, finished lessons) into evidence for the
 * skills those activities train, and keeps one mastery state per skill in the personal store
 * (persisted by the same file snapshot as the rest of the log).
 */

function stateOf(store: PersonalStore, skillId: string): SkillMastery {
  return store.log.mastery.find((m) => m.skill_id === skillId) ?? initialMastery(skillId);
}

function save(store: PersonalStore, next: SkillMastery): void {
  const index = store.log.mastery.findIndex((m) => m.skill_id === next.skill_id);
  if (index === -1) store.log.mastery.push(next);
  else store.log.mastery[index] = next;
}

export function recordEvidence(store: PersonalStore, skillId: string, evidence: Evidence, at: Date): SkillMastery | undefined {
  if (academySkillById(skillId) === undefined) return undefined;
  const next = applyEvidence(stateOf(store, skillId), evidence, at);
  save(store, next);
  return next;
}

/** A quiz answer is evidence for the skill (chapter) its lesson belongs to. */
export function recordQuizAnswer(store: PersonalStore, lessonId: string, correct: boolean, sure: boolean | undefined, at: Date): void {
  const skill = skillOfLesson(lessonId);
  if (skill !== undefined) recordEvidence(store, skill, { kind: 'quiz', correct, ...(sure === undefined ? {} : { sure }) }, at);
}

/**
 * "I don't know" is its own evidence, not a wrong answer: see `mastery.ts` for why it is the only
 * observation that drops `p_known` below the guessing floor. Kept as a function so every quiz
 * surface (lesson, placement, diagnostic, memory review) records it the same way.
 */
export function recordDontKnow(store: PersonalStore, lessonId: string, at: Date): void {
  const skill = skillOfLesson(lessonId);
  if (skill !== undefined) recordEvidence(store, skill, { kind: 'dont_know' }, at);
}

/** Reading a lesson is a teaching event for its skill (it measures nothing). Only the first time counts. */
export function recordLessonRead(store: PersonalStore, lessonId: string, at: Date): void {
  const skill = skillOfLesson(lessonId);
  if (skill !== undefined) recordEvidence(store, skill, { kind: 'lesson_completed' }, at);
}

export interface LabRun {
  readonly exercise_id: string;
  readonly passed: boolean;
  /** Hints the learner opened before this run. */
  readonly hints?: number;
  readonly solution_viewed?: boolean;
}

const DAY_MS = 86_400_000;

/**
 * A lab run as evidence. Iterating is normal, so a failure only counts on the FIRST attempt of an
 * exercise (the diagnostic one); a pass counts unless the same exercise was already passed in the
 * last 24 h (re-passing a minute later proves nothing, passing again days later is a real review).
 * A pass after four or more tries is treated like a hinted pass. A multi-concept lab credits every
 * skill it trains on a pass, but a failure is blamed only on its primary skill (it could be any).
 */
export function recordLabRun(store: PersonalStore, run: LabRun, at: Date): void {
  const skills = skillsOfExercise(run.exercise_id);
  if (skills.length === 0) return;
  const attempts = store.log.attempts.filter((a) => a.exercise_id === run.exercise_id);
  // The run being recorded is already the last entry of the attempt log.
  const previous = attempts.slice(0, -1);
  if (!run.passed) {
    if (previous.length === 0) recordEvidence(store, skills[0] as string, { kind: 'lab', passed: false }, at);
    return;
  }
  const lastPass = [...previous].reverse().find((a) => a.passed);
  if (lastPass !== undefined && at.getTime() - new Date(lastPass.at).getTime() < DAY_MS) return;
  const hints = (run.hints ?? 0) + (previous.length >= 4 ? 1 : 0);
  for (const skill of skills) {
    recordEvidence(store, skill, { kind: 'lab', passed: true, hints, ...(run.solution_viewed === true ? { solution_viewed: true } : {}) }, at);
  }
}

export interface SkillReport {
  readonly skill_id: string;
  readonly course_id: string;
  readonly title: string;
  readonly p_known: number;
  readonly effective: number;
  readonly confidence: number;
  readonly status: MasteryStatus;
  readonly review_due_at: string | null;
  readonly evidence: SkillMastery['counts'];
}

export interface CourseSummary {
  readonly course_id: string;
  readonly skills: number;
  readonly by_status: Readonly<Record<MasteryStatus, number>>;
  /** Mean effective mastery over measured skills only; null when nothing was measured. */
  readonly mean_effective: number | null;
}

export function masteryReport(store: PersonalStore, now: Date): { readonly skills: readonly SkillReport[]; readonly courses: readonly CourseSummary[] } {
  const skills = ACADEMY_SKILLS.map((skill): SkillReport => {
    const m = stateOf(store, skill.skill_id);
    return {
      skill_id: skill.skill_id,
      course_id: skill.course_id,
      title: skill.title,
      p_known: m.p_known,
      effective: effectiveMastery(m, now),
      confidence: confidence(m),
      status: statusOf(m, now),
      review_due_at: reviewDueAt(m)?.toISOString() ?? null,
      evidence: m.counts,
    };
  });
  const courseIds = [...new Set(skills.map((s) => s.course_id))];
  const courses = courseIds.map((courseId): CourseSummary => {
    const own = skills.filter((s) => s.course_id === courseId);
    const by_status: Record<MasteryStatus, number> = { unknown: 0, weak: 0, learning: 0, review_due: 0, mastered: 0 };
    for (const s of own) by_status[s.status] += 1;
    const measured = own.filter((s) => s.status !== 'unknown');
    return {
      course_id: courseId,
      skills: own.length,
      by_status,
      mean_effective: measured.length === 0 ? null : measured.reduce((n, s) => n + s.effective, 0) / measured.length,
    };
  });
  return { skills, courses };
}
