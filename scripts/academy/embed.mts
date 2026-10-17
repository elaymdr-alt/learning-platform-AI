/**
 * Embeds each course's chunks locally with Ollama (bge-m3: multilingual, so Persian questions
 * find English passages). Free, offline, nothing leaves the machine. Writes
 * data/academy/<course>/vectors.bin (Float32, row-major) + vectors.json (ids, dim). Resumable.
 * Run: npx tsx scripts/academy/embed.mts [course ...]
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { ACADEMY_CATALOG } from '@lpa/content';

const OLLAMA = process.env['LPA_OLLAMA_URL'] ?? 'http://127.0.0.1:11434';
const MODEL = process.env['LPA_EMBED_MODEL'] ?? 'bge-m3';
const BATCH = 16;

async function embed(texts: string[]): Promise<number[][]> {
  const response = await fetch(`${OLLAMA}/api/embed`, {
    method: 'POST',
    body: JSON.stringify({ model: MODEL, input: texts }),
  });
  if (!response.ok) throw new Error(`ollama ${response.status}: ${await response.text()}`);
  return ((await response.json()) as { embeddings: number[][] }).embeddings;
}

const only = process.argv.slice(2);
for (const course of ACADEMY_CATALOG) {
  if (only.length > 0 && !only.includes(course.id)) continue;
  const dir = join('data/academy', course.id);
  const chunksFile = join(dir, 'chunks.jsonl');
  if (!existsSync(chunksFile)) continue;
  if (existsSync(join(dir, 'vectors.json'))) {
    console.log(`skip ${course.id} (done)`);
    continue;
  }
  const chunks = readFileSync(chunksFile, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l) as { id: string; title: string; text: string });
  const vectors: number[][] = [];
  for (let i = 0; i < chunks.length; i += BATCH) {
    const batch = chunks.slice(i, i + BATCH).map((c) => `${c.title}\n${c.text}`.slice(0, 4000));
    vectors.push(...(await embed(batch)));
    process.stdout.write(`\r${course.id}: ${Math.min(i + BATCH, chunks.length)}/${chunks.length}`);
  }
  const dim = vectors[0]?.length ?? 0;
  const flat = new Float32Array(vectors.length * dim);
  vectors.forEach((v, r) => {
    const norm = Math.hypot(...v) || 1;
    v.forEach((x, c) => (flat[r * dim + c] = x / norm));
  });
  writeFileSync(join(dir, 'vectors.bin'), Buffer.from(flat.buffer));
  writeFileSync(join(dir, 'vectors.json'), JSON.stringify({ model: MODEL, dim, ids: chunks.map((c) => c.id) }));
  console.log(`\n${course.id}: ${vectors.length} vectors (${dim}d)`);
}
