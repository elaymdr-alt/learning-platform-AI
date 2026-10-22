import { ACADEMY_CATALOG, ACADEMY_SKILLS, academySkillById, isDone, skillOfLesson, type MasteryStatus } from '@lpa/content';

import type { PersonalStore } from '../coach/store.js';

import { memorySummary } from './memory-service.js';
import { masteryReport, type SkillReport } from './mastery-service.js';
import { plannerInput } from './plan-service.js';

/**
 * The level report: what the evidence says about the learner, course by course, with the limits of that
 * evidence stated next to it. Deterministic (no model): every sentence the UI shows is a code plus numbers
 * from here, so the report can never claim more than the data supports.
 */

export type CourseVerdict = 'not_started' | 'in_progress' | 'solid' | 'mastered';

export interface CourseReport {
  readonly course_id: string;
  readonly title: string;
  readonly skills: number;
  readonly by_status: Readonly<Record<MasteryStatus, number>>;
  /** Chapters done: mastered by evidence, or placed as known by the placement test. */
  readonly done: number;
  readonly mean_effective: number | null;
  /** Mean confidence over measured chapters (how much evidence stands behind the numbers). */
  readonly confidence: number | null;
  readonly evidence: { readonly quiz: number; readonly lab: number; readonly explain: number };
  readonly verdict: CourseVerdict;
  /** Chapters of this course that have a lab available / that have lab evidence. */
  readonly lab_coverage: { readonly with_labs: number; readonly with_lab_evidence: number };
  /** Chapters called mastered although a lab exists and was never run: the weakest kind of mastery. */
  readonly quiz_only_mastery: number;
}

export interface SkillLine {
  readonly skill_id: string;
  readonly course_id: string;
  readonly title: string;
  readonly effective: number;
  readonly confidence: number;
  readonly status: MasteryStatus;
}

export interface AcademyReportView {
  readonly generated_at: string;
  readonly overall: {
    readonly skills: number;
    readonly measured: number;
    readonly mastered: number;
    readonly weak: number;
    readonly review_due: number;
    readonly mean_effective: number | null;
    /** Quiz answers + lab runs + explain-backs recorded so far. */
    readonly evidence_items: number;
  };
  readonly courses: readonly CourseReport[];
  readonly strengths: readonly SkillLine[];
  readonly gaps: readonly SkillLine[];
  /** Codes the UI turns into plain sentences; each is a limit of the evidence, not a score. */
  readonly caveats: readonly ('nothing_measured' | 'quiz_only_mastery' | 'thin_evidence' | 'review_overdue')[];
}

const line = (s: SkillReport): SkillLine => ({ skill_id: s.skill_id, course_id: s.course_id, title: s.title, effective: s.effective, confidence: s.confidence, status: s.status });

export function academyReport(store: PersonalStore, now: Date): AcademyReportView {
  const mastery = masteryReport(store, now);
  const input = plannerInput(store, now);
  const titles = new Map(ACADEMY_CATALOG.map((c) => [c.id, c.title] as const));
  const skillsByCourse = new Map<string, SkillReport[]>();
  for (const s of mastery.skills) skillsByCourse.set(s.course_id, [...(skillsByCourse.get(s.course_id) ?? []), s]);
  const meta = new Map(ACADEMY_SKILLS.map((s) => [s.skill_id, s] as const));

  const courses = mastery.courses.map((summary): CourseReport => {
    const own = skillsByCourse.get(summary.course_id) ?? [];
    const measured = own.filter((s) => s.status !== 'unknown');
    const done = own.filter((s) => isDone(input, s.skill_id)).length;
    const evidence = own.reduce((n, s) => ({ quiz: n.quiz + s.evidence.quiz, lab: n.lab + s.evidence.lab, explain: n.explain + s.evidence.explain }), { quiz: 0, lab: 0, explain: 0 });
    const withLabs = own.filter((s) => (meta.get(s.skill_id)?.lab_ids.length ?? 0) > 0);
    const quizOnly = own.filter((s) => s.status === 'mastered' && (meta.get(s.skill_id)?.lab_ids.length ?? 0) > 0 && s.evidence.lab === 0).length;
    const verdict: CourseVerdict = done === own.length ? 'mastered' : done >= own.length * 0.7 ? 'solid' : measured.length > 0 || done > 0 ? 'in_progress' : 'not_started';
    return {
      course_id: summary.course_id,
      title: titles.get(summary.course_id) ?? summary.course_id,
      skills: summary.skills,
      by_status: summary.by_status,
      done,
      mean_effective: summary.mean_effective,
      confidence: measured.length === 0 ? null : measured.reduce((n, s) => n + s.confidence, 0) / measured.length,
      evidence,
      verdict,
      lab_coverage: { with_labs: withLabs.length, with_lab_evidence: withLabs.filter((s) => s.evidence.lab > 0).length },
      quiz_only_mastery: quizOnly,
    };
  });

  const measuredAll = mastery.skills.filter((s) => s.status !== 'unknown');
  const confident = measuredAll.filter((s) => s.confidence >= 0.5);
  const strengths = [...confident].filter((s) => s.status === 'mastered').sort((a, b) => b.effective - a.effective).slice(0, 5).map(line);
  const gaps = [...measuredAll].filter((s) => s.status === 'weak' || s.status === 'learning').sort((a, b) => a.effective - b.effective).slice(0, 5).map(line);
  const quizOnlyTotal = courses.reduce((n, c) => n + c.quiz_only_mastery, 0);
  const caveats: AcademyReportView['caveats'][number][] = [];
  if (measuredAll.length === 0) caveats.push('nothing_measured');
  if (quizOnlyTotal > 0) caveats.push('quiz_only_mastery');
  if (measuredAll.length > 0 && measuredAll.filter((s) => s.confidence < 0.5).length > measuredAll.length / 2) caveats.push('thin_evidence');
  if (measuredAll.some((s) => s.status === 'review_due')) caveats.push('review_overdue');

  return {
    generated_at: now.toISOString(),
    overall: {
      skills: mastery.skills.length,
      measured: measuredAll.length,
      mastered: mastery.skills.filter((s) => s.status === 'mastered').length,
      weak: mastery.skills.filter((s) => s.status === 'weak').length,
      review_due: mastery.skills.filter((s) => s.status === 'review_due').length,
      mean_effective: measuredAll.length === 0 ? null : measuredAll.reduce((n, s) => n + s.effective, 0) / measuredAll.length,
      evidence_items: mastery.skills.reduce((n, s) => n + s.evidence.quiz + s.evidence.lab + s.evidence.explain, 0),
    },
    courses,
    strengths,
    gaps,
    caveats,
  };
}

/* ------------------------------------------------------------------------------------------------
 * The periodic report
 * ---------------------------------------------------------------------------------------------- */

export type AdviceCode =
  | 'start_diagnostic'
  | 'spread_sessions'
  | 'test_yourself'
  | 'clear_reviews'
  | 'run_labs'
  | 'interleave'
  | 'relearn_weak'
  | 'keep_going';

export interface Advice {
  readonly code: AdviceCode;
  /** Numbers the UI drops into the sentence; never a judgement, always a measurement. */
  readonly params: Readonly<Record<string, number>>;
}

export interface PeriodicMetrics {
  readonly study_minutes: number;
  readonly active_days: number;
  readonly quizzes: number;
  /** 0..1 over the quizzes answered inside the window; 0 when there were none. */
  readonly quiz_accuracy: number;
  readonly labs_passed: number;
  readonly labs_failed: number;
  readonly explains: number;
  readonly reviews: number;
  readonly reviews_correct: number;
  /** Distinct courses touched by quiz answers inside the window. */
  readonly courses_touched: number;
}

export interface PeriodicReport {
  readonly window: { readonly from: string; readonly to: string; readonly days: number };
  readonly metrics: PeriodicMetrics;
  readonly advice: readonly Advice[];
  readonly reviews_due: number;
}

const DAY_MS = 86_400_000;

/**
 * The last N days, read as a pattern rather than a score.
 *
 * Every advice line is a measurement the learner can act on (few active days, no self-testing, a
 * review backlog) plus the research that says it matters. None of it claims causation: the report
 * says "learners who space their sessions remember more", not "you would have scored higher if…".
 * Deterministic, and empty-safe: a learner with no data gets one honest suggestion, not a wall of
 * invented insight.
 */
export function periodicReport(store: PersonalStore, now: Date, days = 14): PeriodicReport {
  const span = Math.max(1, Math.min(120, Math.round(days)));
  const from = new Date(now.getTime() - span * DAY_MS);
  const inside = (iso: string): boolean => {
    const t = new Date(iso).getTime();
    return t >= from.getTime() && t <= now.getTime();
  };

  const sessions = store.log.sessions.filter((session) => inside(session.at));
  const quizzes = store.log.quiz.filter((entry) => inside(entry.at));
  const attempts = store.log.attempts.filter((entry) => inside(entry.at));
  const explains = store.log.explains.filter((entry) => inside(entry.at));
  const reviews = store.log.memory_reviews.filter((entry) => inside(entry.at));

  const courses = new Set<string>();
  for (const quiz of quizzes) {
    const skillId = skillOfLesson(quiz.lesson);
    const courseId = skillId === undefined ? undefined : academySkillById(skillId)?.course_id;
    if (courseId !== undefined) courses.add(courseId);
  }

  const metrics: PeriodicMetrics = {
    study_minutes: sessions.reduce((n, session) => n + session.minutes, 0),
    active_days: new Set(sessions.map((session) => session.date)).size,
    quizzes: quizzes.length,
    quiz_accuracy: quizzes.length === 0 ? 0 : quizzes.filter((quiz) => quiz.correct).length / quizzes.length,
    labs_passed: attempts.filter((attempt) => attempt.passed).length,
    labs_failed: attempts.filter((attempt) => !attempt.passed).length,
    explains: explains.length,
    reviews: reviews.length,
    reviews_correct: reviews.filter((review) => review.correct).length,
    courses_touched: courses.size,
  };

  const due = memorySummary(store, now).due;
  const advice: Advice[] = [];
  const push = (code: AdviceCode, params: Record<string, number> = {}): void => {
    if (!advice.some((entry) => entry.code === code)) advice.push({ code, params });
  };

  if (store.log.diagnostics.length === 0 && store.log.quiz.length === 0) {
    push('start_diagnostic');
  } else {
    // Spacing: many short days beat one long one (Cepeda et al., 2006).
    if (metrics.study_minutes > 0 && metrics.active_days < Math.ceil(span * 0.4)) {
      push('spread_sessions', { active_days: metrics.active_days, days: span });
    }
    // Retrieval: reading without being tested feels productive and retains less (Roediger & Karpicke, 2006).
    if (store.log.completed.length > 0 && metrics.quizzes < 3) {
      push('test_yourself', { quizzes: metrics.quizzes });
    }
    // The memory queue is the cheapest fix when it is behind.
    if (due > 8) push('clear_reviews', { due });
    // Reading without running anything leaves mastery resting on multiple-choice alone.
    if (store.log.completed.length > 0 && metrics.labs_passed === 0 && metrics.labs_failed === 0) {
      push('run_labs', { lessons: store.log.completed.length });
    }
    // Interleaving: one course only is a block, and blocks transfer worse (Rohrer & Taylor, 2007).
    if (metrics.courses_touched === 1 && metrics.quizzes >= 6) push('interleave', { quizzes: metrics.quizzes });
    if (metrics.quizzes >= 6 && metrics.quiz_accuracy < 0.5) {
      push('relearn_weak', { accuracy: Math.round(metrics.quiz_accuracy * 100) });
    }
    if (metrics.quizzes >= 6 && metrics.quiz_accuracy >= 0.8 && metrics.active_days >= 3) {
      push('keep_going', { accuracy: Math.round(metrics.quiz_accuracy * 100), active_days: metrics.active_days });
    }
  }

  return {
    window: { from: from.toISOString(), to: now.toISOString(), days: span },
    metrics,
    advice: advice.slice(0, 4),
    reviews_due: due,
  };
}
