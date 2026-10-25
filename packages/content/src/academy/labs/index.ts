import type { LessonLab } from '../lab.js';
import { PROGRAMMING_FOUNDATIONS_LABS } from './programming-foundations.js';

export const LESSON_LABS: readonly LessonLab[] = [...PROGRAMMING_FOUNDATIONS_LABS];

export function lessonLab(lessonId: string): LessonLab | undefined {
  return LESSON_LABS.find((l) => l.lesson_id === lessonId);
}
