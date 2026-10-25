/**
 * Quality gate for lesson labs: every lab is well formed, belongs to a real lesson, uses only concepts taught up to
 * that lesson, and every code task is solvable (solution passes all tests) and not already solved (starter fails).
 * Run: npx tsx scripts/academy/check-labs.mts   (needs Node; Python for python tasks)
 */
import { ACADEMY_COURSES, LESSON_LABS, allowedConceptsUpTo, validateLab } from '@lpa/content';
import { codeRunner } from '../../apps/api/src/coach/node-runner.js';

const run = codeRunner();
let problems = 0;
const bad = (message: string): void => {
  problems += 1;
  console.log(`✗ ${message}`);
};

for (const lab of LESSON_LABS) {
  for (const message of validateLab(lab)) bad(`${lab.lesson_id}: ${message}`);
  const course = ACADEMY_COURSES.find((c) => lab.lesson_id.startsWith(`${c.id}-c`));
  if (course === undefined || !course.chapters.some((ch) => ch.lessons.some((l) => l.id === lab.lesson_id))) {
    bad(`${lab.lesson_id}: no such lesson`);
    continue;
  }
  const missing = allowedConceptsUpTo(course, lab.lesson_id).filter((c) => !lab.allowed_concepts.includes(c));
  if (missing.length > 0) bad(`${lab.lesson_id}: allowed_concepts lacks ${missing.slice(0, 3).join(', ')}`);
  for (const task of [lab.main, ...lab.variants]) {
    if (task.kind !== 'code') continue;
    const solved = await run(task.solution, task.tests, task.language ?? 'python');
    if (!solved.passed) bad(`${lab.lesson_id}/${task.id}: the reference solution fails its tests`);
    const starter = await run(task.starter ?? '', task.tests, task.language ?? 'python');
    if (starter.passed) bad(`${lab.lesson_id}/${task.id}: the starter already passes`);
  }
}
console.log(`${LESSON_LABS.length} lab(s) checked, ${problems} problem(s)`);
if (problems > 0) process.exitCode = 1;
