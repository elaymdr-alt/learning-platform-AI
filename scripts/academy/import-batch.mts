/**
 * Cuts a recording made in Google AI Studio from one batch file back into one recording per lesson.
 *
 *   npm run audio:import -- git-01                    reads data/voice-in/git-01.wav
 *   npm run audio:import -- git-01 --file=C:\x\a.wav  reads another file
 *   npm run audio:import -- git-01 --dry              only shows where it would cut
 *   npm run audio:import -- git-01 --force            cuts even when a boundary is not clear-cut
 *   npm run audio:import -- git-01 --cut=5:1821.3     sets boundary 5 by hand (seconds), when Whisper missed it
 *   npm run audio:import -- --course=git --lessons=3-7 --file=<recording.wav>      (or --lessons=9,10,14 for a list)
 *                                                     a recording of lessons 3 to 7 of a course (numbered from 1 in
 *                                                     course order), for text you pasted in your own grouping
 *
 * Each lesson is stored like an uploaded recording (data/audio/<lesson>/), so the lesson page plays it at once.
 * The cut points come from the pauses and the sizes of the lessons; always listen to the first seconds of a lesson or
 * two after an import. Nothing here calls a model or a network.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { ACADEMY_COURSES } from '../../packages/content/src/index.js';
import { lessonSpeechChunks } from '../../apps/web/src/lib/speech.js';
import { saveUploadedNarration } from '../../apps/api/src/academy/audio.js';
import { findSilences, parseWav, planBoundaries, skipAnnouncement, slice, toMp3 } from '../../apps/api/src/academy/audio-split.js';

function arg(name: string): string | undefined {
  return process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
}
type BatchLesson = { id: string; chars: number; blocks: { id: string; chars: number }[]; head?: string };
let batchId = process.argv.slice(2).find((a) => !a.startsWith('--'));
let lessons: BatchLesson[];
// --lessons=3-7 (a range) or --lessons=9,10,14 (a list), numbered from 1 in course order.
const spec = arg('lessons') ?? '';
const rangeMatch = /^(\d+)-(\d+)$/.exec(spec);
const numbers = rangeMatch !== null
  ? Array.from({ length: Number(rangeMatch[2]) - Number(rangeMatch[1]) + 1 }, (_, k) => Number(rangeMatch[1]) + k)
  : /^\d+(,\d+)*$/.test(spec) ? spec.split(',').map(Number) : [];
if (arg('course') !== undefined && numbers.length > 0) {
  // A recording of these lessons of a course, pasted from `export-course-text` or `audio:missing`.
  const course = ACADEMY_COURSES.find((c) => c.id === arg('course'));
  if (course === undefined) throw new Error(`unknown course "${arg('course')}"`);
  const all = course.chapters.flatMap((chapter) => chapter.lessons);
  batchId = `${course.id}-${spec}`;
  lessons = numbers.map((n, i) => {
    const lesson = all[n - 1];
    if (lesson === undefined) throw new Error(`the course has only ${all.length} lessons`);
    const chunks = lessonSpeechChunks(lesson as never, 'fa');
    const text = chunks.map((chunk) => chunk.text).join('\n\n');
    return { id: lesson.id, chars: `درس شماره ${i + 1}.\n\n${text}`.length, blocks: chunks.map((c) => ({ id: c.id, chars: c.text.length })), head: text.slice(0, 140) };
  });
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

// Where each lesson after the first should begin, from the sizes of the lessons (good to about a minute).
const chars = batch.lessons.map((l) => l.chars);
const sum = chars.reduce((a, b) => a + b, 0);
let passed = 0;
const expected = chars.slice(0, -1).map((c) => {
  passed += c;
  return (total * passed) / sum;
});

// Whisper finds the spoken "درس شماره N" near each expected spot; the pause before it is the cut.
const WINDOW = 110;
const python = process.env['LPA_WHISPER_PYTHON'] ?? join('data', 'tools', 'whisper-venv', 'Scripts', 'python.exe');
const windows = [[0, Math.min(25, total)], ...expected.map((e) => [Math.max(0, e - WINDOW), Math.min(total, e + WINDOW)])];
let announcements: { start: number; end: number; text: string }[] = [];
if (existsSync(python)) {
  console.log(`listening for the lesson announcements (${Math.round(windows.reduce((n, w) => n + (w[1] as number) - (w[0] as number), 0) / 60)} min of audio, a few minutes)...`);
  const out = execFileSync(python, [join('scripts', 'academy', 'find-announcements.py'), file, ...windows.map((w) => `${w[0]},${w[1]}`)], {
    env: { ...process.env, HF_HUB_OFFLINE: '1', PYTHONIOENCODING: 'utf-8' },
    maxBuffer: 64 * 1024 * 1024,
    encoding: 'utf8',
  });
  announcements = (JSON.parse(out) as { announcements: typeof announcements }).announcements;
} else {
  console.log('Whisper is not installed (data/tools/whisper-venv): using the pauses only.');
}

// The number is often misheard and its end is a guess: the lesson's own speech starts after the pause that follows it.
const afterAnnouncement = (end: number): number => silences.find((s) => s.start >= end - 0.3 && s.start <= end + 1.2)?.end ?? end + 0.15;
const pauseFallback = planBoundaries(silences, total, chars);
let unsure = 0;
const cuts: number[] = []; // where each lesson after the first ends the previous one
const starts: number[] = []; // where each lesson's own speech begins (after "درس شماره N")
const first = announcements.find((a) => a.start < 5);
starts.push(first !== undefined ? afterAnnouncement(first.end) : skipAnnouncement(silences, 0));
// Words Whisper heard around an expected boundary, to find a lesson title by similarity (spelling is rough, so trigrams).
const norm3 = (t: string): Set<string> => {
  const n = t.replace(/[^؀-ۿ]/g, '').replace(/[ً-ٟ‌]/g, '').replace(/[يى]/g, 'ی').replace(/ك/g, 'ک');
  return new Set(Array.from({ length: Math.max(0, n.length - 2) }, (_, k) => n.slice(k, k + 3)));
};
function findByTitle(head: string | undefined, around: number): number | undefined {
  if (head === undefined || !existsSync(python)) return undefined;
  const out = execFileSync(python, [join('scripts', 'academy', 'find-announcements.py'), file, `${Math.max(0, around - 200)},${Math.min(total, around + 200)}`], {
    env: { ...process.env, HF_HUB_OFFLINE: '1', PYTHONIOENCODING: 'utf-8', LPA_DEBUG: '1' },
    maxBuffer: 64 * 1024 * 1024,
    encoding: 'utf8',
  });
  const words = ((JSON.parse(out) as { debug_words: string[] | null }).debug_words ?? []).map((w) => {
    const at = w.indexOf(':');
    return { start: Number(w.slice(0, at)), text: w.slice(at + 1) };
  });
  const wanted = norm3(head.slice(0, 90));
  let best: { start: number; score: number } | undefined;
  for (let k = 0; k + 8 <= words.length; k += 1) {
    const heard = norm3(words.slice(k, k + 12).map((w) => w.text).join(' '));
    const score = [...heard].filter((g) => wanted.has(g)).length / Math.max(1, heard.size);
    if (best === undefined || score > best.score) best = { start: (words[k] as { start: number }).start, score };
  }
  return best !== undefined && best.score >= 0.4 ? best.start : undefined;
}

const notes: string[] = [first === undefined ? '  first announcement NOT HEARD' : `  heard "${first.text}" at the start`];
expected.forEach((e, i) => {
  const near = announcements
    .filter((a) => a.start > (cuts[i - 1] ?? 0) + 30 && Math.abs(a.start - e) <= WINDOW)
    .sort((a, b) => Math.abs(a.start - e) - Math.abs(b.start - e));
  // --cut=<boundary number>:<seconds> sets a boundary by hand (the pause around that time), for an announcement Whisper missed.
  const manual = process.argv.map((a) => /^--cut=(\d+):([\d.]+)$/.exec(a)).find((m) => m !== null && Number(m[1]) === i + 1);
  if (manual !== undefined && manual !== null) {
    const at = Number(manual[2]);
    const pause = silences.find((s) => s.end >= at - 0.6 && s.start <= at + 0.6);
    const cut = pause === undefined ? at : (pause.start + pause.end) / 2;
    cuts.push(cut);
    starts.push(afterAnnouncement(cut + 1.0));
    notes.push(`  boundary set by hand at ${(cut / 60).toFixed(2)} min (expected ${(e / 60).toFixed(1)})`);
    return;
  }
  const hit = near[0];
  if (hit === undefined) {
    // Whisper did not hear "درس شماره N" (or heard something else): find where the lesson's title is spoken instead.
    const byTitle = findByTitle(batch.lessons[i + 1]?.head, e);
    if (byTitle !== undefined) {
      const before = silences.filter((s) => s.end <= byTitle - 0.3 && s.end >= byTitle - 3.5).pop();
      const cut = before === undefined ? byTitle - 1.8 : (before.start + before.end) / 2;
      cuts.push(cut);
      starts.push(afterAnnouncement(cut + 1.0));
      notes.push(`  announcement not heard; the lesson title was heard at ${(byTitle / 60).toFixed(2)} min (expected ${(e / 60).toFixed(1)}): cut before it`);
      return;
    }
    const fallback = pauseFallback[i] as { cut: number };
    cuts.push(fallback.cut);
    starts.push(skipAnnouncement(silences, fallback.cut));
    unsure += 1;
    notes.push(`  announcement NOT HEARD near ${(e / 60).toFixed(1)} min: cut at the nearest long pause (unsure)`);
    return;
  }
  // Cut in the pause just before the announcement, if there is one; otherwise a moment before it.
  const pause = silences.find((s) => s.end <= hit.start + 0.3 && s.end >= hit.start - 2);
  cuts.push(pause === undefined ? hit.start - 0.1 : (pause.start + pause.end) / 2);
  starts.push(afterAnnouncement(hit.end));
  const distance = Math.abs(hit.start - e);
  if (distance > 90) unsure += 1;
  notes.push(`  heard "${hit.text}" at ${(hit.start / 60).toFixed(2)} min (expected ${(e / 60).toFixed(1)})${distance > 90 ? '  <-- FAR FROM EXPECTED' : ''}`);
});
batch.lessons.forEach((lesson, i) => {
  const end = i < cuts.length ? (cuts[i] as number) : total;
  console.log(`${String(i + 1).padStart(2)}. ${lesson.id}  ${((starts[i] as number) / 60).toFixed(2)} - ${(end / 60).toFixed(2)} min${notes[i]}`);
});

// A generation that stopped early leaves the last lesson cut short: at 0.079 s per character its recording should be
// about this long, and a recording much shorter than that is not saved (it would end in the middle of a sentence).
const lastIndex = batch.lessons.length - 1;
const lastSeconds = total - (starts[lastIndex] as number);
const lastExpected = (batch.lessons[lastIndex] as BatchLesson).chars * 0.079;
const lastIsShort = lastSeconds < lastExpected * 0.75;
if (lastIsShort) console.log(`   CUT SHORT: ${(batch.lessons[lastIndex] as BatchLesson).id} has ${(lastSeconds / 60).toFixed(1)} min of about ${(lastExpected / 60).toFixed(1)}; it is not saved, make it again`);

if (process.argv.includes('--dry')) process.exit(0);
if (unsure > 0 && !process.argv.includes('--force')) {
  console.error(`${unsure} boundary(ies) are not certain: nothing was written. Look at the lines above, or use --force.`);
  process.exit(1);
}
const dir = process.env['LPA_AUDIO_DIR'] || join('data', 'audio');
batch.lessons.forEach((lesson, i) => {
  if (i === lastIndex && lastIsShort) return;
  const end = i < cuts.length ? (cuts[i] as number) : total;
  const mp3 = toMp3(slice(wav, starts[i] as number, end), wav.sampleRate);
  const saved = saveUploadedNarration(dir, lesson.id, mp3, lesson.blocks);
  if (!saved.ok) throw new Error(`${lesson.id}: ${saved.message}`);
});
console.log(`saved ${batch.lessons.length} lessons to ${dir}. Open one of them in the platform and press "read the lesson".`);
