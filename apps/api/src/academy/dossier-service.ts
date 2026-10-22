import {
  ACADEMY_CATALOG,
  ACADEMY_COURSES,
  ACADEMY_SKILLS,
  academySkillById,
  blockedBy,
  isDone,
  statusOf,
  type MasteryStatus,
} from '@lpa/content';

import type { PersonalStore } from '../coach/store.js';

import { latestDiagnostic } from './diagnostic-service.js';
import { memoryQueue, memorySummary, type MemoryItemView } from './memory-service.js';
import { getProfile, planView, plannerInput } from './plan-service.js';
import { periodicReport, type PeriodicReport } from './report-service.js';

/**
 * The educational dossier: one file per learner that holds everything the system knows and
 * everything it recommends.
 *
 * It is assembled on read from the evidence already recorded — there is no second copy of the
 * learner's history to drift out of sync. What it adds over the separate endpoints is the shape a
 * person actually needs: where the diagnostic placed them, what to do today, which chapter to open
 * in every course, what is about to be forgotten, and what the last two weeks looked like.
 */

export interface DossierChapter {
  readonly skill_id: string;
  readonly title: string;
  readonly status: MasteryStatus;
  readonly done: boolean;
  /** Chapters that must be solid first; empty means the chapter is open. */
  readonly blocked_by: readonly { readonly skill_id: string; readonly title: string }[];
  /** The next lesson to open (the quiz lesson when every lesson was read). */
  readonly lesson_id: string;
  readonly lesson_title: string;
  readonly minutes: number;
}

export interface DossierCourse {
  readonly course_id: string;
  readonly title: string;
  readonly summary: string;
  readonly done: number;
  readonly total: number;
  readonly chapters: readonly DossierChapter[];
}

export interface DossierAction {
  readonly kind: string;
  readonly title: string;
  readonly course_title: string;
  readonly minutes: number;
  readonly href: string;
}

export interface DossierView {
  readonly generated_at: string;
  readonly learner: { readonly goal: string; readonly minutes_per_day: number };
  readonly diagnostic: {
    readonly session_id: string;
    readonly finished_at: string | null;
    readonly level: string;
    readonly accuracy: number;
    readonly asked: number;
    readonly correct: number;
    readonly mean_p_known: number;
    readonly confidence: number;
  } | null;
  readonly today: { readonly planned_minutes: number; readonly actions: readonly DossierAction[] };
  readonly courses: readonly DossierCourse[];
  readonly memory: { readonly due: number; readonly total: number; readonly at_risk: number; readonly items: readonly MemoryItemView[] };
  readonly report: PeriodicReport;
  readonly activity: {
    readonly lessons_read: number;
    readonly quizzes: number;
    readonly labs_passed: number;
    readonly explains: number;
    readonly study_minutes: number;
    readonly diagnostic_sittings: number;
  };
}

const LESSON_TITLES = new Map(
  ACADEMY_COURSES.flatMap((course) => course.chapters.flatMap((chapter) => chapter.lessons.map((lesson) => [lesson.id, lesson.title] as const))),
);

const lessonTitle = (lessonId: string): string => LESSON_TITLES.get(lessonId) ?? lessonId;

/** The first lesson not read yet; the chapter's quiz lesson once everything was read. */
function nextLessonOf(skillId: string, completed: ReadonlySet<string>): string {
  const skill = academySkillById(skillId);
  if (skill === undefined) return '';
  return skill.lesson_ids.find((id) => !completed.has(id)) ?? skill.lesson_ids[skill.lesson_ids.length - 1] ?? '';
}

export function dossier(store: PersonalStore, now: Date, windowDays = 14): DossierView {
  const profile = getProfile(store);
  const plan = planView(store, now);
  const planner = plannerInput(store, now);
  const completed = new Set(store.log.completed);
  const diagnostic = latestDiagnostic(store, now);

  const courses: DossierCourse[] = plan.roadmap.order.map((courseId): DossierCourse => {
    const catalog = ACADEMY_CATALOG.find((entry) => entry.id === courseId);
    const skills = ACADEMY_SKILLS.filter((skill) => skill.course_id === courseId);
    const chapters = skills.map((skill): DossierChapter => {
      const mastery = store.log.mastery.find((entry) => entry.skill_id === skill.skill_id);
      const lessonId = nextLessonOf(skill.skill_id, completed);
      return {
        skill_id: skill.skill_id,
        title: skill.title,
        status: mastery === undefined ? 'unknown' : statusOf(mastery, now),
        done: isDone(planner, skill.skill_id),
        blocked_by: blockedBy(planner, skill.skill_id).map((id) => ({ skill_id: id, title: academySkillById(id)?.title ?? id })),
        lesson_id: lessonId,
        lesson_title: lessonTitle(lessonId),
        minutes: skill.minutes,
      };
    });
    return {
      course_id: courseId,
      title: catalog?.title ?? courseId,
      summary: catalog?.summary ?? '',
      done: chapters.filter((chapter) => chapter.done).length,
      total: chapters.length,
      chapters,
    };
  });

  const actions: DossierAction[] = plan.plan.map((action) => ({
    kind: action.kind,
    title: action.title,
    course_title: action.course_title,
    minutes: action.minutes,
    href: action.kind === 'lab' && action.exercise_id !== undefined ? `/app/practice/${encodeURIComponent(action.exercise_id)}` : `/app/lesson/${encodeURIComponent(action.lesson_id ?? '')}`,
  }));

  const memory = memorySummary(store, now);

  return {
    generated_at: now.toISOString(),
    learner: { goal: profile.goal, minutes_per_day: profile.minutes_per_day },
    diagnostic:
      diagnostic === null
        ? null
        : {
            session_id: diagnostic.session_id,
            finished_at: diagnostic.finished_at,
            level: diagnostic.analysis.overall.level,
            accuracy: diagnostic.analysis.overall.accuracy,
            asked: diagnostic.analysis.overall.asked,
            correct: diagnostic.analysis.overall.correct,
            mean_p_known: diagnostic.analysis.overall.mean_p_known,
            confidence: diagnostic.analysis.overall.confidence,
          },
    today: { planned_minutes: plan.planned_minutes, actions },
    courses,
    memory: { ...memory, items: memoryQueue(store, now, 8) },
    report: periodicReport(store, now, windowDays),
    activity: {
      lessons_read: store.log.completed.length,
      quizzes: store.log.quiz.length,
      labs_passed: new Set(store.log.attempts.filter((attempt) => attempt.passed).map((attempt) => attempt.exercise_id)).size,
      explains: store.log.explains.length,
      study_minutes: store.log.sessions.reduce((n, session) => n + session.minutes, 0),
      diagnostic_sittings: store.log.diagnostics.filter((session) => session.done).length,
    },
  };
}
