import { describe, expect, it } from 'vitest';

import { ACADEMY_CATALOG } from './catalog.js';
import { analyseDiagnostic, buildExam, DONT_KNOW_PENALTY, diagnosticPool, levelOf, toQuestion, type DiagnosticAnswer } from './diagnostic.js';

const T0 = new Date('2026-06-01T08:00:00Z');
const POOL = diagnosticPool();

const answersFor = (exam: readonly { item_id: string }[], correct: boolean): DiagnosticAnswer[] =>
  exam.map((item) => ({ item_id: item.item_id, correct, sure: true }));

describe('the diagnostic exam', () => {
  it('draws only four-option questions from the real bank', () => {
    expect(POOL.length).toBeGreaterThan(2000);
    expect(POOL.every((item) => item.options.length === 4)).toBe(true);
    expect(POOL.every((item) => item.answer_index >= 0 && item.answer_index < 4)).toBe(true);
  });

  it('touches every course and interleaves them instead of blocking by subject', () => {
    const exam = buildExam(POOL, { per_course: 2, seed: 7 });
    const courses = new Set(exam.map((item) => item.course_id));
    expect(courses.size).toBe(ACADEMY_CATALOG.length);
    expect(exam.length).toBe(ACADEMY_CATALOG.length * 2);
    // The first round is one question per course: no course appears twice before another appears once.
    const firstRound = exam.slice(0, ACADEMY_CATALOG.length).map((item) => item.course_id);
    expect(new Set(firstRound).size).toBe(firstRound.length);
  });

  it('asks different chapters of the same course, not two questions from one chapter', () => {
    const exam = buildExam(POOL, { per_course: 2, seed: 3 });
    const byCourse = new Map<string, string[]>();
    for (const item of exam) byCourse.set(item.course_id, [...(byCourse.get(item.course_id) ?? []), item.skill_id]);
    for (const skills of byCourse.values()) expect(new Set(skills).size).toBe(skills.length);
  });

  it('is deterministic for a seed and different across seeds', () => {
    const a = buildExam(POOL, { per_course: 2, seed: 11 }).map((item) => item.item_id);
    const b = buildExam(POOL, { per_course: 2, seed: 11 }).map((item) => item.item_id);
    const c = buildExam(POOL, { per_course: 2, seed: 12 }).map((item) => item.item_id);
    expect(a).toEqual(b);
    expect(a).not.toEqual(c);
  });

  it('never serves the answer or the explanation to the client', () => {
    const question = toQuestion(buildExam(POOL, { size: 1 })[0]!);
    expect(question).not.toHaveProperty('answer_index');
    expect(question).not.toHaveProperty('why');
  });

  it('honours a hard size cap', () => {
    expect(buildExam(POOL, { size: 10 })).toHaveLength(10);
  });
});

describe('the multi-layer analysis', () => {
  it('places a learner who answers everything correctly at the top', () => {
    const exam = buildExam(POOL, { per_course: 2, seed: 5 });
    const analysis = analyseDiagnostic(answersFor(exam, true), exam, T0);
    expect(analysis.overall.asked).toBe(exam.length);
    expect(analysis.overall.accuracy).toBe(1);
    expect(analysis.overall.level).toBe('advanced');
    expect(analysis.strongest).toHaveLength(3);
    expect(analysis.weakest).toHaveLength(3);
    expect(analysis.start_here).not.toBeNull();
  });

  it('places a learner who answers everything wrong at the bottom and still says where to start', () => {
    const exam = buildExam(POOL, { per_course: 2, seed: 5 });
    const analysis = analyseDiagnostic(answersFor(exam, false), exam, T0);
    expect(analysis.overall.accuracy).toBe(0);
    expect(analysis.overall.level).toBe('beginner');
    expect(analysis.start_here?.lesson_id).toBeTruthy();
  });

  it('reports coverage honestly instead of pretending two questions prove a course', () => {
    const exam = buildExam(POOL, { per_course: 2, seed: 5 });
    const analysis = analyseDiagnostic(answersFor(exam, true), exam, T0);
    const touched = analysis.courses.filter((course) => course.asked > 0);
    expect(touched).toHaveLength(ACADEMY_CATALOG.length);
    for (const course of touched) {
      expect(course.skills_asked).toBe(2);
      expect(course.confidence).toBeLessThan(0.6);
      expect(course.skills_total).toBeGreaterThanOrEqual(course.skills_asked);
    }
    // Every touched chapter got its own estimate: the skill layer is not an average of the course.
    expect(analysis.skills).toHaveLength(exam.length);
  });

  it('weights a confident answer above a guessed one', () => {
    const exam = buildExam(POOL, { per_course: 1, seed: 9 }).slice(0, 6);
    const sure = analyseDiagnostic(exam.map((item) => ({ item_id: item.item_id, correct: true, sure: true })), exam, T0);
    const unsure = analyseDiagnostic(exam.map((item) => ({ item_id: item.item_id, correct: true, sure: false })), exam, T0);
    expect(sure.overall.mean_p_known).toBeGreaterThan(unsure.overall.mean_p_known);
  });

  it('ignores answers that are not part of the exam', () => {
    const exam = buildExam(POOL, { per_course: 1, seed: 2 }).slice(0, 3);
    const analysis = analyseDiagnostic([{ item_id: 'not-a-real-item#0', correct: true, sure: true }], exam, T0);
    expect(analysis.overall.asked).toBe(0);
    expect(analysis.overall.level).toBe('beginner');
  });
});

describe('the "I don\'t know" answer', () => {
  it('scores below a wrong answer and drives a fully-blank course negative', () => {
    const exam = buildExam(POOL, { per_course: 2, seed: 5 });
    const wrong = analyseDiagnostic(answersFor(exam, false), exam, T0);
    const blank = analyseDiagnostic(
      exam.map((item) => ({ item_id: item.item_id, correct: false, sure: false, dont_know: true })),
      exam,
      T0,
    );
    expect(blank.overall.mean_p_known).toBeLessThan(wrong.overall.mean_p_known);
    // Below the 25% a blind guess on four options earns: the model is told the subject is absent.
    expect(blank.overall.mean_p_known).toBeLessThan(0.25);
    expect(blank.overall.dont_know).toBe(exam.length);

    const blankCourse = blank.courses.find((course) => course.asked > 0);
    expect(blankCourse?.unfamiliar).toBe(true);
    expect(blankCourse?.score).toBeLessThan(0);
    // ...and it is not "0%, just untested": without the penalty the score would sit at ~0.
    const unpenalised = 0.6 * (blankCourse?.mean_p_known ?? 0);
    expect(unpenalised).toBeGreaterThanOrEqual(0);
    expect(blankCourse?.score).toBeLessThan(unpenalised - DONT_KNOW_PENALTY + 0.01);
  });

  it('keeps declared ignorance apart from wrong answers in the counts', () => {
    const exam = buildExam(POOL, { per_course: 1, seed: 4 }).slice(0, 4);
    const analysis = analyseDiagnostic(
      exam.map((item, index) => ({ item_id: item.item_id, correct: false, sure: false, dont_know: index < 2 })),
      exam,
      T0,
    );
    expect(analysis.overall.asked).toBe(4);
    expect(analysis.overall.correct).toBe(0);
    expect(analysis.overall.dont_know).toBe(2);
    expect(analysis.skills.filter((skill) => skill.dont_know === 1)).toHaveLength(2);
  });

  it('ends at beginner with zero accuracy when the whole sitting is "I don\'t know"', () => {
    const exam = buildExam(POOL, { per_course: 1, seed: 6 }).slice(0, 3);
    const analysis = analyseDiagnostic(
      exam.map((item) => ({ item_id: item.item_id, correct: false, sure: true, dont_know: true })),
      exam,
      T0,
    );
    expect(analysis.overall.correct).toBe(0);
    expect(analysis.overall.accuracy).toBe(0);
    expect(analysis.overall.level).toBe('beginner');
  });
});

describe('level thresholds', () => {
  it('map a placement score onto four bands', () => {
    expect(levelOf(0.9)).toBe('advanced');
    expect(levelOf(0.6)).toBe('intermediate');
    expect(levelOf(0.4)).toBe('foundation');
    expect(levelOf(0.1)).toBe('beginner');
  });
});
