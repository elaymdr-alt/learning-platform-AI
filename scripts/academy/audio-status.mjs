// Progress of the narration batch (ADR-0015): npm run audio:status
import { existsSync, readdirSync, statSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = join('data', 'audio');
const TOTAL = 539;
let done = 0;
let partial = 0;
let bytes = 0;
let newest = 0;
if (existsSync(dir)) {
  for (const lesson of readdirSync(dir)) {
    const folder = join(dir, lesson);
    if (!statSync(folder).isDirectory()) continue;
    if (existsSync(join(folder, 'manifest.json'))) done += 1;
    else partial += 1;
    for (const file of readdirSync(folder)) {
      const stat = statSync(join(folder, file));
      bytes += stat.size;
      newest = Math.max(newest, stat.mtimeMs);
    }
  }
}
const minutesAgo = newest === 0 ? null : Math.round((Date.now() - newest) / 60000);
console.log(`Lessons finished : ${done} / ${TOTAL}  (${((done / TOTAL) * 100).toFixed(1)}%)`);
console.log(`Lessons in progress: ${partial}`);
console.log(`Size on disk     : ${(bytes / 1024 / 1024).toFixed(0)} MB`);
console.log(minutesAgo === null ? 'No audio yet.' : `Last file written: ${minutesAgo} minute(s) ago ${minutesAgo > 5 ? '  <-- looks STOPPED, run: npm run audio:generate' : '  (running)'}`);
if (existsSync('data/audio-generate.log')) {
  const lines = readFileSync('data/audio-generate.log', 'utf8').trim().split('\n');
  console.log(`Last log line    : ${lines[lines.length - 1]}`);
}
