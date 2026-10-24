import type { AcademyCourseContent } from './types.js';

/** Return union of concepts from start of course up to and including lessonId.
 *  Lessons without `concepts` contribute nothing.
 *  Order preserved, duplicates removed.
 */
export function allowedConceptsUpTo(course: AcademyCourseContent, lessonId: string): readonly string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  let found = false;
  for (const chapter of course.chapters) {
    for (const lesson of chapter.lessons) {
      if (lesson.id === lessonId) {
        found = true;
      }
      if (lesson.concepts) {
        for (const c of lesson.concepts) {
          if (!seen.has(c)) {
            seen.add(c);
            result.push(c);
          }
        }
      }
      if (found) {
        // after processing target lesson, break loops
        break;
      }
    }
    if (found) break;
  }
  return found ? result : [];
}
