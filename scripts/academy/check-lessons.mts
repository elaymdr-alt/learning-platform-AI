/**
 * Strict quality gate for hand-written / externally written course files in data/academy/<course>/.
 * Exit code 1 lists every problem. Run: npx tsx scripts/academy/check-lessons.mts <course>
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { hasRule } from './upstream.mjs';

const course = process.argv[2] ?? '';
const dir = join('data/academy', course);
const problems: string[] = [];
const bad = (m: string): void => void problems.push(m);
const read = <T,>(file: string): T | undefined => {
  try {
    return JSON.parse(readFileSync(file, 'utf8')) as T;
  } catch (error) {
    bad(`${file}: invalid JSON (${String(error).slice(0, 80)})`);
    return undefined;
  }
};

interface Lesson { id?: string; title?: string; objective?: string; sections?: { heading?: string; paragraphs?: string[]; code?: { language?: string; code?: string } }[]; key_points?: string[]; pitfalls?: string[]; pro_tip?: string; sources?: { title?: string; url?: string }[]; quiz?: { prompt?: string; options?: string[]; answer_index?: number; why?: string }[] }
interface Chapter { id: string; title: string; summary: string; lessons: { id: string; title: string; objective: string; queries: string[]; chunk_ids?: string[] }[] }

if (!existsSync(join(dir, 'chunks.jsonl'))) throw new Error(`no dataset for "${course}"`);
const chunkList = readFileSync(join(dir, 'chunks.jsonl'), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l) as { id: string; url: string });
const urls = new Set(chunkList.map((c) => c.url));
const urlOf = new Map(chunkList.map((c) => [c.id, c.url] as const));
const syllabus = existsSync(join(dir, 'syllabus.json')) ? read<Chapter[]>(join(dir, 'syllabus.json')) : undefined;
if (syllabus === undefined) bad('syllabus.json missing or invalid');
const chapters = syllabus ?? [];
// A course that mirrors an upstream course lesson by lesson has a fixed chapter count.
const FIXED_CHAPTERS: Record<string, number> = { 'genai-apps': 22 };
/** A course that mirrors an upstream course (scripts/academy/upstream.mts) follows the upstream chapter count. */
const MIRROR = hasRule(course);
const fixed = FIXED_CHAPTERS[course];
if (fixed !== undefined) {
  if (chapters.length !== fixed) bad(`syllabus has ${chapters.length} chapters (this course must have exactly ${fixed}, one per upstream lesson)`);
} else if (!MIRROR && (chapters.length < 6 || chapters.length > 12)) bad(`syllabus has ${chapters.length} chapters (want 8-10, accepted 6-12)`);
const titles = new Set<string>();
const planned = new Set<string>();
let allAnswers = '';
chapters.forEach((c, ci) => {
  if (c.id !== `${course}-c${ci + 1}`) bad(`chapter id "${c.id}" should be ${course}-c${ci + 1}`);
  // A mirrored course follows the upstream layout exactly, and one upstream module can hold up to nine units (the
  // computer-vision and NLP modules of AI for Beginners). The lesson count per chapter is therefore relaxed for mirror
  // courses only; the content thresholds below (words, quiz, Persian ratio, real source urls) are unchanged.
  const maxLessons = MIRROR ? 9 : 6;
  if (c.lessons.length < (MIRROR ? 1 : 2) || c.lessons.length > maxLessons) bad(`chapter ${c.id} has ${c.lessons.length} lessons (max ${maxLessons})`);
  c.lessons.forEach((l, li) => {
    if (l.id !== `${course}-c${ci + 1}-l${li + 1}`) bad(`lesson id "${l.id}" should be ${course}-c${ci + 1}-l${li + 1}`);
    planned.add(l.id);
    if (titles.has(l.title.trim())) bad(`duplicate lesson title "${l.title}"`);
    titles.add(l.title.trim());
    const file = join(dir, 'lessons', `${l.id}.json`);
    if (!existsSync(file)) return bad(`${l.id}: lesson file missing`);
    const x = read<Lesson>(file);
    if (x === undefined) return;
    const where = l.id;
    if (x.id !== l.id) bad(`${where}: id inside file is "${x.id}"`);
    if (typeof x.title !== 'string' || x.title.trim() === '') bad(`${where}: no title`);
    const sections = x.sections ?? [];
    const text = sections.flatMap((s) => s.paragraphs ?? []).join(' ');
    const words = text.split(/\s+/).filter(Boolean).length;
    if (sections.length < 3) bad(`${where}: only ${sections.length} sections (need >=3)`);
    if (sections.some((s) => typeof s.heading !== 'string' || !Array.isArray(s.paragraphs) || s.paragraphs.length === 0)) bad(`${where}: a section lacks heading/paragraphs`);
    if (words < 600) bad(`${where}: only ${words} words (need >=600, target 900-1500)`);
    const persian = (text.match(/[؀-ۿ]/g) ?? []).length;
    const latin = (text.match(/[A-Za-z]/g) ?? []).length;
    if (persian < latin * 1.5) bad(`${where}: not mostly Persian (persian letters ${persian}, latin ${latin})`);
    for (const s of sections) if (s.code !== undefined && ((s.code.code ?? '').trim() === '' || (s.code.language ?? '') === '')) bad(`${where}: code block without code or language`);
    if ((x.key_points ?? []).length < 4 || (x.key_points ?? []).length > 6) bad(`${where}: key_points must be 4-6`);
    if ((x.pitfalls ?? []).length < 3) bad(`${where}: pitfalls must be >=3`);
    if (typeof x.pro_tip !== 'string' || x.pro_tip.trim().length < 20) bad(`${where}: pro_tip missing`);
    const src = x.sources ?? [];
    // A lesson is written from the passages it is bound to. When all of them come from one upstream file (a mirrored
    // lecture or lesson), one citation is the honest maximum; otherwise at least two distinct files must be cited.
    const boundUrls = new Set((l.chunk_ids ?? []).map((id) => urlOf.get(id)).filter((url): url is string => url !== undefined));
    const minSources = Math.min(2, Math.max(1, boundUrls.size));
    if (src.length < minSources || src.length > 5) bad(`${where}: sources must be ${minSources}-5 (got ${src.length})`);
    if (new Set(src.map((s) => s.url)).size !== src.length) bad(`${where}: duplicate source urls`);
    for (const s of src) if (s.url === undefined || !urls.has(s.url)) bad(`${where}: source url not in dataset: ${s.url}`);
    const quiz = x.quiz ?? [];
    if (quiz.length !== 4) bad(`${where}: quiz must have exactly 4 questions (got ${quiz.length})`);
    for (const q of quiz) {
      const o = q.options ?? [];
      if (typeof q.prompt !== 'string' || o.length !== 4 || new Set(o).size !== 4 || !Number.isInteger(q.answer_index) || (q.answer_index as number) < 0 || (q.answer_index as number) > 3 || (q.why ?? '').trim() === '') bad(`${where}: malformed quiz item "${String(q.prompt).slice(0, 40)}"`);
    }
    const answers = quiz.map((q) => String(q.answer_index)).join('');
    allAnswers += answers;
    if (new Set(answers).size < 2) bad(`${where}: all quiz answers are in the same position (${answers})`);
  });
});
if (existsSync(join(dir, 'lessons'))) for (const f of readdirSync(join(dir, 'lessons'))) if (!planned.has(f.replace(/\.json$/, ''))) bad(`lessons/${f}: not in the syllabus`);
const counts = [0, 1, 2, 3].map((i) => allAnswers.split(String(i)).length - 1);
if (allAnswers.length > 0 && Math.max(...counts) > allAnswers.length * 0.45) bad(`correct answers are skewed across the course: ${counts.join('/')}`);

if (problems.length > 0) {
  for (const p of problems.slice(0, 60)) console.log(`✗ ${p}`);
  console.log(`check-lessons ${course}: ${problems.length} problem(s)`);
  process.exit(1);
}
console.log(`check-lessons ${course}: OK — ${planned.size} lessons, ${chapters.length} chapters`);
