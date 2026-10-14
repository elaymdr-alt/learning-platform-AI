import { EXERCISES } from '@lpa/content';
import type { DomainSlug, LearnerState } from '@lpa/contracts';

import { DAILY_GOAL_MINUTES, skillInfo, type CoachDeps } from './context.js';
import { DOMAIN_FA } from './fa-topics.js';
import { localDate, minutesOn, studyStreak } from './store.js';

interface WeakSkill {
  readonly skill_id: string;
  readonly label: string;
  readonly domain_slug: string;
  readonly mastery: number;
  readonly confidence: number;
}

export interface VideoSuggestion {
  readonly title: string;
  readonly url: string;
  readonly reason: string;
}

const youtube = (query: string): string => `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;

async function currentState(deps: CoachDeps, learnerId: string): Promise<LearnerState | undefined> {
  const state = await deps.stateService.getState(learnerId);
  return state.ok ? state.value : undefined;
}

function weakSkills(state: LearnerState | undefined, limit: number): WeakSkill[] {
  if (state === undefined) return [];
  return Object.values(state.domains)
    .flatMap((domain) => Object.values(domain.skills))
    .filter((skill) => skill.evidence_count > 0)
    .sort((a, b) => a.mastery - b.mastery || a.confidence - b.confidence)
    .slice(0, limit)
    .map((skill) => ({
      skill_id: skill.skill_id,
      // State created by evidence may carry the id as its label; prefer the authored name.
      label: skillInfo(skill.skill_id)?.label ?? skill.label,
      domain_slug: skill.domain_slug,
      mastery: skill.mastery,
      confidence: skill.confidence,
    }));
}

async function dueReviews(deps: CoachDeps, learnerId: string, state: LearnerState | undefined) {
  if (state === undefined) return [];
  const due: { skill_id: string; label: string; domain_slug: string }[] = [];
  for (const domain of Object.keys(state.domains)) {
    const schedule = await deps.flow.reviewSchedule(learnerId, domain as DomainSlug);
    if (schedule.ok) for (const item of schedule.value.due) due.push({ skill_id: item.skill_id, label: item.label, domain_slug: domain });
  }
  return due;
}

function nextExercise(deps: CoachDeps) {
  const passed = new Set(deps.store.log.attempts.filter((a) => a.passed).map((a) => a.exercise_id));
  return [...EXERCISES].sort((a, b) => a.level - b.level).find((e) => !passed.has(e.id)) ?? null;
}

/** The two-hour plan for today, built from evidence rather than a fixed syllabus. */
export async function today(deps: CoachDeps, learnerId: string) {
  const now = deps.clock.now();
  const state = await currentState(deps, learnerId);
  const enrolled = state === undefined ? [] : Object.keys(state.domains);
  const focus = enrolled.includes('python') ? 'python' : (enrolled[0] ?? 'python');
  const reviews = (await dueReviews(deps, learnerId, state)).slice(0, 5);
  const exercise = nextExercise(deps);
  const weakest = weakSkills(state, 1)[0];
  const explainSkill =
    weakest?.skill_id ?? skillIdForExercise(exercise?.skill_id) ?? 'skl_py-functions';

  return {
    date: localDate(now),
    goal_minutes: DAILY_GOAL_MINUTES,
    minutes_today: minutesOn(deps.store.log.sessions, localDate(now)),
    streak_days: studyStreak(deps.store.log.sessions, now),
    enrolled,
    blocks: [
      { kind: 'review', minutes: 15, reviews },
      { kind: 'lesson', minutes: 35, domain_slug: focus },
      { kind: 'practice', minutes: 45, exercise_id: exercise?.id ?? null, exercise_title: exercise?.title ?? null },
      { kind: 'explain', minutes: 15, skill_id: explainSkill, skill_label: skillInfo(explainSkill)?.label ?? explainSkill },
      { kind: 'reflect', minutes: 10 },
    ],
  };
}

function skillIdForExercise(skillId: string | undefined): string | undefined {
  return skillId !== undefined && skillInfo(skillId) !== undefined ? skillId : undefined;
}

function levelOf(mastery: number): string {
  if (mastery < 0.3) return 'مبتدی';
  if (mastery < 0.55) return 'پایه';
  if (mastery < 0.75) return 'متوسط';
  return 'پیشرفته';
}

/**
 * The assessor agent: measures level, watches performance and recommends what to do
 * next, including Persian YouTube searches for the weakest skills. Every number is
 * computed from recorded evidence; an optional model narrative only summarises them.
 */
export async function assessorReport(deps: CoachDeps, learnerId: string) {
  const now = deps.clock.now();
  const state = await currentState(deps, learnerId);
  const sessions = deps.store.log.sessions;

  const week = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(now);
    day.setDate(day.getDate() - (6 - i));
    const date = localDate(day);
    return { date, minutes: minutesOn(sessions, date) };
  });
  const weekMinutes = week.reduce((sum, d) => sum + d.minutes, 0);

  const attempts = deps.store.log.attempts;
  const solved = new Set(attempts.filter((a) => a.passed).map((a) => a.exercise_id));
  const firstTry = EXERCISES.filter((e) => {
    const first = attempts.find((a) => a.exercise_id === e.id);
    return first?.passed === true;
  }).length;
  const explains = deps.store.log.explains.slice(-10);
  const explainAvg = explains.length === 0 ? null : explains.reduce((s, e) => s + e.score, 0) / explains.length;

  const domains =
    state === undefined
      ? []
      : Object.values(state.domains).map((d) => ({
          domain_slug: d.domain_slug,
          name: DOMAIN_FA[d.domain_slug] ?? d.domain_slug,
          mastery: d.mastery_projection,
          confidence: d.confidence_projection,
          level: levelOf(d.mastery_projection),
        }));
  const weak = weakSkills(state, 5);
  const reviewsDue = (await dueReviews(deps, learnerId, state)).length;

  const recommendations: string[] = [];
  if (weekMinutes < DAILY_GOAL_MINUTES * 7 * 0.5) {
    recommendations.push(`این هفته ${weekMinutes} دقیقه مطالعه کرده‌اید؛ هدف ${DAILY_GOAL_MINUTES * 7} دقیقه است. یک ساعت ثابت در روز را در تقویم قفل کنید.`);
  }
  if (reviewsDue > 5) recommendations.push(`${reviewsDue} مرور عقب افتاده دارید؛ امروز اول ۱۵ دقیقه فقط مرور کنید تا فراموشی جلو نرود.`);
  if (attempts.length > 0 && solved.size / Math.max(new Set(attempts.map((a) => a.exercise_id)).size, 1) < 0.6) {
    recommendations.push('نرخ حل تمرین‌ها پایین است؛ قبل از کد زدن، مسئله را با کلمات خودتان و یک مثال کوچک روی کاغذ حل کنید.');
  }
  if (explains.length === 0) recommendations.push('هنوز هیچ «توضیح به زبان خودت» ثبت نکرده‌اید؛ این قوی‌ترین تمرین فهم عمیق است. امروز یکی انجام دهید.');
  else if ((explainAvg ?? 0) < 0.6) recommendations.push('نمره‌ی توضیح‌هایتان زیر ۶۰٪ است؛ روی «چرا» تمرکز کنید، نه فقط «چه».');
  for (const skill of weak.slice(0, 2)) {
    recommendations.push(`مهارت ضعیف: «${skill.label}» (${Math.round(skill.mastery * 100)}٪). درسش را دوباره بخوانید و یک تمرین مرتبط حل کنید.`);
  }
  if (solved.size >= 6 && !solved.has('fin-backtest')) {
    recommendations.push('پایه‌ها آماده‌اند؛ پروژه‌ی بک‌تستر را شروع کنید تا دانسته‌ها به یک ابزار واقعی تبدیل شوند.');
  }
  if (recommendations.length === 0) recommendations.push('روند عالی است. سطح تمرین‌ها را بالا ببرید و یک حوزه‌ی تازه (مثلاً علم داده) اضافه کنید.');

  const videos: VideoSuggestion[] = weak.slice(0, 4).map((skill) => {
    const topic = DOMAIN_FA[skill.domain_slug] ?? skill.domain_slug;
    const query = `آموزش ${topic} ${skill.label}`;
    return { title: query, url: youtube(query), reason: `برای تقویت «${skill.label}»` };
  });
  videos.push(
    { title: 'آموزش پایتون برای تحلیل بازارهای مالی', url: youtube('آموزش پایتون برای تحلیل بازار مالی'), reason: 'مسیر تخصصی شما' },
    { title: 'بک تست استراتژی معاملاتی با پایتون', url: youtube('بک تست استراتژی معاملاتی با پایتون'), reason: 'پروژه‌ی اصلی' },
  );

  return {
    generated_at: now.toISOString(),
    study: {
      goal_minutes_week: DAILY_GOAL_MINUTES * 7,
      week_minutes: weekMinutes,
      week,
      streak_days: studyStreak(sessions, now),
    },
    practice: { total: EXERCISES.length, solved: solved.size, first_try: firstTry, attempts: attempts.length },
    explain: { count: deps.store.log.explains.length, recent_average: explainAvg },
    domains,
    weak_skills: weak,
    reviews_due: reviewsDue,
    recommendations,
    videos,
  };
}
