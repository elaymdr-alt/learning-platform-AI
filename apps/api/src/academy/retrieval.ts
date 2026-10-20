import { spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Local retrieval over a course dataset (data/academy/<course>): the query is embedded with
 * Ollama and compared by cosine similarity against the normalised vectors. Used both by the
 * offline lesson writer and by the course tutor at runtime. A missing dataset or a stopped
 * Ollama is reported as an error — callers decide how to degrade, nothing is guessed.
 */
export interface Passage {
  readonly id: string;
  readonly title: string;
  readonly text: string;
  readonly url: string;
  readonly score: number;
}

interface Index {
  readonly dim: number;
  readonly vectors: Float32Array;
  readonly chunks: readonly { id: string; title: string; text: string; url: string }[];
}

const OLLAMA = process.env['LPA_OLLAMA_URL'] ?? 'http://127.0.0.1:11434';
const MODEL = process.env['LPA_EMBED_MODEL'] ?? 'bge-m3';
const cache = new Map<string, Index>();

export function datasetRoot(): string {
  return process.env['LPA_ACADEMY_DATA'] ?? 'data/academy';
}

export function hasDataset(course: string): boolean {
  return existsSync(join(datasetRoot(), course, 'vectors.json'));
}

function load(course: string): Index {
  const hit = cache.get(course);
  if (hit !== undefined) return hit;
  const dir = join(datasetRoot(), course);
  const meta = JSON.parse(readFileSync(join(dir, 'vectors.json'), 'utf8')) as { dim: number; ids: string[] };
  const buffer = readFileSync(join(dir, 'vectors.bin'));
  const vectors = new Float32Array(buffer.buffer, buffer.byteOffset, buffer.byteLength / 4);
  const byId = new Map(
    readFileSync(join(dir, 'chunks.jsonl'), 'utf8')
      .split('\n')
      .filter(Boolean)
      .map((l) => JSON.parse(l) as { id: string; title: string; text: string; url: string })
      .map((c) => [c.id, c] as const),
  );
  const chunks = meta.ids.map((id) => byId.get(id) ?? { id, title: '', text: '', url: '' });
  const index = { dim: meta.dim, vectors, chunks };
  cache.set(course, index);
  return index;
}

let starting: Promise<boolean> | undefined;

/**
 * Starts Ollama on demand (the owner does not keep it running): when a request finds it down,
 * launch `ollama serve` detached and wait up to 25 s for it to answer. Returns whether it is up.
 */
export function ensureOllama(): Promise<boolean> {
  starting ??= (async () => {
    const up = async (): Promise<boolean> => {
      try {
        return (await fetch(`${OLLAMA}/api/tags`, { signal: AbortSignal.timeout(2_000) })).ok;
      } catch {
        return false;
      }
    };
    if (await up()) return true;
    try {
      spawn('ollama', ['serve'], { detached: true, stdio: 'ignore', windowsHide: true }).on('error', () => undefined).unref();
    } catch {
      return false;
    }
    for (let i = 0; i < 25; i += 1) {
      await new Promise((r) => setTimeout(r, 1_000));
      if (await up()) return true;
    }
    return false;
  })().finally(() => {
    starting = undefined;
  });
  return starting;
}

export async function embedQuery(text: string, fetchImpl?: typeof fetch): Promise<Float32Array> {
  const call = (): Promise<Response> =>
    (fetchImpl ?? fetch)(`${OLLAMA}/api/embed`, {
      method: 'POST',
      body: JSON.stringify({ model: MODEL, input: [text.slice(0, 2000)] }),
      signal: AbortSignal.timeout(30_000),
    });
  let response: Response;
  try {
    response = await call();
  } catch (error) {
    // Only the real network path may start Ollama; tests inject fetchImpl and stay offline.
    if (fetchImpl !== undefined || !(await ensureOllama())) throw error;
    response = await call();
  }
  if (!response.ok) throw new Error(`embedding failed: ${response.status}`);
  const v = ((await response.json()) as { embeddings: number[][] }).embeddings[0] ?? [];
  const norm = Math.hypot(...v) || 1;
  return Float32Array.from(v, (x) => x / norm);
}

/** Top-k passages for a query; several queries are merged keeping each passage's best score. */
export async function retrieve(course: string, queries: readonly string[], k = 8, include?: (chunkId: string) => boolean): Promise<Passage[]> {
  const index = load(course);
  const best = new Map<number, number>();
  for (const query of queries) {
    const q = await embedQuery(query);
    for (let row = 0; row < index.chunks.length; row += 1) {
      // Optional filter: e.g. a lesson of a course that mirrors an upstream course reads only its own upstream folder.
      if (include !== undefined && !include((index.chunks[row] as Index['chunks'][number]).id)) continue;
      let dot = 0;
      const base = row * index.dim;
      for (let c = 0; c < index.dim; c += 1) dot += (index.vectors[base + c] as number) * (q[c] as number);
      if (dot > (best.get(row) ?? -1)) best.set(row, dot);
    }
  }
  return [...best.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, k)
    .map(([row, score]) => ({ ...(index.chunks[row] as Index['chunks'][number]), score }));
}

/** One line per source document with its first headings, for drafting a syllabus over the whole dataset. */
export function outline(course: string): string[] {
  const docs = new Map<string, string[]>();
  for (const chunk of load(course).chunks) {
    const doc = chunk.id.split(':')[1]?.split('#')[0] ?? '';
    const heads = docs.get(doc) ?? [];
    if (heads.length < 4 && chunk.title !== '' && !heads.includes(chunk.title)) heads.push(chunk.title);
    docs.set(doc, heads);
  }
  return [...docs.entries()].map(([doc, heads]) => `${doc} :: ${heads.join(' | ')}`);
}
