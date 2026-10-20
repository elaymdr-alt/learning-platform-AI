/**
 * Structural audit of the academy question bank (4 questions per lesson). Finds the flaws that make
 * a multiple-choice item measure test-taking instead of knowledge:
 *  - the correct option is the longest (a well-known giveaway), or much longer than the others;
 *  - the correct option shares many words with the prompt while the distractors share none;
 *  - "all/none of the above" options, or options that contain each other;
 *  - near-duplicate questions inside one chapter (the same evidence counted twice);
 *  - missing or too-short explanations (the `why` is the feedback the learner learns from).
 * Prints rates and the worst offenders; exits 1 when a threshold is exceeded.
 * Run: npx tsx scripts/academy/audit-quizzes.mts [--list]
 */
import { ACADEMY_COURSES } from '@lpa/content';

interface Flag { id: string; skill: string; kind: string; detail: string }
const flags: Flag[] = [];
let items = 0;
let longestIsCorrect = 0;
let correctMuchLonger = 0;
const positions = [0, 0, 0, 0];

const words = (s: string): Set<string> => new Set((s.toLowerCase().match(/[\p{L}\p{N}_]{3,}/gu) ?? []));
const overlap = (a: Set<string>, b: Set<string>): number => [...a].filter((w) => b.has(w)).length;
const ANY_ALL = /(همه‌ی موارد|هیچ‌کدام|هیچکدام|هر سه|all of the above|none of the above)/i;

for (const course of ACADEMY_COURSES) {
  for (const chapter of course.chapters) {
    const seen: { id: string; w: Set<string> }[] = [];
    for (const lesson of chapter.lessons) {
      lesson.quiz.forEach((q, qi) => {
        const id = `${lesson.id}#${qi + 1}`;
        items += 1;
        positions[q.answer_index] = (positions[q.answer_index] ?? 0) + 1;
        const lens = q.options.map((o) => o.length);
        const correct = lens[q.answer_index] as number;
        const others = lens.filter((_, i) => i !== q.answer_index);
        const meanOthers = others.reduce((a, b) => a + b, 0) / others.length;
        if (correct > Math.max(...others)) longestIsCorrect += 1;
        if (correct > meanOthers * 1.6 && correct - meanOthers > 25) {
          correctMuchLonger += 1;
          flags.push({ id, skill: chapter.id, kind: 'correct-much-longer', detail: `${correct} vs avg ${meanOthers.toFixed(0)}` });
        }
        const pw = words(q.prompt);
        const ov = q.options.map((o) => overlap(pw, words(o)));
        const correctOv = ov[q.answer_index] as number;
        if (correctOv >= 3 && ov.filter((_, i) => i !== q.answer_index).every((x) => x === 0)) flags.push({ id, skill: chapter.id, kind: 'prompt-echo', detail: `correct option repeats ${correctOv} prompt words, distractors none` });
        if (q.options.some((o) => ANY_ALL.test(o))) flags.push({ id, skill: chapter.id, kind: 'all-none-of-the-above', detail: q.options.find((o) => ANY_ALL.test(o)) ?? '' });
        const norm = q.options.map((o) => o.trim().replace(/\s+/g, ' '));
        if (norm.some((a, i) => norm.some((b, j) => i !== j && a.length > 12 && b.includes(a)))) flags.push({ id, skill: chapter.id, kind: 'option-contains-option', detail: 'one option is inside another' });
        if (q.prompt.trim().length < 25) flags.push({ id, skill: chapter.id, kind: 'short-prompt', detail: q.prompt });
        if (q.why.trim().length < 25) flags.push({ id, skill: chapter.id, kind: 'weak-why', detail: q.why });
        const qw = words(q.prompt);
        for (const earlier of seen) {
          const inter = overlap(qw, earlier.w);
          if (inter / Math.min(qw.size, earlier.w.size) > 0.8 && qw.size > 6) flags.push({ id, skill: chapter.id, kind: 'near-duplicate', detail: `like ${earlier.id}` });
        }
        seen.push({ id, w: qw });
      });
    }
  }
}

const rate = (n: number): string => `${((n / items) * 100).toFixed(1)}%`;
const byKind = new Map<string, number>();
for (const f of flags) byKind.set(f.kind, (byKind.get(f.kind) ?? 0) + 1);
console.log(`items ${items}; correct position spread ${positions.map((p) => rate(p)).join(' / ')}`);
console.log(`correct option is the longest: ${rate(longestIsCorrect)} (chance with 4 options: 25%)`);
console.log(`correct option much longer than the rest: ${rate(correctMuchLonger)}`);
for (const [kind, n] of byKind) console.log(`flag ${kind}: ${n}`);
if (process.argv.includes('--list')) for (const f of flags) console.log(`${f.kind} | ${f.id} | ${f.detail.slice(0, 90)}`);

const problems: string[] = [];
if (longestIsCorrect / items > 0.4) problems.push(`the longest option is correct in ${rate(longestIsCorrect)} of items (limit 40%)`);
if (positions.some((p) => p / items < 0.18 || p / items > 0.32)) problems.push('correct answers are not spread across the four positions (18-32% each)');
for (const kind of ['all-none-of-the-above', 'option-contains-option', 'short-prompt', 'weak-why', 'near-duplicate'] as const) {
  if ((byKind.get(kind) ?? 0) > 0) problems.push(`${byKind.get(kind)} items flagged ${kind}`);
}
if (problems.length > 0) {
  for (const p of problems) console.log(`✗ ${p}`);
  process.exit(1);
}
console.log('audit-quizzes: structure OK');
