import { describe, expect, it } from 'vitest';

import {
  clamp01,
  decay,
  err,
  fnv1a,
  idPattern,
  isOk,
  lpaError,
  mapResult,
  newId,
  notImplemented,
  ok,
  saturate,
  sequenceRandomHex,
  stableStringify,
  fixedClock,
  daysBetween,
  addDays,
} from './index.js';

describe('shared-kernel/result', () => {
  it('carries value and error channels', () => {
    const success = ok(41);
    expect(isOk(success)).toBe(true);
    expect(mapResult(success, (value) => value + 1)).toEqual(ok(42));

    const failure = err(lpaError('NOT_FOUND', 'missing'));
    expect(failure.ok).toBe(false);
    expect(failure.error.code).toBe('NOT_FOUND');
  });

  it('classifies retryability from the error code', () => {
    expect(lpaError('TIMEOUT', 'slow').retryable).toBe(true);
    expect(notImplemented('PriorityScorer').code).toBe('NOT_IMPLEMENTED');
    expect(notImplemented('PriorityScorer').retryable).toBe(false);
  });
});

describe('shared-kernel/ids', () => {
  it('generates prefixed identifiers that satisfy the prefix pattern', () => {
    const id = newId('lrn', sequenceRandomHex());
    expect(idPattern('lrn').test(id)).toBe(true);
    expect(idPattern('dec').test(id)).toBe(false);
  });

  it('gives auth session ids 256 bits of entropy (bearer tokens carry the full 32 bytes)', () => {
    expect(newId('ath', sequenceRandomHex())).toMatch(/^ath_[0-9a-f]{64}$/);
    // Other prefixes keep the default 80 bits (10 bytes → 20 hex characters).
    expect(newId('lrn', sequenceRandomHex())).toMatch(/^lrn_[0-9a-f]{20}$/);
  });
});

describe('shared-kernel/time', () => {
  it('supports deterministic day arithmetic and elapsed measurement', () => {
    const clock = fixedClock('2026-09-15T00:00:00.000Z');
    expect(addDays(clock.now(), 3).toISOString()).toBe('2026-09-18T00:00:00.000Z');
    expect(daysBetween('2026-09-01T00:00:00.000Z', '2026-09-15T12:00:00.000Z')).toBeCloseTo(14.5, 6);
  });
});

describe('shared-kernel/numbers', () => {
  it('keeps every scoring signal inside [0, 1]', () => {
    expect(clamp01(-3)).toBe(0);
    expect(clamp01(4)).toBe(1);
    expect(Number.isNaN(clamp01(Number.NaN))).toBe(false);
  });

  it('never lets a single observation reach certainty', () => {
    expect(saturate(1, 4)).toBeCloseTo(0.2, 6);
    expect(saturate(1000, 4)).toBeGreaterThan(0.99);
    expect(saturate(1000, 4)).toBeLessThan(1);
  });

  it('decays retention towards zero over repeated half-lives', () => {
    expect(decay(0, 7)).toBe(1);
    expect(decay(7, 7)).toBeCloseTo(0.5, 6);
    expect(decay(28, 7)).toBeCloseTo(0.0625, 6);
  });
});

describe('shared-kernel/json', () => {
  it('produces order-independent fingerprints', () => {
    const a = { b: 1, a: [1, 2, { d: 4, c: 3 }] };
    const b = { a: [1, 2, { c: 3, d: 4 }], b: 1 };
    expect(stableStringify(a as never)).toBe(stableStringify(b as never));
    expect(fnv1a('lpa')).toBe(fnv1a('lpa'));
    expect(fnv1a('lpa')).toHaveLength(16);
  });
});
