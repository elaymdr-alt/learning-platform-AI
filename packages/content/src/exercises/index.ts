import { CORE_EXERCISES } from './core.js';
import { FINANCE_EXERCISES } from './finance.js';
import { AI_LABS } from './labs-ai.js';
import { AI_LABS_3 } from './labs-ai-3.js';
import { GAP_LABS_A } from './labs-gap-a.js';
import { GAP_LABS_B } from './labs-gap-b.js';
import { BACKEND_LABS } from './labs-backend.js';
import { BACKEND_LABS_2 } from './labs-backend2.js';
import { BACKEND_LABS_3 } from './labs-backend-3.js';
import { CORE_LABS_3 } from './labs-core-3.js';
import { WEB_LABS_3 } from './labs-web-3.js';
import { WEB_LABS } from './labs-web.js';
import { WEB_LABS_2 } from './labs-web2.js';
import type { Exercise } from './types.js';

export * from './types.js';

/** Every hands-on exercise, ordered by track then level. */
export const EXERCISES: readonly Exercise[] = [
  ...CORE_EXERCISES,
  ...FINANCE_EXERCISES,
  ...AI_LABS,
  ...BACKEND_LABS,
  ...BACKEND_LABS_2,
  ...WEB_LABS,
  ...WEB_LABS_2,
  ...CORE_LABS_3,
  ...WEB_LABS_3,
  ...BACKEND_LABS_3,
  ...AI_LABS_3,
  ...GAP_LABS_A,
  ...GAP_LABS_B,
];

export function exerciseById(id: string): Exercise | undefined {
  return EXERCISES.find((exercise) => exercise.id === id);
}
