import {
  ACADEMY_CATALOG,
  DEFAULT_PROFILE,
  EXERCISES,
  TRACKS,
  academySkillById,
  planToday,
  roadmap,
  type LearnerProfile,
  type PlacedVerdict,
  type PlannedAction,
  type PlannerInput,
  type Roadmap,
  type Track,
} from '@lpa/content';

import type { PersonalStore } from '../coach/store.js';

import { findLesson } from './teacher.js';

/** Learner profile (goal weights, daily minutes), the plan for today and the roadmap, from the personal store. */

export function getProfile(store: PersonalStore): LearnerProfile {
  return store.log.profile[0] ?? DEFAULT_PROFILE;
}

export type ProfileResult = { readonly ok: true; readonly profile: LearnerProfile } | { readonly ok: false; readonly message: string };

/** Validates and saves the profile. Weights are 0..1 per known track; minutes 15..480. */
export function setProfile(store: PersonalStore, raw: unknown): ProfileResult {
  if (typeof raw !== 'object' || raw === null) return { ok: false, message: 'profile must be an object' };
  const value = raw as Record<string, unknown>;
  const current = getProfile(store);
  const weights: Record<Track, number> = { ...current.track_weights };
  const incoming = value['track_weights'];
  if (incoming !== undefined) {
    if (typeof incoming !== 'object' || incoming === null) return { ok: false, message: 'track_weights must be an object' };
    for (const [track, weight] of Object.entries(incoming as Record<string, unknown>)) {
      if (!(track in TRACKS)) return { ok: false, message: `unknown track "${track}"` };
      if (typeof weight !== 'number' || !(weight >= 0 && weight <= 1)) return { ok: false, message: `weight of "${track}" must be between 0 and 1` };
      weights[track as Track] = weight;
    }
  }
  if (!Object.values(weights).some((w) => w > 0)) return { ok: false, message: 'at least one track must have a weight above 0' };
  let minutes = current.minutes_per_day;
  if (value['minutes_per_day'] !== undefined) {
    const m = value['minutes_per_day'];
    if (typeof m !== 'number' || !Number.isInteger(m) || m < 15 || m > 480) return { ok: false, message: 'minutes_per_day must be a whole number between 15 and 480' };
    minutes = m;
  }
  const profile: LearnerProfile = { goal: 'software-engineer', track_weights: weights, minutes_per_day: minutes };
  store.log.profile.length = 0;
  store.log.profile.push(profile);
  return { ok: true, profile };
}

export function plannerInput(store: PersonalStore, now: Date): PlannerInput {
  const masteries = Object.fromEntries(store.log.mastery.map((m) => [m.skill_id, m]));
  const placed = Object.fromEntries(store.log.placed.map((p) => [p.skill_id, p.verdict as PlacedVerdict]));
  const passed = new Set(store.log.attempts.filter((a) => a.passed).map((a) => a.exercise_id));
  return { profile: getProfile(store), now, masteries, placed, completed_lessons: new Set(store.log.completed), passed_exercises: passed };
}

export interface ActionView extends PlannedAction {
  readonly title: string;
  readonly course_title: string;
}

function describe(action: PlannedAction): ActionView {
  const skill = academySkillById(action.skill_id);
  const course = ACADEMY_CATALOG.find((c) => c.id === action.course_id);
  const lesson = action.lesson_id === undefined ? undefined : findLesson(action.lesson_id)?.lesson.title;
  const exercise = action.exercise_id === undefined ? undefined : EXERCISES.find((e) => e.id === action.exercise_id)?.title;
  return { ...action, title: lesson ?? exercise ?? skill?.title ?? action.skill_id, course_title: course?.title ?? action.course_id };
}

export interface PlanView {
  readonly profile: LearnerProfile;
  readonly plan: readonly ActionView[];
  readonly planned_minutes: number;
  readonly roadmap: Roadmap;
}

export function planView(store: PersonalStore, now: Date): PlanView {
  const input = plannerInput(store, now);
  const plan = planToday(input).map(describe);
  return { profile: getProfile(store), plan, planned_minutes: plan.reduce((n, a) => n + a.minutes, 0), roadmap: roadmap(input) };
}
