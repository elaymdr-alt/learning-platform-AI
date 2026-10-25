import { expect, describe, it } from 'vitest';
import { newSession, advance, currentTask, pickVariant, type LabSession, type TaskRef } from './lab-session.js';
import type { LessonLab, LabTask } from '@lpa/content';

// Helper to deep-freeze objects
function deepFreeze<T>(obj: T): T {
  Object.freeze(obj);
  // freeze properties recursively
  Object.getOwnPropertyNames(obj).forEach((prop) => {
    const value: any = (obj as any)[prop];
    if (value && typeof value === 'object' && !Object.isFrozen(value)) deepFreeze(value);
  });
  return obj;
}

const dummyLab: LessonLab = deepFreeze({
  lesson_id: 'lab-1',
  intro: 'intro',
  worked_example: { title: 'ex', body: 'body' },
  main: { id: 'm', kind: 'code', prompt: '', tests: [], criteria: ['code'], solution: '', hints: [] },
  variants: [
    { id: 'v0', kind: 'code', prompt: '', tests: [], criteria: ['foo bar'], solution: '', hints: [] },
    { id: 'v1', kind: 'code', prompt: '', tests: [], criteria: ['baz qux'], solution: '', hints: [] },
    { id: 'v2', kind: 'code', prompt: '', tests: [], criteria: ['common words'], solution: '', hints: [] },
  ] as const,
  allowed_concepts: [],
});

describe('advance pure logic', () => {
  it('first wrong -> retry', () => {
    const sess = newSession('lab-1');
    const { session: next, step } = advance(sess, false, false);
    expect(step).toBe('retry');
    expect(next.attempts_on_task).toBe(1);
    expect(next).not.toBe(sess); // new object
  });

  it('second wrong -> next_variant', () => {
    let sess = newSession('lab-1');
    // first attempt
    sess = advance(sess, false, false).session;
    // second attempt triggers variant
    const { session: next, step } = advance(sess, false, false);
    expect(step).toBe('next_variant');
    expect(next.task).toEqual({ kind: 'variant', index: 0 } as TaskRef);
    expect(next.used_variants).toContain(0);
    expect(next.attempts_on_task).toBe(0);
  });

  it('understood at any point -> done', () => {
    const sess = advance(newSession('lab-1'), true, false).session;
    expect(sess.status).toBe('done');
    expect(sess).toMatchObject({ task: { kind: 'main' } });
  });

  it('three failed -> review_lesson', () => {
    let sess = newSession('lab-1');
    // fail 1 (retry then variant)
    sess = advance(sess, false, false).session; // attempts=1
    sess = advance(sess, false, false).session; // next_variant, failed_tasks=1
    // fail variant again
    sess = advance(sess, false, false).session; // attempts=1 on variant
    sess = advance(sess, false, false).session; // next_variant or generate, failed_tasks=2
    // fail third
    sess = advance(sess, false, false).session; // attempts=1
    const { session: final, step } = advance(sess, false, false);
    expect(step).toBe('review_lesson');
    expect(final.status).toBe('review_lesson');
    expect(final.failed_tasks).toBeGreaterThanOrEqual(3);
  });

  it('no variants left, no model -> review_lesson', () => {
    // simulate all variants used
    const sess: LabSession = {
      lesson_id: 'lab-1',
      status: 'active',
      task: { kind: 'variant', index: 2 },
      attempts_on_task: 2,
      failed_tasks: 2,
      used_variants: [0, 1, 2],
      history: [],
      generated: [],
    };
    const { session: next, step } = advance(sess, false, false);
    expect(step).toBe('review_lesson');
    expect(next.status).toBe('review_lesson');
  });

  it('no variants left, has model -> generate', () => {
    const sess: LabSession = {
      lesson_id: 'lab-1',
      status: 'active',
      task: { kind: 'variant', index: 2 },
      attempts_on_task: 2,
      failed_tasks: 2,
      used_variants: [0, 1, 2],
      history: [],
      generated: [],
    };
    const { session: next, step } = advance(sess, false, true);
    expect(step).toBe('generate');
    expect(next.task).toEqual({ kind: 'generated', n: 0 });
  });
});

describe('pickVariant logic', () => {
  it('prefers variant with most overlapping words', () => {
    const session = { used_variants: [], attempts_on_task: 0, failed_tasks: 0, generated: [], history: [], lesson_id: '', status: 'active', task: { kind: 'main' } } as LabSession;
    const gaps = ['foo', 'common'];
    const idx = pickVariant(dummyLab, session, gaps);
    // variant 0 has 'foo' and 'bar', variant2 has 'common' word, both have 1 overlap. pick first with highest (0)
    expect(idx).toBe(0);
  });

  it('returns undefined when all used', () => {
    const session = { used_variants: [0, 1, 2], attempts_on_task: 0, failed_tasks: 0, generated: [], history: [], lesson_id: '', status: 'active', task: { kind: 'main' } } as LabSession;
    const idx = pickVariant(dummyLab, session, []);
    expect(idx).toBeUndefined();
  });
});

describe('currentTask resolves', () => {
  it('main task', () => {
    const sess = newSession('lab-1');
    expect(currentTask(dummyLab, sess).id).toBe('m');
  });
  it('variant task', () => {
    const sess = { ...newSession('lab-1'), task: { kind: 'variant', index: 1 } } as LabSession;
    expect(currentTask(dummyLab, sess).id).toBe('v1');
  });
  it('generated task', () => {
    const sess = { ...newSession('lab-1'), generated: [{ id: 'g', kind: 'code', prompt: '', tests: [], criteria: [], solution: '', hints: [] }], task: { kind: 'generated', n: 0 } } as LabSession;
    expect(currentTask(dummyLab, sess).id).toBe('g');
  });
});

// ponytail: pure functions, add exhaustive edge tests later.
