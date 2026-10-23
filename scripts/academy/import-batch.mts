/**
 * Cuts a recording made in Google AI Studio from one batch file back into one recording per lesson.
 *
 *   npm run audio:import -- git-01                    reads data/voice-in/git-01.wav
 *   npm run audio:import -- git-01 --file=C:\x\a.wav  reads another file
 *   npm run audio:import -- git-01 --dry              only shows where it would cut
 *   npm run audio:import -- git-01 --force            cuts even when a boundary is not clear-cut
 *   npm run audio:import -- --course=git --lessons=3-7 --file=<recording.wav>
 *                                                     a recording of lessons 3 to 7 of a course (numbered from 1 in
 *                                                     course order), for text you pasted in your own grouping
 *
 * Each lesson is stored like an uploaded recording (data/audio/<lesson>/), so the lesson page plays it at once.
 * The cut points come from the pauses and the sizes of the lessons; always listen to the first seconds of a lesson or
 * two after an import. Nothing here calls a model or a network.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { ACADEMY_COURSES } from '../../packages/content/src/index.js';
import { lessonSpeechChunks } from '../../apps/web/src/lib/speech.js';
import { saveUploadedNarration } from '../../apps/api/src/academy/audio.js';
import { findSilences, parseWav, planBoundaries, skipAnnouncement, slice, toMp3 } from '../../apps/api/src/academy/audio-split.js';

function arg(name: string): string | undefined {
  return process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
}
type BatchLesson = { id: string; chars: number; blocks: { id: string; chars: number }[] };
let batchId = process.argv.slice(2).find((a) => !a.startsWith('--'));
let lessons: BatchLesson[];
const range = /^(\d+)-(\d+)$/.exec(arg('lessons') ?? '');
if (arg('course') !== undefined && range !== null) {
  // A recording of lessons a..b of a course, pasted from `export-course-text` (global numbers: "درس شماره 3." ...).
  const course = ACADEMY_COURSES.find((c) => c.id === arg('course'));
  if (course === undefined) throw new Error(`unknown course "${arg('course')}"`);
  const all = course.chapters.flatMap((chapter) => chapter.lessons);
  const from = Number(range[1]);
  const to = Number(range[2]);
  batchId = `${course.id}-${from}-${to}`;
  lessons = all.slice(from - 1, to).map((lesson, i) => {
    const chunks = lessonSpeechChunks(lesson as never, 'fa');
    const text = chunks.map((chunk) => chunk.text).join('\n\n');
    return { id: lesson.id, chars: `درس شماره ${from + i}.\n\n${text}`.length, blocks: chunks.map((c) => ({ id: c.id, chars: c.text.length })) };
  });
  if (lessons.length !== to - from + 1) throw new Error(`the course has only ${all.length} lessons`);
} else {
  if (batchId === undefined) throw new Error('say which batch: npm run audio:import -- <batch-id>   (ids are in data/voice-text/index.json)');
  const index = JSON.parse(readFileSync(process.env['LPA_VOICE_INDEX'] ?? join('data', 'voice-text', 'index.json'), 'utf8')) as { batches: { id: string; lessons: BatchLesson[] }[] };
  const found = index.batches.find((b) => b.id === batchId);
  if (found === undefined) throw new Error(`no batch "${batchId}" in data/voice-text/index.json`);
  lessons = found.lessons;
}
const batch = { id: batchId as string, lessons };

const file = arg('file') ?? join('data', 'voice-in', `${batchId}.wav`);
if (!existsSync(file)) throw new Error(`recording not found: ${file}`);
const wav = parseWav(readFileSync(file));
const total = wav.samples.length / wav.sampleRate;
const silences = findSilences(wav);
console.log(`${file}: ${(total / 60).toFixed(1)} minutes, ${silences.length} pauses, ${batch.lessons.length} lessons`);

const reports = planBoundaries(silences, total, batch.lessons.map((l) => l.chars));
const starts = [0, ...reports.map((r) => r.cut)].map((from) => skipAnnouncement(silences, from));
let unsure = 0;
batch.lessons.forEach((lesson, i) => {
  const end = i < reports.length ? (reports[i] as { cut: number }).cut : total;
  const report = i > 0 ? reports[i - 1] : undefined;
  if (report !== undefined && !report.sure) unsure += 1;
  const note = report === undefined ? '' : `  boundary: pause ${report.pauseSeconds.toFixed(2)} s (next best ${report.runnerUpSeconds.toFixed(2)} s), expected at ${(report.expected / 60).toFixed(1)} min${report.sure ? '' : '  <-- NOT CLEAR'}`;
  console.log(`${String(i + 1).padStart(2)}. ${lesson.id}  ${(starts[i] as number / 60).toFixed(1)} - ${(end / 60).toFixed(1)} min${note}`);
});

if (process.argv.includes('--dry')) process.exit(0);
if (unsure > 0 && !process.argv.includes('--force')) {
  console.error(`${unsure} boundary(ies) are not clear-cut: nothing was written. Look at the numbers above, or use --force.`);
  process.exit(1);
}
const dir = process.env['LPA_AUDIO_DIR'] || join('data', 'audio');
batch.lessons.forEach((lesson, i) => {
  const end = i < reports.length ? (reports[i] as { cut: number }).cut : total;
  const mp3 = toMp3(slice(wav, starts[i] as number, end), wav.sampleRate);
  const saved = saveUploadedNarration(dir, lesson.id, mp3, lesson.blocks);
  if (!saved.ok) throw new Error(`${lesson.id}: ${saved.message}`);
});
console.log(`saved ${batch.lessons.length} lessons to ${dir}. Open one of them in the platform and press "read the lesson".`);
