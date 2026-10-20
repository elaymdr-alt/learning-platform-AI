/**
 * Repairs the question bank, lesson by lesson. A judge (a model that sees the lesson text but NOT the key)
 * rules each option true or false on its own. A question is flawed when: its options differ much in length
 * (the longest is usually the key: a giveaway), it uses an all/none of the above option, its prompt is too
 * short, or the judge finds a SECOND correct option (ambiguity) or rejects the key. Flawed questions are
 * rewritten (options only, with the problems listed) and accepted only if the judge then agrees that exactly
 * the key is correct and the lengths are balanced; up to 2 rounds. Whatever stays flawed keeps its original
 * text and stays visible to audit-quizzes.mts. Accepted lessons are written back to
 * data/academy/<course>/lessons/<id>.json. Resumable: every decision is cached in data/academy/quiz-fix.json.
 * Run: npx tsx scripts/academy/fix-quizzes.mts [course ...]
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { ACADEMY_COURSES, type AcademyLesson } from '@lpa/content';

import { askJson } from '../llm-client.mjs';

// A second pass (LPA_FIX_MODE=longest) keeps its own decisions so it never mixes with the first pass.
const CACHE = process.env['LPA_FIX_MODE'] === 'longest' ? 'data/academy/quiz-fix-longest.json' : 'data/academy/quiz-fix.json';
type Decision = { status: 'accepted' | 'rejected' | 'unchanged'; reason: string };
const cache: Record<string, Decision> = existsSync(CACHE) ? (JSON.parse(readFileSync(CACHE, 'utf8')) as Record<string, Decision>) : {};
const only = process.argv.slice(2);

const REWRITE = `You improve multiple-choice questions of a Persian programming course. You get the lesson text and some questions (prompt, options, correct index, explanation) together with the problems found in each.
Rewrite ONLY the options (and the prompt when it is shorter than 25 characters: extend it into a clear scenario question) so that:
- all 4 options have similar length (within about 25% of each other) and the same level of specificity and style;
- the correct option keeps exactly the same meaning and stays correct according to the lesson;
- every wrong option is a plausible mistake a real learner makes (a misconception from the lesson, a swapped concept, a nearly-right detail) but it must be FALSE according to the lesson: never a true statement, never partly correct, never silly or off-topic;
- no "all of the above" / "none of the above" / "هر سه" / "هیچ‌کدام" options;
- Persian text; English technical terms and code unchanged where needed.
You may move the correct option to another position; return the new index.
Return ONLY JSON: {"questions":[{"prompt":"...","options":["...","...","...","..."],"answer_index":0}]} with exactly the same number of questions in the same order.`;

const JUDGE = `You are a strict examiner with the lesson text in front of you. For each multiple-choice question judge EVERY option on its own: is the option a correct answer to the question according to the lesson text (true) or not (false)? Be strict: an option that is a true statement and answers the question counts as true even if another option is better.
Return ONLY JSON: {"verdicts":[[true or false, true or false, true or false, true or false], ...]} one list of 4 booleans per question, in order.`;

interface Q {
  prompt: string;
  options: string[];
  answer_index: number;
  why: string;
}

const ANY_ALL = /(همه‌ی موارد|هیچ‌کدام|هیچکدام|هر سه|all of the above|none of the above)/i;

function similarLengths(options: readonly string[], answer: number): boolean {
  const l = options.map((x) => x.length);
  const others = l.filter((_, i) => i !== answer);
  const mean = others.reduce((a, b) => a + b, 0) / others.length;
  return Math.max(...l) <= Math.min(...l) * 1.8 + 8 && Math.abs((l[answer] as number) - mean) <= Math.max(14, mean * 0.3);
}

function lessonText(lesson: AcademyLesson): string {
  return [lesson.title, ...lesson.sections.flatMap((s) => [s.heading, ...s.paragraphs, s.code?.code ?? '']), ...lesson.key_points, ...lesson.pitfalls].join('\n').slice(0, 6000);
}

async function judge(text: string, questions: readonly { prompt: string; options: readonly string[] }[]): Promise<boolean[][]> {
  const reply = await askJson(JUDGE, { lesson: text, questions });
  const verdicts = (reply['verdicts'] as boolean[][] | undefined) ?? [];
  return questions.map((_, i) => (verdicts[i] ?? []).map((v) => v === true));
}

/** Problems that make a question unfit as evidence: giveaway length, escape options, short prompt. */
function structural(q: Q): string[] {
  const out: string[] = [];
  if (!similarLengths(q.options, q.answer_index)) out.push('option lengths differ too much (the correct one stands out)');
  // Second-pass mode: the exploitable case is the key being the longest option, even by a little.
  if (process.env['LPA_FIX_MODE'] === 'longest') {
    const l = q.options.map((o) => o.length);
    const rest = l.filter((_, i) => i !== q.answer_index);
    if ((l[q.answer_index] as number) - Math.max(...rest) >= 4) out.push('the correct option is the longest: shorten it or lengthen the wrong ones so no option stands out by length');
  }
  if (q.options.some((o) => ANY_ALL.test(o))) out.push('uses an all/none of the above option');
  if (q.prompt.trim().length < 25) out.push('prompt too short');
  return out;
}

function ambiguity(q: Q, verdict: boolean[]): string[] {
  const out: string[] = [];
  if (verdict[q.answer_index] !== true) out.push('the judge did not accept the key as correct');
  verdict.forEach((v, i) => {
    if (i !== q.answer_index && v) out.push(`option ${i} is also a correct answer: replace it with a clearly wrong but plausible option`);
  });
  return out;
}

async function repair(file: string, lesson: AcademyLesson): Promise<void> {
  if (cache[lesson.id] !== undefined) return;
  const text = lessonText(lesson);
  const quiz: Q[] = lesson.quiz.map((q) => ({ prompt: q.prompt, options: [...q.options], answer_index: q.answer_index, why: q.why }));
  const first = await judge(text, quiz);
  const problems = quiz.map((q, i) => [...structural(q), ...ambiguity(q, first[i] as boolean[])]);
  const initial = problems.filter((p) => p.length > 0).length;
  if (initial === 0) {
    cache[lesson.id] = { status: 'unchanged', reason: 'clean: balanced and unambiguous' };
    return;
  }
  let fixed = 0;
  for (let round = 1; round <= 2; round += 1) {
    const pending = problems.map((p, i) => (p.length > 0 ? i : -1)).filter((i) => i >= 0);
    if (pending.length === 0) break;
    const rewritten = await askJson(REWRITE, {
      lesson: text,
      questions: pending.map((i) => ({ prompt: quiz[i]!.prompt, options: quiz[i]!.options, answer_index: quiz[i]!.answer_index, why: quiz[i]!.why, problems_to_fix: problems[i] })),
    });
    const next = (rewritten['questions'] as Q[] | undefined) ?? [];
    if (next.length !== pending.length) continue;
    const verdicts = await judge(text, next.map((q) => ({ prompt: q.prompt, options: q.options })));
    pending.forEach((qi, k) => {
      const q = next[k]!;
      const wellFormed =
        typeof q.prompt === 'string' && Array.isArray(q.options) && q.options.length === 4 && q.options.every((o) => typeof o === 'string') && new Set(q.options.map((o) => o.trim())).size === 4 &&
        Number.isInteger(q.answer_index) && q.answer_index >= 0 && q.answer_index <= 3;
      if (!wellFormed) return;
      const candidate: Q = { prompt: q.prompt, options: q.options, answer_index: q.answer_index, why: quiz[qi]!.why };
      const issues = [...structural(candidate), ...ambiguity(candidate, verdicts[k] as boolean[])];
      if (issues.length === 0) {
        // The model likes to put the key first: spread the positions (swap the key with the option that sits at the target).
        const seed = [...lesson.id].reduce((n, ch) => n + ch.charCodeAt(0), 0);
        const target = (seed + qi) % 4;
        const options = [...candidate.options];
        [options[candidate.answer_index], options[target]] = [options[target] as string, options[candidate.answer_index] as string];
        quiz[qi] = { ...candidate, options, answer_index: target };
        problems[qi] = [];
        fixed += 1;
      } else {
        problems[qi] = issues;
      }
    });
  }
  const changed = quiz.some((q, i) => q.prompt !== lesson.quiz[i]!.prompt || q.options.join('|') !== lesson.quiz[i]!.options.join('|'));
  if (changed) {
    const merged = quiz.map((q, i) => ({ ...lesson.quiz[i]!, prompt: q.prompt, options: q.options, answer_index: q.answer_index }));
    writeFileSync(file, JSON.stringify({ ...lesson, quiz: merged }, null, 2));
  }
  const left = problems.filter((p) => p.length > 0).length;
  cache[lesson.id] = { status: fixed > 0 ? 'accepted' : 'rejected', reason: `${initial} flawed questions, ${fixed} fixed, ${left} still flawed` };
}

const jobs: (() => Promise<void>)[] = [];
for (const course of ACADEMY_COURSES) {
  if (only.length > 0 && !only.includes(course.id)) continue;
  for (const chapter of course.chapters) {
    for (const lesson of chapter.lessons) {
      const file = join('data/academy', course.id, 'lessons', `${lesson.id}.json`);
      jobs.push(async () => {
        try {
          await repair(file, JSON.parse(readFileSync(file, 'utf8')) as AcademyLesson);
        } catch (error) {
          console.log(`\n${lesson.id}: ${String(error).slice(0, 90)}`);
        }
        writeFileSync(CACHE, JSON.stringify(cache, null, 1));
        process.stdout.write('.');
      });
    }
  }
}
let cursor = 0;
async function worker(): Promise<void> {
  for (;;) {
    const job = jobs[cursor++];
    if (job === undefined) return;
    await job();
  }
}
await Promise.all(Array.from({ length: Number(process.env['LPA_FIX_WORKERS'] ?? 3) }, () => worker()));
const tally = Object.values(cache).reduce<Record<string, number>>((n, d) => ({ ...n, [d.status]: (n[d.status] ?? 0) + 1 }), {});
console.log(`\ndone: ${JSON.stringify(tally)}`);
