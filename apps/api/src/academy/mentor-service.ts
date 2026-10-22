import { ACADEMY_CATALOG, academySkillById, isDone, statusFor, studyOrder } from '@lpa/content';

import type { PersonalStore } from '../coach/store.js';
import { dossier } from './dossier-service.js';
import { getProfile, planView, plannerInput, type ActionView } from './plan-service.js';

/**
 * The mentor's view of the learner: the journey map (every chapter in study order, with where the learner stands)
 * and a short brief that is both what the model reads before it advises and what is shown when no model is on.
 * Everything here is derived from the existing planner and mastery state; nothing is stored.
 */

export type JourneyState = 'done' | 'current' | 'next' | 'later';

export interface JourneyNode {
  readonly skill_id: string;
  readonly course_id: string;
  readonly course_title: string;
  readonly title: string;
  readonly minutes: number;
  readonly state: JourneyState;
  /** The chapter was measured as weak: worth revisiting. */
  readonly weak: boolean;
  /** First lesson of the chapter that is not read yet (where "continue" leads), or null. */
  readonly lesson_id: string | null;
}

export interface Journey {
  readonly nodes: readonly JourneyNode[];
  readonly done: number;
  readonly total: number;
  /** Index of the chapter the learner is on, or -1 when everything is done. */
  readonly current_index: number;
}

/** How many chapters after the current one are marked "next": the part of the road worth looking at. */
const NEXT_WINDOW = 3;

export function journey(store: PersonalStore, now: Date): Journey {
  const input = plannerInput(store, now);
  const read = new Set(store.log.completed);
  const titles = new Map(ACADEMY_CATALOG.map((c) => [c.id, c.title] as const));
  const order = studyOrder(getProfile(store));
  let currentIndex = -1;
  let ahead = 0;
  const nodes: JourneyNode[] = [];
  for (const skillId of order) {
    const skill = academySkillById(skillId);
    if (skill === undefined) continue;
    const done = isDone(input, skillId);
    let state: JourneyState = 'later';
    if (done) state = 'done';
    else if (currentIndex === -1) {
      currentIndex = nodes.length;
      state = 'current';
    } else if (ahead < NEXT_WINDOW) {
      ahead += 1;
      state = 'next';
    }
    nodes.push({
      skill_id: skillId,
      course_id: skill.course_id,
      course_title: titles.get(skill.course_id) ?? skill.course_id,
      title: skill.title,
      minutes: skill.minutes,
      state,
      weak: !done && statusFor(input, skillId) === 'weak',
      lesson_id: skill.lesson_ids.find((id) => !read.has(id)) ?? null,
    });
  }
  return { nodes, done: nodes.filter((n) => n.state === 'done').length, total: nodes.length, current_index: currentIndex };
}

const KIND_FA: Record<string, string> = {
  repair: 'ترمیم ضعف',
  review: 'مرور',
  lesson: 'درس',
  lab: 'تمرین عملی',
  check: 'آزمون کوتاه',
  quick_check: 'محک سریع',
};

const LEVEL_FA: Record<string, string> = { beginner: 'مبتدی', intermediate: 'متوسط', advanced: 'پیشرفته' };

function actionLine(action: ActionView, index: number): string {
  return `${index + 1}. ${KIND_FA[action.kind] ?? action.kind}: «${action.title}» (${action.course_title}، ${action.minutes} دقیقه)`;
}

/** The learner's situation as plain Persian text. */
export function mentorBrief(store: PersonalStore, now: Date): string {
  const view = planView(store, now);
  const trip = journey(store, now);
  const current = trip.nodes[trip.current_index];
  const level = dossier(store, now).diagnostic?.level;
  const weak = trip.nodes.filter((n) => n.weak).slice(0, 5);
  const lines = [
    `هدف: مهندس نرم‌افزار؛ زمان روزانه: ${view.profile.minutes_per_day} دقیقه.`,
    level === undefined ? 'هنوز آزمون تعیین سطح نداده است.' : `سطح تشخیص‌داده‌شده: ${LEVEL_FA[level] ?? level}.`,
    `پیشرفت: ${trip.done} فصل از ${trip.nodes.length} فصل تمام شده.`,
    current === undefined ? 'همه‌ی فصل‌ها تمام شده است.' : `فصل جاری: «${current.title}» از دوره‌ی «${current.course_title}».`,
    view.plan.length === 0 ? 'برنامه‌ی امروز خالی است.' : `برنامه‌ی امروز (${view.planned_minutes} دقیقه):\n${view.plan.map(actionLine).join('\n')}`,
    weak.length === 0 ? '' : `ضعف‌های اندازه‌گیری‌شده: ${weak.map((n) => `«${n.title}»`).join('، ')}.`,
  ];
  return lines.filter((line) => line !== '').join('\n');
}

/** What the mentor says with no model: a greeting and the plan for today. */
export function mentorGreeting(store: PersonalStore, now: Date): string {
  const view = planView(store, now);
  if (view.plan.length === 0) {
    return 'سلام! برنامه‌ی امروز خالی است. از صفحه‌ی «مسیر» یک هدف و زمان روزانه انتخاب کنید تا مسیرتان را بچینم.';
  }
  return [
    'سلام! من مربی شما هستم. امروز پیشنهادم این است:',
    view.plan.slice(0, 4).map(actionLine).join('\n'),
    `روی هم ${view.planned_minutes} دقیقه. اول مورد اول را شروع کنید؛ هر جا گیر کردید همین‌جا بپرسید.`,
  ].join('\n');
}
