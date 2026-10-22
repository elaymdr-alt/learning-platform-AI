import { diagnosticPool } from '@lpa/content';
import { describe, expect, it } from 'vitest';

import { PersonalStore } from '../coach/store.js';

import { memoryQueue, memorySummary, reviewMemory } from './memory-service.js';
import { recordQuizAnswer } from './mastery-service.js';

const T0 = new Date('2026-06-01T08:00:00Z');
const DAY = 86_400_000;
const at = (days: number): Date => new Date(T0.getTime() + days * DAY);
const POOL = new Map(diagnosticPool().map((item) => [item.item_id, item] as const));

/** A learner who answered one question correctly on python-c1 at T0. */
function measured(skillLesson = 'python-c1-l1'): PersonalStore {
  const store = new PersonalStore();
  recordQuizAnswer(store, skillLesson, true, true, T0);
  return store;
}

describe('the memory queue', () => {
  it('creates cards from real evidence instead of waiting to be told', () => {
    const store = measured();
    const queue = memoryQueue(store, at(30));
    expect(store.log.memory.length).toBe(1);
    expect(queue.length).toBe(1);
    expect(queue[0]?.skill_id).toBe('python-c1');
    expect(queue[0]?.prompt.length).toBeGreaterThan(10);
    expect(queue[0]?.options).toHaveLength(4);
  });

  it('stays empty until a card is actually due', () => {
    const store = measured();
    expect(memoryQueue(store, T0)).toHaveLength(0);
    expect(memorySummary(store, T0).due).toBe(0);
    expect(memorySummary(store, at(30)).due).toBe(1);
  });

  it('reports predicted retention falling with time', () => {
    const store = measured();
    const soon = memoryQueue(store, at(2))[0]?.retention ?? 0;
    const later = memoryQueue(store, at(20))[0]?.retention ?? 0;
    expect(soon).toBeGreaterThan(later);
    expect(later).toBeGreaterThanOrEqual(0);
  });
});

describe('reviewing a memory card', () => {
  it('grades against the real question and pushes the next review further out', () => {
    const store = measured();
    const due = memoryQueue(store, at(30))[0]!;
    const item = POOL.get(due.item_id)!;
    const before = store.log.memory[0]!;
    const outcome = reviewMemory(store, due.skill_id, due.item_id, item.answer_index, true, at(30));
    expect(outcome.ok).toBe(true);
    if (!outcome.ok) return;
    expect(outcome.correct).toBe(true);
    expect(outcome.interval_days).toBeGreaterThan(before.interval_days);
    expect(new Date(outcome.next_due_at).getTime()).toBeGreaterThan(at(30).getTime());
    expect(store.log.memory_reviews).toHaveLength(1);
    // The same quiz evidence a lesson would produce: the mastery model counts it.
    expect(store.log.mastery[0]?.counts.quiz).toBe(2);
  });

  it('returns a forgotten card to tomorrow and counts the lapse', () => {
    const store = measured();
    const due = memoryQueue(store, at(30))[0]!;
    const item = POOL.get(due.item_id)!;
    const wrong = (item.answer_index + 1) % item.options.length;
    const outcome = reviewMemory(store, due.skill_id, due.item_id, wrong, true, at(30));
    expect(outcome.ok).toBe(true);
    if (!outcome.ok) return;
    expect(outcome.correct).toBe(false);
    expect(outcome.interval_days).toBe(1);
    expect(store.log.memory[0]?.lapses).toBe(1);
    expect(store.log.memory[0]?.due_at).toBe(new Date(at(31).getTime()).toISOString());
  });

  it('asks a different question the next time, so the wording is not what gets memorised', () => {
    const store = measured();
    const due = memoryQueue(store, at(30))[0]!;
    const item = POOL.get(due.item_id)!;
    reviewMemory(store, due.skill_id, due.item_id, item.answer_index, true, at(30));
    expect(store.log.memory[0]?.item_id).not.toBe(due.item_id);
  });

  it('rejects a review for a skill with no card and a choice outside the options', () => {
    const store = new PersonalStore();
    expect(reviewMemory(store, 'python-c1', 'python-c1-l1#0', 0, true, T0)).toEqual({ ok: false, code: 'no_card' });
    const withCard = measured();
    const due = memoryQueue(withCard, at(30))[0]!;
    expect(reviewMemory(withCard, due.skill_id, due.item_id, 9, true, at(30))).toEqual({ ok: false, code: 'bad_choice' });
  });

  it('treats "I don\'t know" as a harder lapse than a wrong answer', () => {
    const blankStore = measured();
    const blankDue = memoryQueue(blankStore, at(30))[0]!;
    const blank = reviewMemory(blankStore, blankDue.skill_id, blankDue.item_id, blankDue.options.length, true, at(30));
    expect(blank.ok).toBe(true);
    if (!blank.ok) return;
    expect(blank.dont_know).toBe(true);
    expect(blank.correct).toBe(false);
    expect(blank.interval_days).toBe(1);
    expect(blankStore.log.memory_reviews[0]?.dont_know).toBe(true);
    expect(blankStore.log.mastery[0]?.counts.dont_know).toBe(1);

    const wrongStore = measured();
    const wrongDue = memoryQueue(wrongStore, at(30))[0]!;
    const item = POOL.get(wrongDue.item_id)!;
    reviewMemory(wrongStore, wrongDue.skill_id, wrongDue.item_id, (item.answer_index + 1) % item.options.length, true, at(30));

    // Both come back tomorrow, but "I don't know" leaves the memory judged weaker than a near-miss.
    expect(blankStore.log.memory[0]?.stability_days).toBeLessThan(wrongStore.log.memory[0]?.stability_days ?? 0);
  });
});
