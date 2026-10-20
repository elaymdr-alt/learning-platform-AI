import { ACADEMY_COURSES, ACADEMY_SKILLS } from '@lpa/content';
import { describe, expect, it } from 'vitest';

import { PersonalStore } from '../coach/store.js';

import { recordEvidence, recordLabRun, recordQuizAnswer } from './mastery-service.js';
import { academyReport } from './report-service.js';

const T0 = new Date('2026-09-01T08:00:00Z');
const at = (minutes: number): Date => new Date(T0.getTime() + minutes * 60_000);

function attempt(store: PersonalStore, exerciseId: string, passed: boolean, when: Date): void {
  store.log.attempts.push({ exercise_id: exerciseId, passed, passed_tests: passed ? 4 : 0, total_tests: 4, code_hash: `h${store.log.attempts.length}`, at: when.toISOString() });
}

describe('academy report', () => {
  it('says plainly that nothing is measured yet', () => {
    const report = academyReport(new PersonalStore(), T0);
    expect(report.overall).toMatchObject({ skills: ACADEMY_SKILLS.length, measured: 0, mastered: 0, mean_effective: null, evidence_items: 0 });
    expect(report.caveats).toEqual(['nothing_measured']);
    expect(report.courses).toHaveLength(ACADEMY_COURSES.length);
    expect(report.courses.every((c) => c.verdict === 'not_started' && c.mean_effective === null && c.confidence === null)).toBe(true);
    expect(report.strengths).toEqual([]);
    expect(report.gaps).toEqual([]);
  });

  it('counts evidence, finds strengths and gaps, and grades the course honestly', () => {
    const store = new PersonalStore();
    attempt(store, 'lab-python', true, T0);
    recordLabRun(store, { exercise_id: 'lab-python', passed: true }, T0);
    for (let i = 0; i < 6; i += 1) recordQuizAnswer(store, 'python-c2-l1', true, true, at(i + 1));
    for (let i = 0; i < 3; i += 1) recordQuizAnswer(store, 'python-c3-l1', false, true, at(10 + i));
    const report = academyReport(store, at(30));
    const python = report.courses.find((c) => c.course_id === 'python')!;
    expect(python.verdict).toBe('in_progress');
    expect(python.evidence.quiz).toBe(9);
    expect(python.evidence.lab).toBeGreaterThanOrEqual(1);
    expect(python.by_status.weak).toBe(1);
    expect(report.gaps.map((g) => g.skill_id)).toContain('python-c3');
    expect(report.strengths.every((s) => s.status === 'mastered' && s.confidence >= 0.5)).toBe(true);
  });

  it('flags mastery that rests on quizzes alone when a lab exists and was never run', () => {
    const store = new PersonalStore();
    recordEvidence(store, 'rag-c4', { kind: 'explain', score: 0.95 }, T0);
    for (let i = 0; i < 6; i += 1) recordQuizAnswer(store, 'rag-c4-l1', true, true, at(i + 1));
    const report = academyReport(store, at(20));
    const rag = report.courses.find((c) => c.course_id === 'rag')!;
    expect(rag.by_status.mastered).toBe(1);
    expect(rag.quiz_only_mastery).toBe(1);
    expect(rag.lab_coverage.with_lab_evidence).toBe(0);
    expect(report.caveats).toContain('quiz_only_mastery');
  });

  it('marks faded mastery as overdue and counts a placed-known course as done', () => {
    const store = new PersonalStore();
    attempt(store, 'lab-python', true, T0);
    recordLabRun(store, { exercise_id: 'lab-python', passed: true }, T0);
    // Six sure answers: enough quiz evidence on its own to call the chapter mastered, so it can fade into review.
    for (let i = 0; i < 6; i += 1) recordQuizAnswer(store, 'python-c2-l1', true, true, at(i + 1));
    const late = academyReport(store, new Date(T0.getTime() + 90 * 86_400_000));
    expect(late.caveats).toContain('review_overdue');
    store.log.placed.push(...Array.from({ length: 8 }, (_, i) => ({ skill_id: `programming-foundations-c${i + 1}`, verdict: 'known' as const, at: T0.toISOString() })));
    const placed = academyReport(store, at(30));
    expect(placed.courses.find((c) => c.course_id === 'programming-foundations')).toMatchObject({ done: 8, verdict: 'mastered' });
  });
});
