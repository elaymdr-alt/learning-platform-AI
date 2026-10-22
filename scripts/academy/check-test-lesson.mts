/**
 * Judges one trial lesson written by an outside model (for example Cline) with the same rules the lesson writer
 * applies: sections, length, Persian ratio, quiz shape, key points, pitfalls, sources, quiz answer spread.
 * Run: npx tsx scripts/academy/check-test-lesson.mts [output.json] [input.json]
 */
import { readFileSync } from 'node:fs';

const outPath = process.argv[2] ?? 'data/academy/missing-semester/test-lesson-output.json';
const inPath = process.argv[3] ?? 'data/academy/missing-semester/test-lesson-input.json';

const raw = readFileSync(outPath, 'utf8').replace(/^﻿/, '');
const problems: string[] = [];
let lesson: Record<string, unknown>;
try {
  lesson = JSON.parse(raw) as Record<string, unknown>;
} catch (error) {
  console.log(`FAIL: not valid JSON (${String(error).slice(0, 100)})`);
  process.exit(1);
}
const input = JSON.parse(readFileSync(inPath, 'utf8')) as { passages: { n: number; text: string }[] };

const sections = (Array.isArray(lesson['sections']) ? lesson['sections'] : []) as { heading?: string; paragraphs?: string[]; code?: { code?: string } }[];
const prose = sections.flatMap((s) => s.paragraphs ?? []).join(' ');
const words = prose.split(/\s+/).filter(Boolean).length;
const persian = (prose.match(/[؀-ۿ]/g) ?? []).length;
const latin = (prose.match(/[A-Za-z]/g) ?? []).length;
const quiz = (Array.isArray(lesson['quiz']) ? lesson['quiz'] : []) as { prompt?: string; options?: string[]; answer_index?: number; why?: string }[];
const keyPoints = Array.isArray(lesson['key_points']) ? (lesson['key_points'] as unknown[]) : [];
const pitfalls = Array.isArray(lesson['pitfalls']) ? (lesson['pitfalls'] as unknown[]) : [];
const ids = Array.isArray(lesson['source_ids']) ? (lesson['source_ids'] as number[]) : [];

if (sections.length < 4 || sections.length > 5) problems.push(`${sections.length} sections (wanted 4-5)`);
if (words < 900) problems.push(`only ${words} words (wanted 900-1400)`);
if (words > 1500) problems.push(`${words} words (wanted at most ~1400)`);
if (persian < latin * 1.5) problems.push('not mostly Persian');
if (quiz.length !== 4) problems.push(`${quiz.length} quiz questions (wanted 4)`);
for (const [i, q] of quiz.entries()) {
  const options = q.options ?? [];
  if (options.length !== 4 || new Set(options).size !== 4) problems.push(`quiz ${i + 1}: needs 4 distinct options`);
  if (!Number.isInteger(q.answer_index) || (q.answer_index as number) < 0 || (q.answer_index as number) > 3) problems.push(`quiz ${i + 1}: bad answer_index`);
  if ((q.why ?? '') === '') problems.push(`quiz ${i + 1}: no explanation`);
  const lengths = options.map((o) => o.length);
  if (lengths.length > 0 && Math.max(...lengths) > 2.2 * Math.max(1, Math.min(...lengths))) problems.push(`quiz ${i + 1}: option lengths are very uneven (the longest is the giveaway)`);
}
const spread = new Set(quiz.map((q) => q.answer_index)).size;
if (quiz.length === 4 && spread < 3) problems.push(`correct answers sit in only ${spread} position(s)`);
if (keyPoints.length < 4 || keyPoints.length > 6) problems.push(`${keyPoints.length} key points (wanted 4-6)`);
if (pitfalls.length < 3 || pitfalls.length > 4) problems.push(`${pitfalls.length} pitfalls (wanted 3-4)`);
if (ids.length < 2 || ids.some((n) => !input.passages.some((p) => p.n === n))) problems.push('source_ids missing or pointing at passages that do not exist');
if (typeof lesson['pro_tip'] !== 'string' || (lesson['pro_tip'] as string).trim() === '') problems.push('no pro_tip');

// Commands copied from the passages: a code block should appear in the source text (first line is enough).
const sourceText = input.passages.map((p) => p.text).join('\n');
for (const s of sections) {
  const first = s.code?.code?.split('\n')[0]?.trim();
  if (first !== undefined && first !== '' && !sourceText.includes(first)) problems.push(`code line not in the passages: "${first.slice(0, 60)}"`);
}

console.log(`words ${words}, sections ${sections.length}, quiz ${quiz.length}, answer positions ${[...new Set(quiz.map((q) => q.answer_index))].join(',')}, persian/latin ${persian}/${latin}`);
console.log(problems.length === 0 ? 'OK: this lesson passes every check' : `PROBLEMS:\n- ${problems.join('\n- ')}`);
process.exitCode = problems.length === 0 ? 0 : 1;
