import { describe, expect, it } from 'vitest';

import { planAudioSegments, splitSentences } from './audio-plan.js';

describe('planAudioSegments', () => {
  it('keeps a short lesson in one segment and remembers which blocks it narrates', () => {
    const segments = planAudioSegments([
      { id: 'intro', text: 'سلام.' },
      { id: 'section-0', text: 'متن بخش اول.' },
    ]);
    expect(segments).toHaveLength(1);
    expect(segments[0]?.blocks.map((block) => block.id)).toEqual(['intro', 'section-0']);
  });

  it('starts a new segment instead of exceeding the size limit', () => {
    const segments = planAudioSegments(
      [
        { id: 'a', text: 'x'.repeat(60) },
        { id: 'b', text: 'y'.repeat(60) },
        { id: 'c', text: 'z'.repeat(60) },
      ],
      100,
    );
    expect(segments.map((segment) => segment.blocks.map((block) => block.id))).toEqual([['a'], ['b'], ['c']]);
    expect(segments.map((segment) => segment.index)).toEqual([0, 1, 2]);
  });

  it('cuts one long block at sentence boundaries without losing a word', () => {
    const sentence = 'این یک جمله است.';
    const text = Array.from({ length: 20 }, () => sentence).join(' ');
    const segments = planAudioSegments([{ id: 'long', text }], 100);
    expect(segments.length).toBeGreaterThan(1);
    expect(segments.every((segment) => segment.blocks.every((block) => block.id === 'long'))).toBe(true);
    expect(segments.map((segment) => segment.text).join(' ').replace(/\s+/g, ' ')).toBe(text);
  });

  it('skips blocks with no text', () => {
    expect(planAudioSegments([{ id: 'empty', text: '   ' }])).toEqual([]);
  });

  it('leaves a single over-long sentence whole', () => {
    expect(splitSentences('کلمه '.repeat(50).trim(), 20)).toHaveLength(1);
  });
});
