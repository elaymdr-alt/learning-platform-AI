/**
 * Groups the spoken text of every lesson into files of about 30 minutes, to paste into Google AI Studio by hand.
 *
 *   npm run audio:batches                  every course, in the order you study them
 *   npm run audio:batches -- --course=git  one course
 *   npm run audio:batches -- --max=30000   characters per file (default 24000, about 35 minutes of speech)
 *   npm run audio:batches -- --all         also the lessons that already have a recording
 *
 * Writes data/voice-text/batches/<course>-NN.txt (the text to paste) and data/voice-text/index.json (which lessons are
 * in which file, with their sizes; `npm run audio:import` reads it to cut the recording back into lessons).
 * A lesson is never split between two files. Each lesson starts with the spoken line "درس شماره N". No model is called.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { ACADEMY_COURSES, DEFAULT_PROFILE, academySkillById, studyOrder } from '../../packages/content/src/index.js';
import { lessonSpeechChunks } from '../../apps/web/src/lib/speech.js';

function arg(name: string): string | undefined {
  return process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
}

const MAX_CHARS = Number(arg('max') ?? '24000') || 24000;
const onlyCourse = arg('course');

// Courses in the order the learner meets them; the rest follow.
const lessonCourse = new Map(ACADEMY_COURSES.flatMap((c) => c.chapters.flatMap((ch) => ch.lessons.map((l) => [l.id, c.id] as const))));
const courseOrder = [
  ...studyOrder(DEFAULT_PROFILE).flatMap((skillId) => academySkillById(skillId)?.lesson_ids ?? []).map((id) => lessonCourse.get(id)),
  ...ACADEMY_COURSES.map((c) => c.id),
].filter((id, index, all): id is string => id !== undefined && all.indexOf(id) === index);

interface BatchLesson {
  readonly id: string;
  readonly chars: number;
  readonly blocks: readonly { readonly id: string; readonly chars: number }[];
}
interface Batch {
  readonly id: string;
  readonly course: string;
  readonly file: string;
  readonly chars: number;
  readonly minutes: number;
  readonly lessons: readonly BatchLesson[];
}

const outDir = join('data', 'voice-text', 'batches');
mkdirSync(outDir, { recursive: true });
const batches: Batch[] = [];

for (const courseId of courseOrder) {
  if (onlyCourse !== undefined && courseId !== onlyCourse) continue;
  const course = ACADEMY_COURSES.find((c) => c.id === courseId);
  if (course === undefined) continue;
  let parts: { lesson: BatchLesson; text: string }[] = [];
  const flush = (): void => {
    if (parts.length === 0) return;
    const number = batches.filter((b) => b.course === courseId).length + 1;
    const id = `${courseId}-${String(number).padStart(2, '0')}`;
    // The announcement is part of what is spoken, so it is part of the text and of each lesson's size.
    const texts = parts.map((p, i) => `درس شماره ${i + 1}.\n\n${p.text}`);
    const body = texts.join('\n\n\n');
    const file = join(outDir, `${id}.txt`);
    writeFileSync(file, body, 'utf8');
    batches.push({
      id,
      course: courseId,
      file,
      chars: body.length,
      minutes: Math.round((body.length * 0.086) / 60),
      lessons: parts.map((p, i) => ({ ...p.lesson, chars: (texts[i] as string).length })),
    });
    parts = [];
  };
  let size = 0;
  for (const lesson of course.chapters.flatMap((chapter) => chapter.lessons)) {
    // A lesson that already has a recording is left out (use --all to include it again).
    if (!process.argv.includes('--all') && existsSync(join('data', 'audio', lesson.id, 'manifest.json'))) continue;
    const chunks = lessonSpeechChunks(lesson as never, 'fa');
    const text = chunks.map((chunk) => chunk.text).join('\n\n');
    if (parts.length > 0 && size + text.length > MAX_CHARS) {
      flush();
      size = 0;
    }
    parts.push({ lesson: { id: lesson.id, chars: text.length, blocks: chunks.map((c) => ({ id: c.id, chars: c.text.length })) }, text });
    size += text.length;
  }
  flush();
}

const indexFile = join('data', 'voice-text', 'index.json');
if (onlyCourse === undefined || !existsSync(indexFile)) {
  writeFileSync(indexFile, JSON.stringify({ max_chars: MAX_CHARS, batches }, null, 2), 'utf8');
} else {
  // A single-course run updates only that course's entries.
  const previous = JSON.parse(readFileSync(indexFile, 'utf8')) as { batches: Batch[] };
  writeFileSync(indexFile, JSON.stringify({ max_chars: MAX_CHARS, batches: [...previous.batches.filter((b) => b.course !== onlyCourse), ...batches] }, null, 2), 'utf8');
}
const lessonCount = batches.reduce((n, b) => n + b.lessons.length, 0);
console.log(`${batches.length} files for ${lessonCount} lessons, about ${batches.reduce((n, b) => n + b.minutes, 0)} minutes of speech`);
console.log(`text files: ${outDir}`);
console.log(`next: paste the first file into AI Studio, save the WAV as data/voice-in/<id>.wav, then: npm run audio:import -- <id>`);
