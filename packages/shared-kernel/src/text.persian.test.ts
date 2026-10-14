import { describe, expect, it } from 'vitest';

import { normalise, tokenOverlap } from './text.js';

describe('Persian normalisation', () => {
  it('keeps Persian and unifies Arabic letters, digits and the ZWNJ', () => {
    expect(normalise('كتابي ٣ و ۴')).toBe('کتابی 3 و 4');
    expect(normalise('می‌خواهم!')).toBe('می خواهم');
  });

  it('scores a Persian answer against itself', () => {
    expect(tokenOverlap('دیکشنری', 'دیکشنری')).toBe(1);
    expect(tokenOverlap('ديكشنري', 'دیکشنری')).toBe(1);
  });
});
