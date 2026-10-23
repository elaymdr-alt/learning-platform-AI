/**
 * Cuts a recording made in Google AI Studio from one batch file back into one recording per lesson.
 *
 *   npm run audio:import -- git-01                    reads data/voice-in/git-01.wav
 *   npm run audio:import -- git-01 --file=C:\x\a.wav  reads another file
 *   npm run audio:import -- git-01 --dry              only shows where it would cut
 *   npm run audio:import -- git-01 --force            cuts even when a boundary is not clear-cut
 *
 * Each lesson is stored like an uploaded recording (data/audio/<lesson>/), so the lesson page plays it at once.
 * The cut points come from the pauses and the sizes of the lessons; always listen to the first seconds of a lesson or
 * two after an import. Nothing here calls a model or a network.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { saveUploadedNarration } from '../../apps/api/src/academy/audio.js';
import { findSilences, parseWav, planBoundaries, skipAnnouncement, slice, toMp3 } from '../../apps/api/src/academy/audio-split.js';

function arg(name: string): string | undefined {
  return process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
}
const batchId = process.argv.slice(2).find((a) => !a.startsWith('--'));
if (batchId === undefined) throw new Error('say which batch: npm run audio:import -- <batch-id>   (ids are in data/voice-text/index.json)');

const index = JSON.parse(readFileSync(process.env['LPA_VOICE_INDEX'] ?? join('data', 'voice-text', 'index.json'), 'utf8')) as {
  batches: { id: string; lessons: { id: string; chars: number; blocks: { id: string; chars: number }[] }[] }[];
};
const batch = index.batches.find((b) => b.id === batchId);
if (batch === undefined) throw new Error(`no batch "${batchId}" in data/voice-text/index.json`);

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
