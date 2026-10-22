import { describe, expect, it } from 'vitest';

import { cardForSkill, dueCards, intervalFor, retentionAt, reviewCard, TARGET_RETENTION, type MemoryCard } from './memory.js';
import { initialMastery } from './mastery.js';
import { ACADEMY_SKILLS } from './skills.js';

const T0 = new Date('2026-06-01T08:00:00Z');
const DAY = 86_400_000;
const at = (days: number): Date => new Date(T0.getTime() + days * DAY);

function card(overrides: Partial<MemoryCard> = {}): MemoryCard {
  return {
    skill_id: 'python-c1',
    course_id: 'python',
    lesson_id: 'python-c1-l1',
    item_id: 'python-c1-l1#0',
    stability_days: 3,
    interval_days: 1,
    reps: 0,
    lapses: 0,
    due_at: at(1).toISOString(),
    last_review_at: T0.toISOString(),
    ...overrides,
  };
}

describe('the interval formula', () => {
  it('comes from the target retention, not from a fixed timetable', () => {
    // t = S · log2(1/0.85); a stronger memory earns a longer gap.
    expect(intervalFor(3)).toBe(1);
    expect(intervalFor(30)).toBe(7);
    expect(intervalFor(120)).toBe(28);
    expect(intervalFor(1000)).toBe(180);
    expect(intervalFor(0.1)).toBe(1);
  });

  it('predicts retention from the half-life', () => {
    const fresh = card();
    expect(retentionAt(fresh, T0)).toBeCloseTo(1, 5);
    expect(retentionAt(fresh, at(3))).toBeCloseTo(0.5, 5);
    expect(retentionAt(fresh, at(6))).toBeCloseTo(0.25, 5);
    expect(retentionAt({ ...fresh, last_review_at: null }, T0)).toBe(0);
  });
});

describe('reviewing a card', () => {
  it('grows the gap after a confident recall, and grows it less when the learner was unsure', () => {
    const base = card();
    const confident = reviewCard(base, { correct: true, sure: true, at: at(1) });
    const hesitant = reviewCard(base, { correct: true, sure: false, at: at(1) });
    expect(confident.interval_days).toBeGreaterThan(base.interval_days);
    expect(confident.stability_days).toBeGreaterThan(hesitant.stability_days);
    expect(confident.reps).toBe(1);
    expect(confident.lapses).toBe(0);
    expect(new Date(confident.due_at).getTime()).toBe(at(1 + confident.interval_days).getTime());
  });

  it('returns a forgotten card to tomorrow and records the lapse', () => {
    const reviewed = reviewCard(card({ stability_days: 40, interval_days: 9, reps: 4 }), { correct: false, sure: true, at: at(9) });
    expect(reviewed.lapses).toBe(1);
    expect(reviewed.interval_days).toBe(1);
    expect(reviewed.stability_days).toBe(20);
    expect(new Date(reviewed.due_at).getTime()).toBe(at(10).getTime());
  });

  it('keeps expanding over a long successful run, then caps', () => {
    let current = card();
    const gaps: number[] = [];
    for (let i = 1; i <= 12; i += 1) {
      current = reviewCard(current, { correct: true, sure: true, at: at(i * 30) });
      gaps.push(current.interval_days);
    }
    for (let i = 1; i < gaps.length; i += 1) expect(gaps[i] as number).toBeGreaterThanOrEqual(gaps[i - 1] as number);
    expect(Math.max(...gaps)).toBeLessThanOrEqual(180);
  });
});

describe('the due queue', () => {
  it('returns only cards that are actually due, soonest first', () => {
    const cards = [card({ due_at: at(3).toISOString() }), card({ due_at: at(-1).toISOString(), skill_id: 'python-c2' })];
    const due = dueCards(cards, T0);
    expect(due).toHaveLength(1);
    expect(due[0]?.skill_id).toBe('python-c2');
  });

  it('interleaves courses so one backlog cannot crowd out the rest', () => {
    const cards = [
      card({ skill_id: 'a1', course_id: 'a', due_at: at(-3).toISOString() }),
      card({ skill_id: 'a2', course_id: 'a', due_at: at(-2).toISOString() }),
      card({ skill_id: 'a3', course_id: 'a', due_at: at(-1).toISOString() }),
      card({ skill_id: 'b1', course_id: 'b', due_at: at(0).toISOString() }),
    ];
    expect(dueCards(cards, T0).map((c) => c.skill_id)).toEqual(['a1', 'b1', 'a2', 'a3']);
  });

  it('respects the limit', () => {
    const cards = Array.from({ length: 20 }, (_, i) => card({ skill_id: `s${i}`, course_id: `c${i}`, due_at: at(-1).toISOString() }));
    expect(dueCards(cards, T0, 5)).toHaveLength(5);
  });
});

describe('seeding a card from the mastery model', () => {
  it('starts the schedule from real evidence instead of a constant', () => {
    const skill = ACADEMY_SKILLS[0]!;
    const fresh = cardForSkill(skill, initialMastery(skill.skill_id), T0);
    expect(fresh?.lesson_id).toBe(skill.lesson_ids[0]);
    expect(fresh?.due_at).toBe(new Date(T0.getTime() + intervalFor(3) * DAY).toISOString());

    const strong = { ...initialMastery(skill.skill_id), stability_days: 60, last_evidence_at: T0.toISOString() };
    const seeded = cardForSkill(skill, strong, T0);
    expect(seeded?.interval_days).toBe(intervalFor(60));
    expect(seeded?.interval_days).toBeGreaterThan(fresh?.interval_days ?? 0);
  });

  it('returns null for a skill with no lesson to review', () => {
    expect(cardForSkill({ ...ACADEMY_SKILLS[0]!, lesson_ids: [] }, initialMastery('x'), T0)).toBeNull();
  });
});

describe('the target retention', () => {
  it('sits below the FSRS default, deliberately', () => {
    expect(TARGET_RETENTION).toBe(0.85);
    expect(TARGET_RETENTION).toBeLessThan(0.9);
  });
});
