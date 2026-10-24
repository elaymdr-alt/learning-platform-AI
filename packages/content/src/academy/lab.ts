
import type { ExerciseTest, ExerciseLanguage } from '../exercises/types.js';

export type LabTaskKind = 'code' | 'ordering' | 'short-answer';

export interface LabTask {
  id: string;
  kind: LabTaskKind;
  prompt: string;
  language?: ExerciseLanguage;
  starter?: string;
  tests: readonly ExerciseTest[];
  order?: readonly string[];
  keywords?: readonly string[];
  criteria: readonly string[];
  solution: string;
  hints: readonly string[];
}

export interface LessonLab {
  lesson_id: string;
  intro: string;
  worked_example: {
    title: string;
    body: string;
    code?: { language: string; code: string };
  };
  main: LabTask;
  variants: readonly [LabTask, LabTask, LabTask];
  allowed_concepts: readonly string[];
}

/**
 * Validate a LessonLab definition.
 * Returns array of error messages; empty = valid.
 */
export function validateLab(lab: LessonLab): string[] {
  const errors: string[] = [];

  // variants count
  if (!lab.variants || lab.variants.length !== 3) {
    errors.push('variants must contain exactly 3 tasks');
  }

  const allTasks: LabTask[] = [lab.main, ...(lab.variants ?? [])];
  const seenIds = new Set<string>();

  for (const task of allTasks) {
    // duplicate id
    if (seenIds.has(task.id)) {
      errors.push(`duplicate task id ${task.id}`);
    } else {
      seenIds.add(task.id);
    }
    // criteria
    if (!task.criteria || task.criteria.length === 0) {
      errors.push(`criteria missing for task ${task.id}`);
    }
    // kind-specific checks
    switch (task.kind) {
      case 'code':
        if (!task.tests || task.tests.length === 0) {
          errors.push(`code task ${task.id} must have non-empty tests`);
        }
        break;
      case 'ordering':
        if (!task.order || task.order.length < 2) {
          errors.push(`ordering task ${task.id} must have at least 2 order items`);
        }
        break;
      case 'short-answer':
        if (!task.keywords || task.keywords.length === 0) {
          errors.push(`short-answer task ${task.id} must have keywords`);
        }
        break;
      default:
        errors.push(`unknown kind ${task.kind} for task ${task.id}`);
    }
  }

  if (!lab.allowed_concepts || lab.allowed_concepts.length === 0) {
    errors.push('allowed_concepts must be non-empty');
  }

  return errors;
}

