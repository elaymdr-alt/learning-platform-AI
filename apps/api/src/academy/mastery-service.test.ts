import { ACADEMY_COURSES, ACADEMY_SKILLS } from '@lpa/content';
import { restoreStore, serializeStore } from '@lpa/persistence';
import { isErr } from '@lpa/shared-kernel';
import type { IncomingMessage } from 'node:http';
import { describe, expect, it } from 'vitest';

import { PersonalStore, type ExerciseAttempt } from '../coach/store.js';
import { compose } from '../wiring.js';

import { masteryReport, recordLabRun, recordLessonRead, recordQuizAnswer } from './mastery-service.js';
import { academyRoutes } from './routes.js';

const T0 = new Date('2026-04-01T08:00:00Z');
const hours = (n: number): Date => new Date(T0.getTime() + n * 3_600_000);
const stateOf = (store: PersonalStore, id: string) => store.log.mastery.find((m) => m.skill_id === id);

/** The service reads the attempt log (the run being recorded is its last entry), so tests append first. */
function attempt(store: PersonalStore, exerciseId: string, passed: boolean, at: Date): void {
  const entry: ExerciseAttempt = { exercise_id: exerciseId, passed, passed_tests: passed ? 4 : 1, total_tests: 4, code_hash: `h${store.log.attempts.length}`, at: at.toISOString() };
  store.log.attempts.push(entry);
}
function run(store: PersonalStore, exerciseId: string, passed: boolean, at: Date, extra: { hints?: number; solution_viewed?: boolean } = {}): void {
  attempt(store, exerciseId, passed, at);
  recordLabRun(store, { exercise_id: exerciseId, passed, ...extra }, at);
}

describe('quiz answers and lessons feed the skill of their chapter', () => {
  it('credits a sure correct answer to the right skill and ignores unknown lessons', () => {
    const store = new PersonalStore();
    recordQuizAnswer(store, 'python-c7-l1', true, true, T0);
    expect(stateOf(store, 'python-c7')?.counts.quiz).toBe(1);
    expect(stateOf(store, 'python-c7')!.p_known).toBeGreaterThan(0.1);
    recordQuizAnswer(store, 'no-such-lesson', true, true, T0);
    expect(store.log.mastery).toHaveLength(1);
  });

  it('an unsure correct answer proves less than a sure one', () => {
    const sure = new PersonalStore();
    const unsure = new PersonalStore();
    recordQuizAnswer(sure, 'python-c7-l1', true, true, T0);
    recordQuizAnswer(unsure, 'python-c7-l1', true, false, T0);
    expect(stateOf(sure, 'python-c7')!.p_known).toBeGreaterThan(stateOf(unsure, 'python-c7')!.p_known);
  });

  it('reading a lesson teaches but does not count as measured evidence', () => {
    const store = new PersonalStore();
    recordLessonRead(store, 'python-c7-l1', T0);
    expect(stateOf(store, 'python-c7')!.evidence_mass).toBe(0);
    expect(masteryReport(store, T0).skills.find((s) => s.skill_id === 'python-c7')!.status).toBe('unknown');
  });
});

describe('lab runs as evidence', () => {
  it('blames only the primary skill for a first failure and ignores later failures (iterating is normal)', () => {
    const store = new PersonalStore();
    run(store, 'lab-rag', false, T0);
    expect(stateOf(store, 'rag-c2')!.counts.lab).toBe(1);
    expect(stateOf(store, 'rag-c3')).toBeUndefined();
    run(store, 'lab-rag', false, hours(0.1));
    run(store, 'lab-rag', false, hours(0.2));
    expect(stateOf(store, 'rag-c2')!.counts.lab).toBe(1);
  });

  it('a pass credits every skill the lab trains, and a pass right after is not counted twice', () => {
    const store = new PersonalStore();
    run(store, 'lab-rag', true, T0);
    for (const id of ['rag-c2', 'rag-c3', 'rag-c4']) expect(stateOf(store, id)!.counts.lab).toBe(1);
    run(store, 'lab-rag', true, hours(0.5));
    expect(stateOf(store, 'rag-c2')!.counts.lab).toBe(1);
    run(store, 'lab-rag', true, hours(30));
    expect(stateOf(store, 'rag-c2')!.counts.lab).toBe(2);
  });

  it('hints, many attempts and a peeked solution weaken or cancel the credit', () => {
    const clean = new PersonalStore();
    run(clean, 'lab-python', true, T0);
    const hinted = new PersonalStore();
    run(hinted, 'lab-python', true, T0, { hints: 2 });
    const peeked = new PersonalStore();
    run(peeked, 'lab-python', true, T0, { solution_viewed: true });
    const grind = new PersonalStore();
    for (let i = 0; i < 4; i += 1) run(grind, 'lab-python', false, hours(i * 0.1));
    run(grind, 'lab-python', true, hours(1));
    const id = clean.log.mastery[0]!.skill_id;
    expect(clean.log.mastery[0]!.p_known).toBeGreaterThan(hinted.log.mastery[0]!.p_known);
    expect(stateOf(peeked, id)!.evidence_mass).toBe(0);
    // Four failures then a pass: the pass counts as hinted, so it cannot lift the estimate above the clean single pass.
    expect(stateOf(grind, id)!.p_known).toBeLessThan(clean.log.mastery[0]!.p_known);
  });

  it('ignores exercises that no chapter teaches', () => {
    const store = new PersonalStore();
    run(store, 'fin-backtest', true, T0);
    run(store, 'lab-android-kotlin', true, T0);
    expect(store.log.mastery).toHaveLength(0);
  });
});

describe('persistence', () => {
  it('survives a restart through the same file snapshot as the rest of the log', () => {
    const before = new PersonalStore();
    recordQuizAnswer(before, 'python-c7-l1', true, true, T0);
    run(before, 'lab-rag', true, hours(1));
    const after = new PersonalStore();
    restoreStore(after, serializeStore(before));
    expect(after.log.mastery).toEqual(before.log.mastery);
    expect(after.log.mastery.length).toBe(4);
    // and keeps updating from the restored state, not from scratch
    recordQuizAnswer(after, 'python-c7-l1', true, true, hours(2));
    expect(stateOf(after, 'python-c7')!.counts.quiz).toBe(2);
  });
});

describe('report', () => {
  it('lists every skill and course, unknown until measured', () => {
    const report = masteryReport(new PersonalStore(), T0);
    expect(report.skills).toHaveLength(ACADEMY_SKILLS.length);
    expect(report.courses).toHaveLength(ACADEMY_COURSES.length);
    expect(report.skills.every((s) => s.status === 'unknown')).toBe(true);
    expect(report.courses.every((c) => c.mean_effective === null)).toBe(true);
  });

  it('summarises a course from its measured skills only', () => {
    const store = new PersonalStore();
    run(store, 'lab-python', true, T0);
    for (let i = 0; i < 3; i += 1) recordQuizAnswer(store, 'python-c2-l1', true, true, hours(i));
    const python = masteryReport(store, hours(4)).courses.find((c) => c.course_id === 'python')!;
    expect(python.by_status.unknown).toBeLessThan(python.skills);
    expect(python.mean_effective).toBeGreaterThan(0.3);
  });
});

describe('HTTP: answering a quiz updates the mastery report', () => {
  it('records the answer with its confidence tick and shows it in GET /academy/mastery', async () => {
    const composed = await compose({ LPA_LOG_LEVEL: 'error' });
    if (isErr(composed)) throw new Error('composition failed');
    const coach = composed.value.deps.coach!;
    const lesson = ACADEMY_COURSES[0]!.chapters[0]!.lessons[0]!;
    const skillId = ACADEMY_COURSES[0]!.chapters[0]!.id;
    const req = (method: string): IncomingMessage => ({ method }) as IncomingMessage;
    const quiz = await academyRoutes(coach, req('POST'), `/academy/lessons/${lesson.id}/quiz`, async () => ({ ok: true as const, value: { index: 0, choice: lesson.quiz[0]!.answer_index, sure: true } }));
    expect(quiz?.status).toBe(200);
    const mastery = await academyRoutes(coach, req('GET'), '/academy/mastery', async () => ({ ok: true as const, value: {} }));
    const skill = (mastery!.body as { skills: { skill_id: string; evidence: { quiz: number }; p_known: number }[] }).skills.find((s) => s.skill_id === skillId)!;
    expect(skill.evidence.quiz).toBe(1);
    expect(skill.p_known).toBeGreaterThan(0.1);
  });
});
