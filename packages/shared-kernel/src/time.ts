/**
 * Time is injected, never read from the ambient environment.
 *
 * Phase 04 §16 requires `last_evidence_at` and retention decay to be
 * reproducible; phase 11 requires deterministic evaluation runs. Both depend
 * on a controllable clock.
 */

export interface Clock {
  now(): Date;
}

export const systemClock: Clock = {
  now: () => new Date(),
};

/** Frozen clock for tests, fixtures and evaluation datasets. */
export function fixedClock(at: string | Date): Clock {
  const instant = typeof at === 'string' ? new Date(at) : at;
  if (Number.isNaN(instant.getTime())) {
    throw new RangeError(`fixedClock received an invalid instant: ${String(at)}`);
  }
  return { now: () => new Date(instant.getTime()) };
}

/** Clock that advances by a fixed step on every read. */
export function steppingClock(start: string | Date, stepMs: number): Clock {
  let current = (typeof start === 'string' ? new Date(start) : start).getTime();
  return {
    now: () => {
      const value = new Date(current);
      current += stepMs;
      return value;
    },
  };
}

export const MS_PER_DAY = 86_400_000;

export const toIso = (instant: Date): string => instant.toISOString();

export const fromIso = (iso: string): Date => new Date(iso);

export const addDays = (instant: Date, days: number): Date =>
  new Date(instant.getTime() + days * MS_PER_DAY);

export const addMs = (instant: Date, ms: number): Date => new Date(instant.getTime() + ms);

export const daysBetween = (from: Date | string, to: Date | string): number => {
  const start = typeof from === 'string' ? fromIso(from) : from;
  const end = typeof to === 'string' ? fromIso(to) : to;
  return (end.getTime() - start.getTime()) / MS_PER_DAY;
};

export const isIsoTimestamp = (value: unknown): value is string =>
  typeof value === 'string' && !Number.isNaN(new Date(value).getTime());
