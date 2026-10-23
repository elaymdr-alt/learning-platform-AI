/**
 * Writes the spoken text of a course's lessons into one plain-text file, for pasting into Google AI Studio by hand.
 *
 *   npx tsx scripts/academy/export-course-text.mts git              all lessons -> data/voice-text/git-all.txt
 *   npx tsx scripts/academy/export-course-text.mts git --first=3    the first 3 lessons -> data/voice-text/git-first3.txt
 *
 * Each lesson starts with the spoken line "درس شماره <n>", so the voice announces where one lesson ends and the next
 * begins and you can cut the audio there. Nothing here calls a model.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { ACADEMY_COURSES } from '../../packages/content/src/index.js';
import { lessonSpeechChunks } from '../../apps/web/src/lib/speech.js';

const [courseId, ...flags] = process.argv.slice(2);
const first = Number(flags.find((f) => f.startsWith('--first='))?.slice(8) ?? '0') || undefined;
const course = ACADEMY_COURSES.find((c) => c.id === courseId);
if (course === undefined) throw new Error(`unknown course "${courseId}"; try one of: ${ACADEMY_COURSES.map((c) => c.id).join(', ')}`);

const lessons = course.chapters.flatMap((chapter) => chapter.lessons).slice(0, first);
const parts = lessons.map((lesson, index) => {
  const text = lessonSpeechChunks(lesson as never, 'fa').map((chunk) => chunk.text).join('\n\n');
  return `=== LESSON ${index + 1}/${lessons.length}: ${lesson.id} ===\n\n${text}`;
});
const dir = join('data', 'voice-text');
mkdirSync(dir, { recursive: true });
const file = join(dir, `${course.id}-${first === undefined ? 'all' : `first${first}`}.txt`);
const body = parts.join('\n\n\n');
writeFileSync(file, body, 'utf8');
console.log(`${file}: ${lessons.length} lessons, ${body.length} characters, ~${Math.round(body.length * 0.086 / 60)} minutes of speech`);
