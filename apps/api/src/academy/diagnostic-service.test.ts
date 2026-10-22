import { ACADEMY_CATALOG, PENDING_PLACEMENT, diagnosticPool } from '@lpa/content';
import { describe, expect, it } from 'vitest';

import { PersonalStore } from '../coach/store.js';

import { answerDiagnostic, latestDiagnostic, startDiagnostic } from './diagnostic-service.js';
import { dossier } from './dossier-service.js';

const T0 = new Date('2026-06-01T08:00:00Z');
const POOL = new Map(diagnosticPool().map((item) => [item.item_id, item] as const));

function answerAll(store: PersonalStore, correct: boolean): string {
  const started = startDiagnostic(store, T0);
  for (const question of started.questions) {
    const item = POOL.get(question.item_id);
    if (item === undefined) throw new Error(`unknown item ${question.item_id}`);
    const choice = correct ? item.answer_index : (item.answer_index + 1) % item.options.length;
    const outcome = answerDiagnostic(store, started.session_id, question.item_id, choice, true, T0);
    expect(outcome.ok).toBe(true);
  }
  return started.session_id;
}

describe('the comprehensive diagnostic', () => {
  it('serves two questions per course and never leaks the answer', () => {
    const store = new PersonalStore();
    const started = startDiagnostic(store, T0);
    expect(started.questions).toHaveLength(ACADEMY_CATALOG.length * 2);
    expect(new Set(started.questions.map((question) => question.course_id)).size).toBe(ACADEMY_CATALOG.length);
    for (const question of started.questions) {
      expect(question.options).toHaveLength(4);
      expect(question).not.toHaveProperty('answer_index');
      expect(question).not.toHaveProperty('why');
    }
    expect(started.answered).toBe(0);
    expect(started.done).toBe(false);
  });

  it('records every answer as real quiz evidence and places the chapters it got right', () => {
    const store = new PersonalStore();
    const sessionId = answerAll(store, true);
    expect(store.log.quiz).toHaveLength(ACADEMY_CATALOG.length * 2);
    expect(store.log.mastery.length).toBeGreaterThan(0);
    expect(store.log.placed.length).toBe(ACADEMY_CATALOG.length * 2);
    expect(store.log.placed.every((entry) => entry.verdict === 'inferred_known')).toBe(true);
    expect(store.log.diagnostics[0]?.id).toBe(sessionId);
    expect(store.log.diagnostics[0]?.done).toBe(true);
  });

  it('places an all-correct sitting at the top and an all-wrong one at the bottom', () => {
    const good = new PersonalStore();
    answerAll(good, true);
    const goodResult = latestDiagnostic(good, T0);
    expect(goodResult?.analysis.overall.level).toBe('advanced');
    expect(goodResult?.analysis.overall.accuracy).toBe(1);

    const bad = new PersonalStore();
    answerAll(bad, false);
    const badResult = latestDiagnostic(bad, T0);
    expect(badResult?.analysis.overall.level).toBe('beginner');
    expect(badResult?.analysis.overall.accuracy).toBe(0);
    expect(badResult?.analysis.start_here).not.toBeNull();
  });

  it('refuses a second answer to the same question and answers after the exam is finished', () => {
    const store = new PersonalStore();
    const started = startDiagnostic(store, T0);
    const first = started.questions[0]!;
    expect(answerDiagnostic(store, started.session_id, first.item_id, 0, true, T0).ok).toBe(true);
    expect(answerDiagnostic(store, started.session_id, first.item_id, 1, true, T0)).toEqual({ ok: false, code: 'already_answered' });

    const other = startDiagnostic(store, T0);
    for (const question of other.questions) answerDiagnostic(store, other.session_id, question.item_id, 0, true, T0);
    expect(answerDiagnostic(store, other.session_id, other.questions[0]!.item_id, 0, true, T0)).toEqual({ ok: false, code: 'finished' });
  });

  it('rejects a question that belongs to another sitting', () => {
    const store = new PersonalStore();
    const a = startDiagnostic(store, T0);
    expect(answerDiagnostic(store, a.session_id, 'python-c1-l1#999', 0, true, T0)).toEqual({ ok: false, code: 'not_in_exam' });
  });

  it('has no result before the first finished sitting', () => {
    expect(latestDiagnostic(new PersonalStore(), T0)).toBeNull();
  });

  it('accepts "I don\'t know" as the choice one past the options, and only that one', () => {
    const store = new PersonalStore();
    const started = startDiagnostic(store, T0);
    const first = started.questions[0]!;

    expect(answerDiagnostic(store, started.session_id, first.item_id, first.options.length + 1, true, T0)).toEqual({ ok: false, code: 'bad_choice' });
    expect(answerDiagnostic(store, started.session_id, first.item_id, -1, true, T0)).toEqual({ ok: false, code: 'bad_choice' });
    expect(answerDiagnostic(store, started.session_id, first.item_id, first.options.length, true, T0).ok).toBe(true);

    const answer = store.log.diagnostics[0]?.answers[first.item_id];
    expect(answer).toEqual({ correct: false, sure: true, dont_know: true });
    expect(store.log.quiz[0]?.dont_know).toBe(true);
    expect(store.log.quiz[0]?.correct).toBe(false);
    // The chapter is recorded as declared ignorance, not as a wrong guess.
    const mastery = store.log.mastery.find((entry) => entry.skill_id === first.skill_id);
    expect(mastery?.counts.dont_know).toBe(1);
    expect(mastery?.p_known).toBeLessThan(0.25);
  });

  it('scores a sitting of only "I don\'t know" below an all-wrong one', () => {
    const blank = new PersonalStore();
    const started = startDiagnostic(blank, T0);
    for (const question of started.questions) answerDiagnostic(blank, started.session_id, question.item_id, question.options.length, true, T0);
    const blankResult = latestDiagnostic(blank, T0);

    const wrong = new PersonalStore();
    answerAll(wrong, false);
    const wrongResult = latestDiagnostic(wrong, T0);

    expect(blankResult?.analysis.overall.dont_know).toBe(started.questions.length);
    expect(blankResult?.analysis.overall.mean_p_known).toBeLessThan(wrongResult?.analysis.overall.mean_p_known ?? 0);
    expect(blankResult?.analysis.courses.every((course) => course.asked === 0 || course.unfamiliar)).toBe(true);
    // Every chapter it touched is a declared gap, so the planner sees work to do rather than a skip.
    expect(blank.log.placed.every((entry) => entry.verdict === 'unknown')).toBe(true);
  });
});

describe('the educational dossier', () => {
  it('holds every course, a chapter-level roadmap and today\'s plan, even for a brand-new learner', () => {
    const store = new PersonalStore();
    const view = dossier(store, T0);
    expect(view.courses).toHaveLength(ACADEMY_CATALOG.filter((c) => !PENDING_PLACEMENT.has(c.id)).length);
    expect(view.courses.every((course) => course.chapters.length > 0)).toBe(true);
    expect(view.courses.every((course) => course.chapters.every((chapter) => chapter.lesson_id !== ''))).toBe(true);
    expect(view.today.actions.length).toBeGreaterThan(0);
    expect(view.diagnostic).toBeNull();
    expect(view.report.advice[0]?.code).toBe('start_diagnostic');
    expect(view.activity.quizzes).toBe(0);
  });

  it('shows the diagnostic result and opens the memory queue once there is evidence', () => {
    const store = new PersonalStore();
    answerAll(store, true);
    const view = dossier(store, T0);
    expect(view.diagnostic?.level).toBe('advanced');
    expect(view.activity.diagnostic_sittings).toBe(1);
    expect(view.memory.total).toBeGreaterThan(0);
    // The learner has evidence, so the "take the diagnostic" advice is gone.
    expect(view.report.advice.map((advice) => advice.code)).not.toContain('start_diagnostic');
  });

  it('links each chapter to the lesson that comes next, not to the first lesson for ever', () => {
    const store = new PersonalStore();
    const first = dossier(store, T0).courses.find((course) => course.course_id === 'python')?.chapters[0];
    expect(first).toBeDefined();
    store.log.completed.push(first!.lesson_id);
    const after = dossier(store, T0).courses.find((course) => course.course_id === 'python')?.chapters[0];
    expect(after?.lesson_id).not.toBe(first?.lesson_id);
  });
});
