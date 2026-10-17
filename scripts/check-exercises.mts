/**
 * Proves every exercise is solvable: each reference solution must pass all of its own
 * tests, and each starter must fail at least one. Needs a local Python.
 * Usage: npx tsx scripts/check-exercises.mts
 */
import { EXERCISES } from '@lpa/content';
import { codeRunner } from '../apps/api/src/coach/node-runner.js';

const run = codeRunner();
let problems = 0;
for (const exercise of EXERCISES) {
  const solved = await run(exercise.solution, exercise.tests, exercise.language ?? 'python');
  if (!solved.passed) {
    problems += 1;
    console.log(`${exercise.id}: solution fails`, JSON.stringify(solved));
  }
  const starter = await run(exercise.starter, exercise.tests, exercise.language ?? 'python');
  if (starter.passed) {
    problems += 1;
    console.log(`${exercise.id}: starter already passes`);
  }
}
console.log(`${EXERCISES.length} exercise(s) checked, ${problems} problem(s)`);
if (problems > 0) process.exitCode = 1;
