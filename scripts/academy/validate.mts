/**
 * The gate: a course is only buildable when every source has real text, and a built lesson
 * only counts when it cites real passages. Exit code 1 lists every problem.
 * Run: npx tsx scripts/academy/validate.mts [course ...]   (npm run academy:validate)
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { ACADEMY_CATALOG } from '@lpa/content';

const MIN_CHUNKS_PER_SOURCE = 5;
const only = process.argv.slice(2);
let problems = 0;
const fail = (msg: string): void => {
  problems += 1;
  console.log(`✗ ${msg}`);
};

for (const course of ACADEMY_CATALOG) {
  if (only.length > 0 && !only.includes(course.id)) continue;
  const dir = join('data/academy', course.id);
  const chunksFile = join(dir, 'chunks.jsonl');
  if (!existsSync(chunksFile)) {
    fail(`${course.id}: no dataset (run fetch)`);
    continue;
  }
  const chunks = readFileSync(chunksFile, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l) as { url: string });
  for (const source of course.sources) {
    const n = chunks.filter((c) => c.url.startsWith(`${source.web}/`)).length;
    if (n < MIN_CHUNKS_PER_SOURCE) fail(`${course.id}: source ${source.repo} has only ${n} chunks`);
  }
  if (!existsSync(join(dir, 'vectors.json'))) fail(`${course.id}: not embedded (run embed)`);
  else {
    const ids = (JSON.parse(readFileSync(join(dir, 'vectors.json'), 'utf8')) as { ids: string[] }).ids.length;
    if (ids !== chunks.length) fail(`${course.id}: ${ids} vectors for ${chunks.length} chunks (re-embed)`);
  }
  const lessonsDir = join(dir, 'lessons');
  if (existsSync(lessonsDir)) {
    for (const f of readdirSync(lessonsDir)) {
      const lesson = JSON.parse(readFileSync(join(lessonsDir, f), 'utf8')) as { sources?: { url: string }[] };
      const real = (lesson.sources ?? []).filter((s) => chunks.some((c) => c.url === s.url));
      if (real.length === 0) fail(`${course.id}/${f}: lesson cites no real source`);
    }
  }
}
console.log(problems === 0 ? 'academy: all checks passed' : `academy: ${problems} problem(s)`);
process.exitCode = problems === 0 ? 0 : 1;
