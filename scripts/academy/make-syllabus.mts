/**
 * Builds data/academy/<course>/syllabus.json for a course that mirrors an upstream course (see upstream.mts).
 *
 * The STRUCTURE comes from the upstream layout, not from a model: one chapter per upstream module or lecture, and
 * every lesson is bound to the exact chunks it must be written from (`chunk_ids`), so the Persian course covers
 * the same material in the same order. A model (beatapi.io, free deepseek) only writes the Persian titles,
 * summaries and objectives, one request per chapter. Resumable: chapters already named are kept.
 *
 * Run: npx tsx scripts/academy/make-syllabus.mts <course>
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { loadLocalEnvFile } from '@lpa/platform';

import { lessonLimits, upstreamChapters, type Chunk } from './upstream.mjs';

loadLocalEnvFile();
const KEYS = [process.env['BEATAPI_API_KEY'], process.env['BEATAPI_API_KEY_2'], process.env['BEATAPI_API_KEY_3']].filter((k): k is string => k !== undefined && k !== '');
const BASE = (process.env['BEATAPI_BASE_URL'] ?? 'https://api.beatapi.io/v1').replace(/\/$/, '');
const MODEL = (process.env['BEATAPI_MODELS'] ?? 'deepseek-v4.1-flash-free').split(',')[0]!.trim();
const DRY = process.argv.includes('--dry');
// --skeleton: the structure and chunk bindings with English placeholder titles, NO model call. An agent (or a person)
// then writes the Persian titles, summaries and objectives into the file by hand.
const SKELETON = process.argv.includes('--skeleton');
if (KEYS.length === 0 && !DRY && !SKELETON) throw new Error('BEATAPI_API_KEY is not set in .env');
if (!MODEL.endsWith('-free')) throw new Error(`refusing non-free model "${MODEL}"`);

const course = process.argv[2] ?? '';
const out = join('data/academy', course, 'syllabus.json');
/** Source text one lesson can be written from; a longer unit is cut into several lessons. */
const LIMITS = lessonLimits(course);
const MAX_CHARS_PER_LESSON = LIMITS.chars;

const chars = (chunks: readonly Chunk[]): number => chunks.reduce((n, c) => n + Math.min(c.text.length, 1800), 0);

/** Cuts a unit's chunks into contiguous parts (at most the course's limit) of similar size. */
function parts(chunks: readonly Chunk[]): Chunk[][] {
  const count = Math.min(LIMITS.max, Math.max(1, Math.ceil(chars(chunks) / MAX_CHARS_PER_LESSON)));
  const target = chars(chunks) / count;
  const result: Chunk[][] = [];
  let current: Chunk[] = [];
  let size = 0;
  for (const chunk of chunks) {
    if (current.length > 0 && size >= target && result.length < count - 1) {
      result.push(current);
      current = [];
      size = 0;
    }
    current.push(chunk);
    size += Math.min(chunk.text.length, 1800);
  }
  if (current.length > 0) result.push(current);
  return result;
}

async function ask(prompt: string, keyIndex: number): Promise<string> {
  for (let attempt = 1; attempt <= 6; attempt += 1) {
    const response = await fetch(`${BASE}/chat/completions`, {
      method: 'POST',
      signal: AbortSignal.timeout(240_000),
      headers: { 'content-type': 'application/json', authorization: `Bearer ${KEYS[keyIndex % KEYS.length]}` },
      body: JSON.stringify({ model: MODEL, stream: false, temperature: 0.2, max_tokens: 6000, messages: [{ role: 'user', content: prompt }] }),
    });
    const body = await response.text();
    if (response.status === 429 || response.status >= 500) {
      await new Promise((r) => setTimeout(r, 62_000));
      continue;
    }
    if (!response.ok) throw new Error(`status ${response.status}: ${body.slice(0, 160)}`);
    return (JSON.parse(body) as { choices: { message: { content?: string } }[] }).choices[0]?.message.content ?? '';
  }
  throw new Error('gave up after 6 attempts');
}

const headings = (chunks: readonly Chunk[]): string[] =>
  [...new Set(chunks.flatMap((c) => c.text.split('\n').filter((l) => /^#{1,3} /.test(l)).map((l) => l.replace(/^#+ /, '').trim())))].slice(0, 12);

interface Named { title: string; summary: string; lessons: { title: string; objective: string; queries: string[] }[] }

const chapters = upstreamChapters(course);
if (DRY) {
  // The plan without any model call: how many chapters and lessons, and how big each lesson's source is.
  for (const [i, chapter] of chapters.entries()) {
    const plan = chapter.units.flatMap((unit) => parts(unit.chunks));
    console.log(`${i + 1}. ${chapter.key} (${chapter.titleEn}): ${chapter.units.length} unit(s) -> ${plan.length} lesson(s), ${plan.map((p) => Math.round(chars(p) / 1000) + 'k').join(' ')}`);
  }
  console.log(`total: ${chapters.length} chapters, ${chapters.reduce((n, c) => n + c.units.flatMap((u) => parts(u.chunks)).length, 0)} lessons`);
  process.exit(0);
}
const existing: Record<string, unknown>[] = existsSync(out) ? (JSON.parse(readFileSync(out, 'utf8')) as Record<string, unknown>[]) : [];
const done = new Map(existing.map((c) => [String(c['upstream']), c]));
if (SKELETON) {
  if (existsSync(out) && !process.argv.includes('--force')) throw new Error(`${out} exists: pass --force to overwrite it`);
  const skeleton = chapters.map((chapter, index) => {
    const plan = chapter.units.flatMap((unit) => parts(unit.chunks).map((chunks, partIndex, all) => ({ unit, chunks, partIndex, of: all.length })));
    return {
      id: `${course}-c${index + 1}`,
      upstream: chapter.key,
      title: `TODO-FA: ${chapter.titleEn}`,
      summary: 'TODO-FA: one Persian sentence',
      lessons: plan.map((p, i) => ({
        id: `${course}-c${index + 1}-l${i + 1}`,
        title: `TODO-FA: ${p.unit.titleEn}${p.of > 1 ? ` (part ${p.partIndex + 1} of ${p.of})` : ''} | headings: ${headings(p.chunks).slice(0, 6).join(' / ')}`,
        objective: 'TODO-FA: what the learner can do afterwards, one Persian sentence',
        queries: [] as string[],
        chunk_ids: p.chunks.map((c) => c.id),
      })),
    };
  });
  writeFileSync(out, JSON.stringify(skeleton, null, 2));
  console.log(`skeleton written to ${out}: ${skeleton.length} chapters, ${skeleton.reduce((n, c) => n + c.lessons.length, 0)} lessons. Replace every TODO-FA with Persian text.`);
  process.exit(0);
}

const result: Record<string, unknown>[] = [];

for (const [index, chapter] of chapters.entries()) {
  const have = done.get(chapter.key);
  if (have !== undefined) {
    result.push(have);
    continue;
  }
  const plan = chapter.units.flatMap((unit) => parts(unit.chunks).map((chunks, partIndex, all) => ({ unit, chunks, partIndex, of: all.length })));
  const prompt = `You name the parts of ONE chapter of a Persian course that mirrors an upstream course exactly.
Upstream chapter: "${chapter.titleEn}". Below are its lessons (in order) with the headings found in their text.
Return ONLY JSON (no fences): {"title":"Persian chapter title (technical terms in English once in parentheses)","summary":"one Persian sentence","lessons":[{"title":"Persian lesson title, parenthesised English term once","objective":"what the learner can do afterwards, one Persian sentence","queries":["2-3 English search phrases"]}]}
Exactly ${plan.length} lessons, in the same order as given. Never write Persian words in Latin letters.
Lessons: ${JSON.stringify(plan.map((p) => ({ upstream_lesson: p.unit.titleEn, part: p.of > 1 ? `${p.partIndex + 1} of ${p.of}` : undefined, headings: headings(p.chunks) })))}`;
  let named: Named | undefined;
  for (let attempt = 1; attempt <= 3 && named === undefined; attempt += 1) {
    const raw = (await ask(prompt, index)).replace(/<think>[\s\S]*?<\/think>/g, '');
    try {
      const parsed = JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1)) as Named;
      if (Array.isArray(parsed.lessons) && parsed.lessons.length === plan.length && typeof parsed.title === 'string') named = parsed;
    } catch {
      console.log(`  ${chapter.key}: unreadable answer, retrying`);
    }
  }
  if (named === undefined) throw new Error(`could not name chapter ${chapter.key}`);
  const n = index + 1;
  result.push({
    id: `${course}-c${n}`,
    upstream: chapter.key,
    title: named.title,
    summary: named.summary,
    lessons: plan.map((p, i) => ({
      id: `${course}-c${n}-l${i + 1}`,
      title: named!.lessons[i]!.title,
      objective: named!.lessons[i]!.objective,
      queries: named!.lessons[i]!.queries ?? [],
      chunk_ids: p.chunks.map((c) => c.id),
    })),
  });
  writeFileSync(out, JSON.stringify([...result, ...existing.filter((c) => !result.includes(c) && !chapters.slice(0, index + 1).some((ch) => ch.key === c['upstream']))], null, 2));
  console.log(`chapter ${n}/${chapters.length}: ${chapter.key} -> ${named.title} (${plan.length} lessons)`);
}
writeFileSync(out, JSON.stringify(result, null, 2));
console.log(`syllabus written: ${result.length} chapters, ${result.reduce((n, c) => n + (c['lessons'] as unknown[]).length, 0)} lessons`);
