/**
 * Lists the lessons that still have no recording, for every course that already has at least one, and writes
 * ready-to-paste text files for them (grouped like `audio:batches`, but only the missing lessons).
 *
 *   npm run audio:missing                  all such courses
 *   npm run audio:missing -- --course=dsa  one course
 *
 * Writes data/voice-text/MISSING.md (the list) and data/voice-text/missing/<course>-NN.txt (the text to paste).
 * Each lesson starts with the spoken line "درس شماره N" (N counts from 1 inside the file). No model is called.
 */
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { ACADEMY_COURSES } from '../../packages/content/src/index.js';
import { lessonSpeechChunks } from '../../apps/web/src/lib/speech.js';

const only = process.argv.find((a) => a.startsWith('--course='))?.slice(9);
const MAX_CHARS = 24_000;
const has = (id: string): boolean => existsSync(join('data', 'audio', id, 'manifest.json'));

const outDir = join('data', 'voice-text', 'missing');
mkdirSync(outDir, { recursive: true });
for (const f of readdirSync(outDir)) if (only === undefined || f.startsWith(`${only}-`)) rmSync(join(outDir, f));

const lines: string[] = ['# Lessons without a recording', '', `(made ${new Date().toISOString().slice(0, 16)}; text files are in data/voice-text/missing/)`, ''];
let missingTotal = 0;
for (const course of ACADEMY_COURSES) {
  if (only !== undefined && course.id !== only) continue;
  const lessons = course.chapters.flatMap((c) => c.lessons);
  const done = lessons.filter((l) => has(l.id)).length;
  if (done === 0) continue; // a course nobody has started is not "missing", it is not begun
  const missing = lessons.map((lesson, index) => ({ lesson, number: index + 1 })).filter(({ lesson }) => !has(lesson.id));
  if (missing.length === 0) continue;
  missingTotal += missing.length;
  lines.push(`## ${course.id}: ${missing.length} of ${lessons.length} lessons missing`, '');
  let part: { number: number; id: string; text: string }[] = [];
  let size = 0;
  let fileNo = 0;
  const flush = (): void => {
    if (part.length === 0) return;
    fileNo += 1;
    const name = `${course.id}-${String(fileNo).padStart(2, '0')}.txt`;
    writeFileSync(join(outDir, name), part.map((p, i) => `درس شماره ${i + 1}.\n\n${p.text}`).join('\n\n\n'), 'utf8');
    lines.push(`- \`${name}\`: course lessons ${part.map((p) => p.number).join(', ')} (${part.map((p) => p.id).join(', ')})`);
    part = [];
    size = 0;
  };
  for (const { lesson, number } of missing) {
    const text = lessonSpeechChunks(lesson as never, 'fa').map((chunk) => chunk.text).join('\n\n');
    if (part.length > 0 && size + text.length > MAX_CHARS) flush();
    part.push({ number, id: lesson.id, text });
    size += text.length;
  }
  flush();
  lines.push('');
}
if (missingTotal === 0) lines.push('Nothing is missing.');
writeFileSync(join('data', 'voice-text', 'MISSING.md'), lines.join('\n'), 'utf8');
console.log(`${missingTotal} lessons without a recording; see data/voice-text/MISSING.md`);
