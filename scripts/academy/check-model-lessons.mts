/**
 * Quality gate for lessons in the new format (worked examples, try-it tasks, recap, next, concepts).
 * Run: npx tsx scripts/academy/check-model-lessons.mts <course>
 */
import { ACADEMY_COURSES } from '@lpa/content';

const id = process.argv[2] ?? '';
const course = ACADEMY_COURSES.find((c) => c.id === id);
if (course === undefined) throw new Error(`unknown course "${id}"`);
let problems = 0;
for (const lesson of course.chapters.flatMap((c) => c.lessons)) {
  const issues: string[] = [];
  if ((lesson.worked_examples?.length ?? 0) < 2) issues.push(`worked_examples ${lesson.worked_examples?.length ?? 0}/2`);
  if ((lesson.try_it?.length ?? 0) < 3) issues.push(`try_it ${lesson.try_it?.length ?? 0}/3`);
  if ((lesson.recap ?? '').trim() === '') issues.push('recap missing');
  if ((lesson.next ?? '').trim() === '') issues.push('next missing');
  if ((lesson.concepts?.length ?? 0) === 0) issues.push('concepts missing');
  if (issues.length > 0) {
    problems += 1;
    console.log(`✗ ${lesson.id}: ${issues.join(', ')}`);
  }
}
console.log(`check-model-lessons ${id}: ${problems === 0 ? 'OK' : `${problems} lesson(s) not in the new format`}`);
if (problems > 0) process.exitCode = 1;
