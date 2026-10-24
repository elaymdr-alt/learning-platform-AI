
import { describe, test, expect } from 'vitest';
import { validateLab, type LessonLab, type LabTask, type LabTaskKind } from './lab.js';
import { lessonLab } from './labs/index.js';

// helper to build minimal valid objects
// taskIdCounter unused now, keep for potential future uniqueness
function makeTask(kind: LabTaskKind, overrides = {}): LabTask {
  const base = {
    id: `t-${kind}`,
    kind,
    prompt: 'پرسش',
    criteria: ['criterion'],
    solution: 'solution',
    hints: [],
  } as any;
  if (kind === 'code') {
    base.tests = [{ name: 'test', code: 'assert True' }];
  } else if (kind === 'ordering') {
    base.order = ['a', 'b'];
  } else if (kind === 'short-answer') {
    base.keywords = ['keyword'];
  }
  return { ...base, ...overrides } as LabTask;
}

function makeLab(overrides = {}): LessonLab {
  const main = makeTask('code');
  const variants: [LabTask, LabTask, LabTask] = [
    makeTask('code', { id: 't-code-variant' }),
    makeTask('ordering', { id: 't-ordering-variant' }),
    makeTask('short-answer', { id: 't-short-answer-variant' })
  ];
  return {
    lesson_id: 'lesson-1',
    intro: 'intro',
    worked_example: { title: 'ex', body: 'body' },
    main,
    variants,
    allowed_concepts: ['c1'],
    ...overrides,
  } as LessonLab;
}

describe('validateLab', () => {
  test('valid lab passes', () => {
    const lab = makeLab();
    expect(validateLab(lab)).toEqual([]);
  });

  test('variants length check', () => {
    const lab = makeLab({ variants: [makeTask('code'), makeTask('ordering')] as any });
    expect(validateLab(lab)).toContain('variants must contain exactly 3 tasks');
  });

  test('code task without tests', () => {
    const broken = makeTask('code', { tests: [] });
    const lab = makeLab({ main: broken });
    expect(validateLab(lab)).toContain('code task t-code must have non-empty tests');
  });

  test('ordering task insufficient order', () => {
    const broken = makeTask('ordering', { order: ['only'] });
    const lab = makeLab({ main: broken });
    expect(validateLab(lab)).toContain('ordering task t-ordering must have at least 2 order items');
  });

  test('short-answer missing keywords', () => {
    const broken = makeTask('short-answer', { keywords: [] });
    const lab = makeLab({ main: broken });
    expect(validateLab(lab)).toContain('short-answer task t-short-answer must have keywords');
  });

  test('missing criteria', () => {
    const broken = makeTask('code', { criteria: [] });
    const lab = makeLab({ main: broken });
    expect(validateLab(lab)).toContain('criteria missing for task t-code');
  });

  test('empty allowed_concepts fails', () => {
    const lab = makeLab({ allowed_concepts: [] });
    expect(validateLab(lab)).toContain('allowed_concepts must be non-empty');
  });

  test('duplicate task ids fail', () => {
    const dup = makeTask('code', { id: 'dup' });
    const lab = makeLab({ main: dup, variants: [dup, makeTask('ordering'), makeTask('short-answer')] as any });
    expect(validateLab(lab)).toContain('duplicate task id dup');
  });

  test('lessonLab unknown returns undefined', () => {
    expect(lessonLab('nope')).toBeUndefined();
  });
});
