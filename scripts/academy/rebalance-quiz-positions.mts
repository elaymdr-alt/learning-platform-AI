/**
 * The repair model tends to put the correct option first, which leaves whole lessons whose four questions
 * all have the same answer position (a pattern a learner can exploit). This moves the correct option of
 * each question to a position derived from the lesson id and the question number, by swapping it with the
 * option that sits there. No wording changes. Only lessons where all four answers share one position are touched.
 * Run: npx tsx scripts/academy/rebalance-quiz-positions.mts
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = 'data/academy';
let touched = 0;
let lessons = 0;
for (const course of readdirSync(ROOT)) {
  const dir = join(ROOT, course, 'lessons');
  let files: string[];
  try {
    files = readdirSync(dir).filter((f) => f.endsWith('.json'));
  } catch {
    continue;
  }
  for (const f of files) {
    const path = join(dir, f);
    const lesson = JSON.parse(readFileSync(path, 'utf8')) as { id: string; quiz: { options: string[]; answer_index: number }[] };
    lessons += 1;
    if (new Set(lesson.quiz.map((q) => q.answer_index)).size > 1) continue;
    const seed = [...lesson.id].reduce((n, ch) => n + ch.charCodeAt(0), 0);
    lesson.quiz.forEach((q, i) => {
      const target = (seed + i) % 4;
      const options = [...q.options];
      [options[q.answer_index], options[target]] = [options[target] as string, options[q.answer_index] as string];
      q.options = options;
      q.answer_index = target;
    });
    writeFileSync(path, JSON.stringify(lesson, null, 2));
    touched += 1;
  }
}
console.log(`${lessons} lessons scanned, ${touched} rebalanced`);
