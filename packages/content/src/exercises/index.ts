import { CORE_EXERCISES } from './core.js';
import { FINANCE_EXERCISES } from './finance.js';
import type { Exercise } from './types.js';

export * from './types.js';

/** Every hands-on exercise, ordered by track then level. */
export const EXERCISES: readonly Exercise[] = [...CORE_EXERCISES, ...FINANCE_EXERCISES];

export function exerciseById(id: string): Exercise | undefined {
  return EXERCISES.find((exercise) => exercise.id === id);
}
