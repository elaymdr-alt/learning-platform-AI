/**
 * Checks that each course's embedding index is complete and sound:
 *   1. vectors.json lists exactly the ids of chunks.jsonl, in the same order (a stale index after a re-fetch fails here);
 *   2. vectors.bin has exactly ids x dim float32 values;
 *   3. every vector is finite, unit length and not all zeros;
 *   4. no two chunks with different text share a vector;
 *   5. self-retrieval: the chunk's own opening, embedded as a query by the live Ollama model, finds that chunk in the top 3.
 * Run: npx tsx scripts/academy/verify-embeddings.mts [course ...]
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { embedQuery } from '../../apps/api/src/academy/retrieval.js';

const ROOT = 'data/academy';
const SAMPLES = 8;

interface Chunk { id: string; title: string; text: string }

const wanted = process.argv.slice(2);
const courses = (wanted.length > 0 ? wanted : readdirSync(ROOT)).filter((c) => existsSync(join(ROOT, c, 'chunks.jsonl')));
let failed = 0;

for (const course of courses) {
  const dir = join(ROOT, course);
  const problems: string[] = [];
  if (!existsSync(join(dir, 'vectors.json')) || !existsSync(join(dir, 'vectors.bin'))) {
    console.log(`FAIL ${course}: no embedding index`);
    failed += 1;
    continue;
  }
  const chunks = readFileSync(join(dir, 'chunks.jsonl'), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l) as Chunk);
  const meta = JSON.parse(readFileSync(join(dir, 'vectors.json'), 'utf8')) as { model: string; dim: number; ids: string[] };
  const raw = readFileSync(join(dir, 'vectors.bin'));
  const n = chunks.length;
  const dim = meta.dim;

  if (meta.ids.length !== n) problems.push(`index has ${meta.ids.length} ids, chunks has ${n}`);
  else if (meta.ids.some((id, i) => id !== chunks[i]?.id)) problems.push('ids differ from chunks.jsonl (stale index)');
  if (raw.length !== meta.ids.length * dim * 4) problems.push(`vectors.bin is ${raw.length} bytes, expected ${meta.ids.length * dim * 4}`);

  if (problems.length === 0) {
    const flat = new Float32Array(raw.buffer, raw.byteOffset, raw.length / 4);
    const seen = new Map<string, string>();
    let bad = 0;
    let duplicates = 0;
    for (let r = 0; r < n; r += 1) {
      let norm = 0;
      let key = '';
      for (let c = 0; c < dim; c += 1) {
        const x = flat[r * dim + c] as number;
        if (!Number.isFinite(x)) bad += 1;
        norm += x * x;
        if (c < 8) key += x.toFixed(5);
      }
      if (Math.abs(Math.sqrt(norm) - 1) > 0.01) bad += 1;
      const previous = seen.get(key);
      if (previous !== undefined && previous !== (chunks[r] as Chunk).text) duplicates += 1;
      seen.set(key, (chunks[r] as Chunk).text);
    }
    if (bad > 0) problems.push(`${bad} vectors are not finite/unit length`);
    if (duplicates > 0) problems.push(`${duplicates} different chunks share a vector`);

    // Self-retrieval on evenly spaced chunks.
    let hits = 0;
    const picks = Array.from({ length: Math.min(SAMPLES, n) }, (_, i) => Math.floor((i * n) / Math.min(SAMPLES, n)));
    for (const row of picks) {
      const chunk = chunks[row] as Chunk;
      const q = await embedQuery(`${chunk.title}\n${chunk.text}`.slice(0, 600));
      const scores = Array.from({ length: n }, (_, r) => {
        let dot = 0;
        for (let c = 0; c < dim; c += 1) dot += (q[c] as number) * (flat[r * dim + c] as number);
        return { r, dot };
      }).sort((a, b) => b.dot - a.dot);
      if (scores.slice(0, 3).some((s) => s.r === row)) hits += 1;
    }
    if (hits < picks.length) problems.push(`self-retrieval ${hits}/${picks.length}`);
    if (problems.length === 0) console.log(`ok   ${course}: ${n} vectors, ${dim}d, ${meta.model}, self-retrieval ${hits}/${picks.length}`);
  }
  if (problems.length > 0) {
    failed += 1;
    console.log(`FAIL ${course}: ${problems.join('; ')}`);
  }
}
console.log(failed === 0 ? `all ${courses.length} indexes are complete and sound` : `${failed} of ${courses.length} indexes have problems`);
process.exitCode = failed === 0 ? 0 : 1;
