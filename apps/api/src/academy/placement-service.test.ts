import { restoreStore, serializeStore } from '@lpa/persistence';
import { describe, expect, it } from 'vitest';

import { PersonalStore } from '../coach/store.js';

import { answerSession, getSession, startSession, type PlacementView } from './placement-service.js';
import { findLesson } from './teacher.js';

const T0 = new Date('2026-06-01T08:00:00Z');

/** Answers like a learner who knows chapters 1..boundary: right answers there, wrong ones elsewhere, always sure. */
function learner(store: PersonalStore, course: string, boundary: number): PlacementView {
  let view = startSession(store, course, T0)!;
  for (let step = 0; step < 120 && view.item !== null; step += 1) {
    const item = view.item;
    const [lessonId, index] = item.item_id.split('#') as [string, string];
    const question = findLesson(lessonId)!.lesson.quiz[Number(index)]!;
    const knows = Number(item.skill_id.split('-c').pop()) <= boundary;
    const choice = knows ? question.answer_index : (question.answer_index + 1) % question.options.length;
    const outcome = answerSession(store, view.session_id, item.item_id, choice, true, new Date(T0.getTime() + step * 1000));
    if (!outcome.ok) throw new Error(outcome.code);
    expect(outcome.correct).toBe(knows);
    view = outcome.view;
  }
  return view;
}

describe('placement sessions on real course content', () => {
  it('finds where a learner who knows chapters 1-4 should start, and records every answer as evidence', () => {
    const store = new PersonalStore();
    const view = learner(store, 'python', 4);
    expect(view.item).toBeNull();
    expect(view.result.finished).toBe(true);
    expect(view.result.start_chapter).toBe(5);
    const verdicts = Object.fromEntries(view.result.skills.map((s) => [s.chapter_index, s.verdict]));
    for (const c of [1, 2, 3, 4]) expect(['known', 'inferred_known']).toContain(verdicts[c]);
    for (const c of [5, 6, 7, 8]) expect(['unknown', 'inferred_unknown']).toContain(verdicts[c]);
    // Far fewer than the 8 x 8-12 questions of the course.
    expect(view.result.items_asked).toBeLessThan(25);
    // Real evidence went to the mastery model, only for chapters that were actually tested.
    const tested = store.log.mastery.filter((m) => m.counts.quiz > 0);
    expect(tested.length).toBeGreaterThan(0);
    expect(store.log.quiz).toHaveLength(view.result.items_asked);
  });

  it('inferred chapters get no evidence of their own (only real answers count)', () => {
    const store = new PersonalStore();
    const view = learner(store, 'python', 8);
    const inferred = view.result.skills.filter((s) => s.verdict === 'inferred_known').map((s) => s.skill_id);
    expect(inferred.length).toBeGreaterThan(0);
    for (const id of inferred) expect(store.log.mastery.find((m) => m.skill_id === id)?.counts.quiz ?? 0).toBe(0);
  });

  it('serves a question without its answer and rejects answers for the wrong item or a bad choice', () => {
    const store = new PersonalStore();
    const view = startSession(store, 'python', T0)!;
    expect(Object.keys(view.item!)).toEqual(['item_id', 'skill_id', 'lesson_id', 'prompt', 'options']);
    expect(answerSession(store, view.session_id, 'python-c1-l1#0', 0, true, T0)).toEqual({ ok: false, code: 'wrong_item' });
    expect(answerSession(store, view.session_id, view.item!.item_id, 9, true, T0)).toEqual({ ok: false, code: 'bad_choice' });
    expect(answerSession(store, 'nope', view.item!.item_id, 0, true, T0)).toEqual({ ok: false, code: 'not_found' });
    expect(store.log.mastery).toHaveLength(0);
  });

  it('refuses a second answer to the same item and returns undefined for an unknown course', () => {
    const store = new PersonalStore();
    const view = startSession(store, 'python', T0)!;
    const first = answerSession(store, view.session_id, view.item!.item_id, 0, true, T0);
    expect(first.ok).toBe(true);
    expect(answerSession(store, view.session_id, view.item!.item_id, 0, true, T0)).toEqual({ ok: false, code: 'wrong_item' });
    expect(startSession(store, 'no-such-course', T0)).toBeUndefined();
  });

  it('survives a restart in the middle of a test and offers the same pending question', () => {
    const store = new PersonalStore();
    const view = startSession(store, 'dsa', T0)!;
    const answered = answerSession(store, view.session_id, view.item!.item_id, 0, true, T0);
    if (!answered.ok) throw new Error('answer failed');
    const restored = new PersonalStore();
    restoreStore(restored, serializeStore(store));
    const resumed = getSession(restored, view.session_id, T0)!;
    expect(resumed.item?.item_id).toBe(answered.view.item?.item_id);
    expect(resumed.result.items_asked).toBe(1);
  });

  it('starts a second test from what the first one proved', () => {
    const store = new PersonalStore();
    learner(store, 'python', 8);
    const again = startSession(store, 'python', new Date(T0.getTime() + 3_600_000))!;
    // Chapters measured as known before need less evidence now: fewer questions to certify them.
    expect(again.result.items_asked).toBe(0);
    expect(again.item).not.toBeNull();
  });
});
