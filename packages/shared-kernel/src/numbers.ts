/**
 * Numeric helpers for the deterministic scoring layers.
 *
 * Phase 01 §16 and phase 05 §16 require scoring to be deterministic and
 * inspectable, so every helper here is pure and rounding is explicit.
 */

export const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), max);

/** Bounded signal in [0, 1] — the canonical unit for scoring inputs. */
export const clamp01 = (value: number): number => {
  if (Number.isNaN(value)) return 0;
  return clamp(value, 0, 1);
};

export const roundTo = (value: number, digits = 4): number => {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
};

/**
 * Saturating evidence confidence: n / (n + k).
 *
 * Phase 04 §17 requires low-evidence situations to produce uncertainty rather
 * than false precision. A saturating curve guarantees that a single observation
 * can never reach certainty.
 */
export const saturate = (observations: number, halfSaturation: number): number => {
  if (observations <= 0) return 0;
  const k = Math.max(halfSaturation, Number.EPSILON);
  return clamp01(observations / (observations + k));
};

/**
 * Exponential decay: returns the retained fraction of a signal after `elapsed`
 * periods when `halfLife` of the same unit elapses per halving.
 */
export const decay = (elapsed: number, halfLife: number): number =>
  elapsed <= 0 || halfLife <= 0 ? 1 : clamp01(0.5 ** (elapsed / halfLife));

export const weightedMean = (
  pairs: ReadonlyArray<{ readonly value: number; readonly weight: number }>,
): number => {
  let numerator = 0;
  let denominator = 0;
  for (const pair of pairs) {
    numerator += pair.value * pair.weight;
    denominator += pair.weight;
  }
  return denominator === 0 ? 0 : numerator / denominator;
};

/** Linear interpolation between two bounded signals. */
export const mix = (from: number, to: number, t: number): number =>
  clamp01(from + (to - from) * clamp01(t));

export const mean = (values: ReadonlyArray<number>): number =>
  values.length === 0 ? 0 : values.reduce((sum, value) => sum + value, 0) / values.length;

export const standardDeviation = (values: ReadonlyArray<number>): number => {
  if (values.length < 2) return 0;
  const avg = mean(values);
  return Math.sqrt(mean(values.map((value) => (value - avg) ** 2)));
};
