/**
 * Writes the lessons of a course whose syllabus.json already exists (chapters pinned to upstream folders),
 * ONE request per lesson, using beatapi.io's FREE models only (the `-free` ids; the same names without the
 * suffix are paid and are refused here). The free tier allows 1 successful request per minute per model,
 * so there is one worker per model, each waiting 62 s between its requests.
 *
 * Grounding: a lesson is written only from the passages of its own upstream folder (plan.folder), retrieved
 * with the local embedding index. Every lesson is validated before it is saved (sections, length, quiz shape,
 * sources); a rejected answer is retried. Resumable: existing lesson files are skipped.
 * Run: npx tsx scripts/academy/write-lessons-beat.mts <course>
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { loadLocalEnvFile } from '@lpa/platform';

import { retrieve } from '../../apps/api/src/academy/retrieval.js';

import { courseNote, readChunks } from './upstream.mjs';

import { repairJson } from './json-repair.mjs';

loadLocalEnvFile();
const courseId = process.argv[2] ?? '';
// One or more keys (BEATAPI_API_KEY, BEATAPI_API_KEY_2, ...): the free limit is per key, so each key gets its own worker and clock.
const KEYS = [process.env['BEATAPI_API_KEY'], process.env['BEATAPI_API_KEY_2'], process.env['BEATAPI_API_KEY_3']].filter((k): k is string => k !== undefined && k !== '');
const BASE = (process.env['BEATAPI_BASE_URL'] ?? 'https://api.beatapi.io/v1').replace(/\/$/, '');
const MODELS = (process.env['BEATAPI_MODELS'] ?? 'deepseek-v4.1-flash-free,gemini-3.8-flash-free').split(',').map((m) => m.trim());
if (KEYS.length === 0) throw new Error('BEATAPI_API_KEY is not set in .env');
for (const m of MODELS) if (!m.endsWith('-free')) throw new Error(`refusing non-free model "${m}": only -free ids cost nothing`);
const GAP_MS = 61_000;

const dir = join('data/academy', courseId);
const syllabus = JSON.parse(readFileSync(join(dir, 'syllabus.json'), 'utf8')) as { id: string; title: string; lessons: { id: string; title: string; objective: string; queries: string[]; folder?: string; chunk_ids?: string[] }[] }[];
mkdirSync(join(dir, 'lessons'), { recursive: true });

const COURSE_NOTE = courseNote(courseId) || 'The passages come from a course that uses Azure OpenAI, OpenAI, GitHub Models or Hugging Face with Python, TypeScript and Jupyter: say which service a snippet uses and never assume the learner has a paid key.';
const SYSTEM = `You are a senior engineer and an outstanding teacher writing ONE lesson of a professional course in fluent, natural Persian (Persian script) for an adult learner who wants to become a senior software engineer.
Use ONLY the numbered source passages you are given; never invent facts, APIs, model names, prices or numbers that are not in them. Keep code, commands and API names exactly as in the passages. Write a technical term in English once in parentheses after its Persian term. NEVER write Persian words in Latin letters (no Finglish).
Teach deeply: start from why it matters, build the mental model, then the details, then a real example, then advanced notes. ${COURSE_NOTE}
Return ONLY one JSON object, no markdown fences:
{"sections":[{"heading":"...","paragraphs":["..."],"bullets":["optional"],"code":{"language":"python","code":"optional, copied from the passages"}}],
 "key_points":["4-6 items"],
 "pitfalls":["3-4 common mistakes, each with the fix"],
 "pro_tip":"one advanced insight",
 "source_ids":[numbers of the passages you used, at least 2],
 "quiz":[exactly 4 items {"prompt":"scenario question testing understanding","options":["4 distinct options of SIMILAR length","...","...","..."],"answer_index":0,"why":"short explanation"}]}
Rules: 4 or 5 sections; 900-1400 words of Persian prose in the paragraphs; quiz options must be equally long and equally specific, every wrong option a plausible misconception that is FALSE according to the passages, no "all of the above"; put the correct option at different positions across the 4 questions.`;

interface Passage { id: string; title: string; text: string; url: string }

function words(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

function extractJson(raw: string): Record<string, unknown> {
  const text = raw.replace(/<think>[\s\S]*?<\/think>/g, '');
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end <= start) throw new Error('no JSON in reply');
  const body = text.slice(start, end + 1);
  try {
    return JSON.parse(body) as Record<string, unknown>;
  } catch {
    return JSON.parse(repairJson(body)) as Record<string, unknown>;
  }
}

const str = (v: unknown): string => (typeof v === 'string' ? v : v === undefined || v === null ? '' : JSON.stringify(v));
const list = (v: unknown): string[] => (Array.isArray(v) ? v.map(str).filter((s) => s.trim() !== '') : []);

/** Turns the model's answer into the lesson file, or throws a reason the lesson is not acceptable. */
function toLesson(plan: { id: string; title: string; objective: string }, reply: Record<string, unknown>, passages: Passage[]): unknown {
  const sections = (Array.isArray(reply['sections']) ? (reply['sections'] as Record<string, unknown>[]) : []).map((s) => {
    const code = s['code'] as { language?: unknown; code?: unknown } | undefined;
    const hasCode = code !== undefined && code !== null && typeof code.code === 'string' && code.code.trim() !== '';
    const bullets = list(s['bullets']);
    return {
      heading: str(s['heading']),
      paragraphs: list(s['paragraphs']),
      ...(bullets.length > 0 ? { bullets } : {}),
      ...(hasCode ? { code: { language: str(code!.language) || 'text', code: code!.code as string } } : {}),
    };
  }).filter((s) => s.heading.trim() !== '' && s.paragraphs.length > 0);
  const prose = sections.flatMap((s) => s.paragraphs).join(' ');
  const n = words(prose);
  if (sections.length < 3) throw new Error(`only ${sections.length} sections`);
  if (n < 550) throw new Error(`only ${n} words`);
  const persian = (prose.match(/[؀-ۿ]/g) ?? []).length;
  const latin = (prose.match(/[A-Za-z]/g) ?? []).length;
  if (persian < latin * 1.5) throw new Error('not mostly Persian');
  const quiz = (Array.isArray(reply['quiz']) ? (reply['quiz'] as Record<string, unknown>[]) : []).map((q) => ({ prompt: str(q['prompt']), options: list(q['options']), answer_index: Number(q['answer_index']), why: str(q['why']) }));
  if (quiz.length !== 4 || quiz.some((q) => q.prompt === '' || q.options.length !== 4 || new Set(q.options).size !== 4 || !Number.isInteger(q.answer_index) || q.answer_index < 0 || q.answer_index > 3 || q.why === '')) throw new Error('bad quiz');
  const keyPoints = list(reply['key_points']);
  const pitfalls = list(reply['pitfalls']);
  if (keyPoints.length < 4 || keyPoints.length > 6 || pitfalls.length < 3) throw new Error('key_points/pitfalls shape');
  const used = (Array.isArray(reply['source_ids']) ? (reply['source_ids'] as unknown[]) : []).map(Number).filter((i) => Number.isInteger(i) && i >= 1 && i <= passages.length);
  const urls = [...new Set(used.map((i) => (passages[i - 1] as Passage).url))];
  for (const p of passages) if (urls.length < 3 && !urls.includes(p.url)) urls.push(p.url);
  const sources = urls.slice(0, 5).map((url) => ({ url, title: passages.find((p) => p.url === url)?.title ?? url }));
  return { id: plan.id, title: plan.title, objective: plan.objective, minutes: Math.max(8, Math.round(n / 130)), sections, key_points: keyPoints, pitfalls, pro_tip: str(reply['pro_tip']), sources, quiz };
}

// The free limit is per KEY (one successful request a minute for all models), so every key has its own clock.
const lastCall: number[] = KEYS.map(() => 0);
async function ask(keyIndex: number, model: string, user: unknown): Promise<string> {
  for (let attempt = 1; ; attempt += 1) {
    const wait = (lastCall[keyIndex] as number) + GAP_MS - Date.now();
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    lastCall[keyIndex] = Date.now();
    const response = await fetch(`${BASE}/chat/completions`, {
      method: 'POST',
      signal: AbortSignal.timeout(300_000),
      headers: { 'content-type': 'application/json', authorization: `Bearer ${KEYS[keyIndex]}` },
      body: JSON.stringify({ model, stream: false, temperature: 0.3, max_tokens: 20000, messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: JSON.stringify(user) }] }),
    });
    const body = await response.text();
    if (response.status === 429 || response.status >= 500) {
      if (attempt >= 6) throw new Error(`status ${response.status}: ${body.slice(0, 120)}`);
      lastCall[keyIndex] = Date.now() + 3_000;
      continue;
    }
    if (!response.ok) throw new Error(`status ${response.status}: ${body.slice(0, 160)}`);
    const choice = (JSON.parse(body) as { choices: { message: { content?: string }; finish_reason?: string }[] }).choices[0];
    // A cut-off answer is not a JSON problem to repair: say so, so it is retried (with the other model).
    if (choice?.finish_reason === 'length') throw new Error('answer truncated at max_tokens');
    return choice?.message.content ?? '';
  }
}

const limit = Number(process.env['LPA_LIMIT'] ?? 0);
const pending = syllabus.flatMap((c) => c.lessons.map((l) => ({ chapter: c, lesson: l }))).filter((x) => !existsSync(join(dir, 'lessons', `${x.lesson.id}.json`)));
const todo = limit > 0 ? pending.slice(0, limit) : pending;
console.log(`${todo.length} lessons to write, ${KEYS.length} key(s) x one request a minute, models ${MODELS.join(' then ')}`);
let chunkCache: ReturnType<typeof readChunks> | undefined;
const allChunks = (): ReturnType<typeof readChunks> => (chunkCache ??= readChunks(courseId));
let cursor = 0;
let written = 0;
async function worker(keyIndex: number): Promise<void> {
  for (;;) {
    const item = todo[cursor++];
    if (item === undefined) return;
    const { chapter, lesson } = item;
    // A lesson bound to exact upstream chunks is written from those chunks only (so it mirrors the upstream course);
    // an older, folder-based lesson still retrieves from its folder.
    const exact = lesson.chunk_ids === undefined ? undefined : new Set(lesson.chunk_ids);
    const found =
      exact === undefined
        ? await retrieve(courseId, [lesson.title, ...lesson.queries], 10, (id) => id.includes(`:${lesson.folder}/`))
        : allChunks().filter((c) => exact.has(c.id));
    const passages = found.map((p, i) => ({ id: String(i + 1), title: p.title, text: p.text.slice(0, 1800), url: p.url }));
    let done = false;
    for (let attempt = 1; attempt <= 3 && !done; attempt += 1) {
      const model = MODELS[(attempt - 1) % MODELS.length] as string;
      try {
        const raw = await ask(keyIndex, model, {
          course: courseId,
          chapter: chapter.title,
          lesson: lesson.title,
          objective: lesson.objective,
          passages: passages.map((p) => ({ id: p.id, title: p.title, text: p.text })),
        });
        let result: unknown;
        try {
          result = toLesson(lesson, extractJson(raw), passages);
        } catch (error) {
          // Keep the raw answer of a rejected lesson: it is how the repair and the checks get debugged.
          writeFileSync(join(dir, `rejected-${lesson.id}-${attempt}.txt`), raw);
          throw error;
        }
        writeFileSync(join(dir, 'lessons', `${lesson.id}.json`), JSON.stringify(result, null, 2));
        written += 1;
        done = true;
        console.log(`ok ${lesson.id} (${model}, key ${keyIndex + 1}) ${written}/${todo.length}`);
      } catch (error) {
        console.log(`retry ${lesson.id} (${model}) attempt ${attempt}: ${String(error).slice(0, 110)}`);
      }
    }
    if (!done) console.log(`FAILED ${lesson.id}`);
  }
}
await Promise.all(KEYS.map((_, i) => worker(i)));
console.log(`done: ${written}/${todo.length} written`);
