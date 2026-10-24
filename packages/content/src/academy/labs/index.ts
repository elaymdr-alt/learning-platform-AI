export const LESSON_LABS: readonly LessonLab[] = [] as const;

import type { LessonLab } from '../lab.js';

export function lessonLab(lessonId: string): LessonLab | undefined {
  return LESSON_LABS.find(l => l.lesson_id === lessonId);
}
