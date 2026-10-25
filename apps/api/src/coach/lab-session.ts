// Session engine (pure) for lesson labs
// Implements interfaces defined in plan Task 4

import type { LessonLab, LabTask } from '@lpa/content';

// Types per spec
export type TaskRef =
  | { kind: 'main' }
  | { kind: 'variant'; index: 0 | 1 | 2 }
  | { kind: 'generated'; n: number };

export type SessionStatus = 'active' | 'done' | 'review_lesson';

export interface LabAttempt {
  task: TaskRef;
  answer_hash: string;
  understood: boolean;
  score: number;
  at: string; // ISO timestamp
}

export interface LabSession {
  lesson_id: string;
  status: SessionStatus;
  task: TaskRef;
  attempts_on_task: number;
  failed_tasks: number;
  used_variants: number[]; // indices of used variants
  history: LabAttempt[];
  generated: LabTask[]; // generated tasks (variant kind 'generated')
}

export function newSession(lessonId: string): LabSession {
  return {
    lesson_id: lessonId,
    status: 'active',
    task: { kind: 'main' },
    attempts_on_task: 0,
    failed_tasks: 0,
    used_variants: [],
    history: [],
    generated: [],
  };
}

export type NextStep = 'retry' | 'next_variant' | 'generate' | 'done' | 'review_lesson';

/** Pure advance: returns new session and next step */
export function advance(
  session: LabSession,
  understood: boolean,
  hasModel: boolean,
): { session: LabSession; step: NextStep } {
  // clone shallow (objects are immutable except arrays we copy)
  const newSess: LabSession = { ...session, history: [...session.history] };

  // If understood => done, regardless of attempts
  if (understood) {
    newSess.status = 'done';
    newSess.task = { kind: 'main' }; // irrelevant after done
    return { session: newSess, step: 'done' };
  }

  // Increment attempts for this task
  const newAttempts = session.attempts_on_task + 1;
  // If attempts less than 2 => retry
  if (newAttempts < 2) {
    newSess.attempts_on_task = newAttempts;
    return { session: newSess, step: 'retry' };
  }

  // Attempts exhausted, task failed this attempt
  newSess.attempts_on_task = newAttempts;
  // Increment failed_tasks
  newSess.failed_tasks = session.failed_tasks + 1;
  // If failed_tasks reaches 3 => review_lesson (only when no model)
  if (newSess.failed_tasks >= 3 && !hasModel) {
    newSess.status = 'review_lesson';
    return { session: newSess, step: 'review_lesson' };
  }

  // Try unused variant first
  const unusedVariant = findUnusedVariant(session);
  if (unusedVariant !== undefined) {
    newSess.task = { kind: 'variant', index: unusedVariant };
    newSess.used_variants = [...session.used_variants, unusedVariant];
    newSess.attempts_on_task = 0;
    return { session: newSess, step: 'next_variant' };
  }

  // No variant left
  if (hasModel) {
    // generate task
    const genIndex = newSess.generated.length;
    newSess.task = { kind: 'generated', n: genIndex };
    newSess.attempts_on_task = 0;
    return { session: newSess, step: 'generate' };
  }

  // No model, no variants – review_lesson
  newSess.status = 'review_lesson';
  return { session: newSess, step: 'review_lesson' };
}

/** Find first unused variant index (0|1|2) else undefined */
function findUnusedVariant(session: LabSession): 0 | 1 | 2 | undefined {
  for (let i = 0 as const; i < 3; i++) {
    if (!session.used_variants.includes(i)) return i as 0 | 1 | 2;
  }
  return undefined;
}

/** Resolve current task from lab and session */
export function currentTask(lab: LessonLab, session: LabSession): LabTask {
  const { task } = session;
  if (task.kind === 'main') return lab.main;
  if (task.kind === 'variant') return lab.variants[task.index];
  // generated
  return session.generated[task.n];
}

/** Pick variant whose criteria shares most words with gaps; first unused variant */
export function pickVariant(
  lab: LessonLab,
  session: LabSession,
  gaps: readonly string[],
): 0 | 1 | 2 | undefined {
  // Filter unused variants
  const unused = lab.variants.filter((_v, i) => !session.used_variants.includes(i)) as [LabTask, LabTask, LabTask];
  if (unused.length === 0) return undefined;
  // Score by shared words count
  const score = (criteria: readonly string[]) => {
    const critWords = new Set(criteria.join(' ').toLowerCase().split(/\s+/));
    let cnt = 0;
    for (const w of gaps) if (critWords.has(w.toLowerCase())) cnt++;
    return cnt;
  };
  let bestIdx: number | undefined;
  let bestScore = -1;
  unused.forEach((v, idx) => {
    const s = score(v.criteria);
    if (s > bestScore) {
      bestScore = s;
      bestIdx = idx;
    }
  });
  if (bestIdx === undefined) return undefined;
  // Map back to original index
  const originalIdx = lab.variants.findIndex((v) => v.id === unused[bestIdx].id) as 0 | 1 | 2;
  return originalIdx;
}

// ponytail: pure logic, no external deps; add tests for edge cases when needed.
