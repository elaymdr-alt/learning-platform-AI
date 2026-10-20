import { DEFAULT_PROFILE, SKILL_PREREQUISITES, requirementSkills, studyOrder, type LearnerProfile, type Requirement } from './graph.js';
import { effectiveMastery, statusOf, type MasteryStatus, type SkillMastery } from './mastery.js';
import { ACADEMY_COURSES } from './courses/index.js';
import { ACADEMY_SKILLS, academySkillById, type AcademySkill } from './skills.js';
import { EXERCISES } from '../exercises/index.js';

/**
 * The dynamic planner: from the study order, the mastery model and what the learner has done, it decides
 * the next best actions and estimates the road ahead. Pure and deterministic (no model, no network).
 *
 * Rules, in the order they apply:
 *  1. REPAIR: a chapter that was measured as weak, up to and including the current one, comes first
 *     (a gap under what is being learned makes everything after it slower).
 *  2. REVIEW: chapters once mastered whose knowledge has faded below the review threshold (at most two a day),
 *     then a short check for chapters the placement test only inferred (at most two a day).
 *  3. CURRENT: the first chapter, in study order, that is not done yet; its steps are: unread lessons, then one
 *     lab it has not passed, then a quiz check until the evidence is solid enough to call it mastered.
 *  4. The day is filled up to the learner's minutes, moving on to the next chapters when the current one ends.
 * "Done" means mastered by evidence, or placed as known by the placement test (inferred chapters get a
 * short check instead of being trusted forever: see `quick_check`).
 */

export type PlacedVerdict = 'known' | 'inferred_known' | 'unknown';
export type ActionKind = 'repair' | 'review' | 'lesson' | 'lab' | 'check' | 'quick_check';

export interface PlannerInput {
  readonly profile?: LearnerProfile;
  readonly now: Date;
  readonly masteries: Readonly<Record<string, SkillMastery>>;
  /** Result of placement tests (skill id -> verdict); absent = never placed. */
  readonly placed?: Readonly<Record<string, PlacedVerdict>>;
  readonly completed_lessons: ReadonlySet<string>;
  readonly passed_exercises: ReadonlySet<string>;
}

export interface PlannedAction {
  readonly kind: ActionKind;
  readonly skill_id: string;
  readonly course_id: string;
  readonly lesson_id?: string;
  readonly exercise_id?: string;
  readonly minutes: number;
  /** Why this action, as a code the UI turns into a sentence. */
  readonly reason: 'weak_gap' | 'fading' | 'next_lesson' | 'practice' | 'not_yet_proven' | 'placed_inferred';
}

const REVIEW_MINUTES = 8;
const CHECK_MINUTES = 10;
const QUICK_CHECK_MINUTES = 6;
/** Quiz evidence units a chapter needs before it can be called mastered by quizzes alone. */
const MIN_MASS_TO_FINISH = 6;

function stateOf(input: PlannerInput, skillId: string): SkillMastery | undefined {
  return input.masteries[skillId];
}

export function statusFor(input: PlannerInput, skillId: string): MasteryStatus {
  const m = stateOf(input, skillId);
  return m === undefined ? 'unknown' : statusOf(m, input.now);
}

/** Done = mastered by evidence, or placed known and not contradicted by later evidence. */
export function isDone(input: PlannerInput, skillId: string): boolean {
  const status = statusFor(input, skillId);
  if (status === 'mastered') return true;
  const verdict = input.placed?.[skillId];
  if (verdict === 'known' || verdict === 'inferred_known') return status !== 'weak' && status !== 'review_due';
  return false;
}

/** Enough to build on: done, or measured well above chance. */
function satisfied(input: PlannerInput, skillId: string): boolean {
  if (isDone(input, skillId)) return true;
  const m = stateOf(input, skillId);
  return m !== undefined && m.evidence_mass > 0 && effectiveMastery(m, input.now) >= 0.7;
}

export function requirementMet(input: PlannerInput, requirement: Requirement): boolean {
  const ids = requirementSkills(requirement);
  return 'all' in requirement ? ids.every((id) => satisfied(input, id)) : ids.some((id) => satisfied(input, id));
}

const lessonsOf = (skill: AcademySkill) => ACADEMY_COURSES.find((c) => c.id === skill.course_id)!.chapters[skill.chapter_index - 1]!.lessons;

/** The quiz of a chapter sits at the end of its last lesson: checks and reviews open that lesson. */
const quizLessonId = (skill: AcademySkill): string => lessonsOf(skill)[lessonsOf(skill).length - 1]!.id;

function stepsFor(input: PlannerInput, skill: AcademySkill): PlannedAction[] {
  const steps: PlannedAction[] = [];
  const base = { skill_id: skill.skill_id, course_id: skill.course_id };
  const placedInferred = input.placed?.[skill.skill_id] === 'inferred_known';
  const m = stateOf(input, skill.skill_id);
  const measured = m?.evidence_mass ?? 0;
  const verdict = input.placed?.[skill.skill_id];
  if (placedInferred && measured === 0) {
    // The placement test inferred this chapter without asking about it: confirm cheaply before trusting it.
    steps.push({ ...base, kind: 'quick_check', lesson_id: quizLessonId(skill), minutes: QUICK_CHECK_MINUTES, reason: 'placed_inferred' });
  }
  if (verdict !== 'known' && !placedInferred) {
    for (const lesson of lessonsOf(skill)) {
      if (!input.completed_lessons.has(lesson.id)) steps.push({ ...base, kind: 'lesson', lesson_id: lesson.id, minutes: lesson.minutes, reason: 'next_lesson' });
    }
  }
  const lab = skill.lab_ids.find((id) => !input.passed_exercises.has(id));
  if (lab !== undefined && skill.lab_ids.length > 0) {
    const exercise = EXERCISES.find((e) => e.id === lab);
    steps.push({ ...base, kind: 'lab', exercise_id: lab, minutes: Math.max(15, (exercise?.level ?? 3) * 8), reason: 'practice' });
  }
  if (measured < MIN_MASS_TO_FINISH) steps.push({ ...base, kind: 'check', lesson_id: quizLessonId(skill), minutes: CHECK_MINUTES, reason: 'not_yet_proven' });
  return steps;
}

/** The actions for today, filling `minutes` (default: the profile's daily minutes). Never empty while something is left. */
export function planToday(input: PlannerInput, minutes?: number): readonly PlannedAction[] {
  const profile = input.profile ?? DEFAULT_PROFILE;
  const budget = minutes ?? profile.minutes_per_day;
  const order = studyOrder(profile);
  const plan: PlannedAction[] = [];
  let used = 0;
  const add = (action: PlannedAction): boolean => {
    if (plan.length >= 8) return false;
    // Always plan at least one action; after that stop when the day is full.
    if (plan.length > 0 && used + action.minutes > budget + 5) return false;
    plan.push(action);
    used += action.minutes;
    return true;
  };

  const currentIndex = order.findIndex((id) => !isDone(input, id));
  // 1. repair: the weakest measured gap before the current chapter
  const gaps = order
    // up to and including the current chapter: a chapter measured as weak is re-read before anything new
    .slice(0, currentIndex < 0 ? order.length : currentIndex + 1)
    .filter((id) => statusFor(input, id) === 'weak')
    .sort((a, b) => effectiveMastery(stateOf(input, a)!, input.now) - effectiveMastery(stateOf(input, b)!, input.now));
  if (gaps[0] !== undefined) {
    const skill = academySkillById(gaps[0])!;
    add({ kind: 'repair', skill_id: skill.skill_id, course_id: skill.course_id, lesson_id: lessonsOf(skill)[0]!.id, minutes: lessonsOf(skill)[0]!.minutes, reason: 'weak_gap' });
  }
  // 2. review: faded mastery, soonest-to-be-lost first
  const due = order.filter((id) => statusFor(input, id) === 'review_due').sort((a, b) => effectiveMastery(stateOf(input, a)!, input.now) - effectiveMastery(stateOf(input, b)!, input.now));
  for (const id of due.slice(0, 2)) {
    const skill = academySkillById(id)!;
    add({ kind: 'review', skill_id: id, course_id: skill.course_id, lesson_id: quizLessonId(skill), minutes: REVIEW_MINUTES, reason: 'fading' });
  }
  // Chapters the placement test only INFERRED are confirmed with a short check before they are trusted for good.
  const unconfirmed = order.filter((id) => input.placed?.[id] === 'inferred_known' && (stateOf(input, id)?.evidence_mass ?? 0) === 0);
  for (const id of unconfirmed.slice(0, 2)) {
    const skill = academySkillById(id)!;
    add({ kind: 'quick_check', skill_id: id, course_id: skill.course_id, lesson_id: quizLessonId(skill), minutes: QUICK_CHECK_MINUTES, reason: 'placed_inferred' });
  }
  // 3-4. current chapter, then the next ones, until the day is full
  for (let i = Math.max(0, currentIndex); i >= 0 && i < order.length; i += 1) {
    const skill = academySkillById(order[i] as string)!;
    if (isDone(input, skill.skill_id)) continue;
    let stopped = false;
    for (const step of stepsFor(input, skill)) {
      if (!add(step)) {
        stopped = true;
        break;
      }
    }
    if (stopped || plan.length >= 8) break;
    // A chapter whose steps all fit may still need its check before we move on: the check was a step, so it fit.
    if (used >= budget) break;
  }
  return plan;
}

export interface RoadmapCourse {
  readonly course_id: string;
  readonly skills: number;
  readonly done: number;
  readonly remaining_minutes: number;
  /** Position of the course's first unfinished skill in the study order (null = course finished). */
  readonly next_skill: string | null;
}

export interface Roadmap {
  readonly courses: readonly RoadmapCourse[];
  /** Courses in the order the learner will meet them. */
  readonly order: readonly string[];
  readonly remaining_minutes: number;
  /** Study days left at the profile's pace (null when everything is done). */
  readonly days_left: number | null;
}

/** Which courses, in which order, how much is left and how long it takes at the daily pace. */
export function roadmap(input: PlannerInput): Roadmap {
  const profile = input.profile ?? DEFAULT_PROFILE;
  const order = studyOrder(profile);
  const inPlan = new Set(order);
  const courseOrder = order.map((id) => academySkillById(id)!.course_id).filter((c, i, a) => a.indexOf(c) === i);
  const courses = courseOrder.map((courseId): RoadmapCourse => {
    const skills = ACADEMY_SKILLS.filter((s) => s.course_id === courseId && inPlan.has(s.skill_id));
    const open = skills.filter((s) => !isDone(input, s.skill_id));
    return {
      course_id: courseId,
      skills: skills.length,
      done: skills.length - open.length,
      remaining_minutes: open.reduce((n, s) => n + s.minutes, 0),
      next_skill: order.find((id) => open.some((s) => s.skill_id === id)) ?? null,
    };
  });
  const remaining = courses.reduce((n, c) => n + c.remaining_minutes, 0);
  return { courses, order: courseOrder, remaining_minutes: remaining, days_left: remaining === 0 ? null : Math.ceil(remaining / profile.minutes_per_day) };
}

/** Hard prerequisites of a skill that are not yet satisfied (what blocks it). */
export function blockedBy(input: PlannerInput, skillId: string): readonly string[] {
  const reqs = SKILL_PREREQUISITES.get(skillId);
  if (reqs === undefined) return [];
  return reqs.hard.filter((r) => !requirementMet(input, r)).flatMap((r) => [...requirementSkills(r)].filter((id) => !satisfied(input, id)));
}
