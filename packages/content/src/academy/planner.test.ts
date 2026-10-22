import { describe, expect, it } from 'vitest';

import { applyEvidence, initialMastery, type SkillMastery } from './mastery.js';
import { blockedBy, isDone, planToday, roadmap, type PlannerInput } from './planner.js';
import { PENDING_PLACEMENT, studyOrder } from './graph.js';
import { ACADEMY_COURSES } from './courses/index.js';
import { ACADEMY_SKILLS, academySkillById } from './skills.js';

const NOW = new Date('2026-07-01T08:00:00Z');
const day = (n: number): Date => new Date(NOW.getTime() - n * 86_400_000);

/** A chapter proven by a lab and several sure quiz answers, `daysAgo` days before NOW. */
function mastered(skillId: string, daysAgo = 0): SkillMastery {
  let m = initialMastery(skillId);
  const at = day(daysAgo);
  m = applyEvidence(m, { kind: 'lab', passed: true }, at);
  for (let i = 0; i < 6; i += 1) m = applyEvidence(m, { kind: 'quiz', correct: true }, new Date(at.getTime() + (i + 1) * 60_000));
  return m;
}
function weak(skillId: string): SkillMastery {
  let m = initialMastery(skillId);
  for (let i = 0; i < 3; i += 1) m = applyEvidence(m, { kind: 'quiz', correct: false }, new Date(NOW.getTime() - (3 - i) * 60_000));
  return m;
}
const input = (extra: Partial<PlannerInput> = {}): PlannerInput => ({ now: NOW, masteries: {}, completed_lessons: new Set(), passed_exercises: new Set(), ...extra });
const order = studyOrder();

describe('planToday', () => {
  it('starts a new learner with the lessons of the very first chapter, filling about the daily minutes', () => {
    const plan = planToday(input());
    expect(plan[0]!.skill_id).toBe(order[0]);
    expect(plan[0]!.kind).toBe('lesson');
    expect(plan.every((a) => a.skill_id === order[0] || order.indexOf(a.skill_id) > 0)).toBe(true);
    const minutes = plan.reduce((n, a) => n + a.minutes, 0);
    expect(minutes).toBeGreaterThanOrEqual(60);
    expect(minutes).toBeLessThanOrEqual(95);
  });

  it('moves on when a chapter is mastered', () => {
    const first = order[0] as string;
    const plan = planToday(input({ masteries: { [first]: mastered(first) } }));
    expect(isDone(input({ masteries: { [first]: mastered(first) } }), first)).toBe(true);
    expect(plan.some((a) => a.skill_id === first && a.kind === 'lesson')).toBe(false);
    expect(plan[0]!.skill_id).toBe(order[1]);
  });

  it('puts a repair of a measured gap before new material', () => {
    const [a, b] = [order[0] as string, order[1] as string];
    const plan = planToday(input({ masteries: { [a]: weak(a), [b]: mastered(b) } }));
    expect(plan[0]).toMatchObject({ kind: 'repair', skill_id: a, reason: 'weak_gap' });
  });

  it('schedules a review of faded mastery', () => {
    const a = order[0] as string;
    const plan = planToday(input({ masteries: { [a]: mastered(a, 60) } }));
    expect(plan.find((x) => x.kind === 'review')).toMatchObject({ skill_id: a, reason: 'fading' });
  });

  it('skips chapters the placement test found known, and quick-checks the inferred ones instead of trusting them', () => {
    const [a, b, c] = [order[0] as string, order[1] as string, order[2] as string];
    const plan = planToday(input({ placed: { [a]: 'known', [b]: 'inferred_known' } }));
    expect(plan.some((x) => x.skill_id === a && x.kind === 'lesson')).toBe(false);
    expect(plan[0]).toMatchObject({ kind: 'quick_check', skill_id: b, reason: 'placed_inferred' });
    expect(plan.some((x) => x.skill_id === c)).toBe(true);
  });

  it('ends the chapter with a lab it has not passed and a quiz check until the evidence is solid', () => {
    const labbed = ACADEMY_SKILLS.find((s) => order.indexOf(s.skill_id) < 12 && s.lab_ids.length > 0)!;
    const lessons = labbed.lesson_ids;
    const before = order.slice(0, order.indexOf(labbed.skill_id));
    const masteries = Object.fromEntries(before.map((id) => [id, mastered(id)]));
    const plan = planToday(input({ masteries, completed_lessons: new Set(lessons) }), 200);
    const kinds = plan.filter((a) => a.skill_id === labbed.skill_id).map((a) => a.kind);
    expect(kinds.slice(0, 2)).toEqual(['lab', 'check']);
    expect(plan.find((a) => a.kind === 'lab')!.exercise_id).toBe(labbed.lab_ids[0]);
  });

  it('respects a small budget but never returns an empty day while work remains', () => {
    const plan = planToday(input(), 20);
    expect(plan.length).toBeGreaterThanOrEqual(1);
    expect(plan.reduce((n, a) => n + a.minutes, 0)).toBeLessThanOrEqual(20 + 5 + plan[0]!.minutes);
  });

  it('is deterministic and returns nothing when everything is done', () => {
    expect(planToday(input())).toEqual(planToday(input()));
    const all = Object.fromEntries(order.map((id) => [id, mastered(id)]));
    expect(planToday(input({ masteries: all }))).toEqual([]);
  });
});

describe('roadmap and blockers', () => {
  it('lists every course with the minutes left and the days at the daily pace', () => {
    const r = roadmap(input());
    expect(r.courses).toHaveLength(ACADEMY_COURSES.filter((c) => !PENDING_PLACEMENT.has(c.id)).length);
    expect(r.order[0]).toBe('programming-foundations');
    expect(r.remaining_minutes).toBe(ACADEMY_SKILLS.filter((s) => !PENDING_PLACEMENT.has(s.course_id)).reduce((n, s) => n + s.minutes, 0));
    expect(r.days_left).toBe(Math.ceil(r.remaining_minutes / 90));
  });

  it('shrinks as chapters are mastered and reaches null when all is done', () => {
    const start = roadmap(input());
    const some = Object.fromEntries(order.slice(0, 10).map((id) => [id, mastered(id)]));
    const later = roadmap(input({ masteries: some }));
    expect(later.remaining_minutes).toBeLessThan(start.remaining_minutes);
    expect(later.courses.reduce((n, c) => n + c.done, 0)).toBe(10);
    const all = Object.fromEntries(order.map((id) => [id, mastered(id)]));
    const finished = roadmap(input({ masteries: all }));
    expect(finished.days_left).toBeNull();
    expect(finished.courses.every((c) => c.next_skill === null)).toBe(true);
  });

  it('explains what blocks a chapter, and nothing once the prerequisites are met', () => {
    expect(blockedBy(input(), 'dsa-c1')).toEqual(expect.arrayContaining(['javascript-c2', 'javascript-c3', 'javascript-c4']));
    const met = Object.fromEntries(['javascript-c2', 'javascript-c3', 'javascript-c4'].map((id) => [id, mastered(id)]));
    expect(blockedBy(input({ masteries: met }), 'dsa-c1')).toEqual([]);
    expect(academySkillById('dsa-c1')).toBeDefined();
  });
});
