/**
 * Static review of the machine-drafted course packs (no model, no network, no cost).
 *
 * It cannot judge whether a fact is true — a person still has to review the drafts — but it
 * finds the mechanical defects a free model produces most often, and can remove the bad
 * questions so they never reach a learner:
 *
 *   npx tsx scripts/review-content.mts            # report only
 *   npx tsx scripts/review-content.mts --drop     # also delete flagged questions (keeps >= 2 per skill)
 *
 * Question defects: the prompt contains the answer; the answer is long or lists alternatives;
 * a distractor contains (or is contained in) the correct option; the question repeats another in
 * the pack. Unit defects (not fixable by dropping, regenerate the domain): thin or bloated
 * explanation, text drifting out of English, a skill left with fewer than 2 questions.
 * Pack defects: the correct multiple-choice option sits in the same position too often.
 */
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { GENERATED_PACKS } from '../packages/content/src/generated/index.js';
import type { AuthoredQuestion, ContentPack } from '../packages/content/src/types.js';

const OUT_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'packages', 'content', 'src', 'generated');
const drop = process.argv.includes('--drop');

const words = (text: string): string[] => text.toLowerCase().match(/[\p{L}\p{N}_/.-]+/gu) ?? [];
const norm = (text: string): string => words(text).join(' ');
const wordCount = (text: string): number => (text.match(/\S+/g) ?? []).length;

function nonLatinShare(text: string): number {
  const letters = text.match(/\p{L}/gu) ?? [];
  if (letters.length === 0) return 0;
  return letters.filter((char) => !/\p{Script=Latin}/u.test(char)).length / letters.length;
}

/**
 * Free models almost always put the correct option first or last. Moves it to a rotating position
 * (`index` is the question's running number in its pack), so the answer is not guessable from
 * where it sits. Option texts and the expected answer are unchanged.
 */
function spreadCorrectOption(q: AuthoredQuestion, index: number): AuthoredQuestion {
  const options = q.options ?? [];
  if (q.format !== 'multiple_choice' || !options.includes(q.expected_answer)) return q;
  const others = options.filter((option) => option !== q.expected_answer);
  const slot = index % options.length;
  return { ...q, options: [...others.slice(0, slot), q.expected_answer, ...others.slice(slot)] };
}

/** Why a question should not ship, or `undefined` if it looks fine. */
function questionDefect(q: AuthoredQuestion, seenPrompts: Set<string>): string | undefined {
  const answer = norm(q.expected_answer);
  const prompt = norm(q.prompt);
  const key = prompt;
  if (seenPrompts.has(key)) return 'repeats another question in the pack';
  seenPrompts.add(key);
  if (answer.length >= 4 && ` ${prompt} `.includes(` ${answer} `)) return 'the prompt contains the answer';
  if (wordCount(q.expected_answer) > 6) return 'the expected answer is long';
  if (/\bor\b|\//.test(q.expected_answer) && q.format === 'short_answer' && !/^[/~.\w-]+$/.test(q.expected_answer)) {
    return 'the expected answer lists alternatives';
  }
  if (nonLatinShare(`${q.prompt} ${q.expected_answer}`) > 0.05) return 'text drifts out of English';
  if (q.format === 'multiple_choice') {
    const options = (q.options ?? []).map(norm);
    for (const option of options) {
      if (option === answer || option === '') continue;
      if (answer.length >= 3 && (option.includes(answer) || answer.includes(option))) {
        return `distractor "${option}" overlaps the correct option`;
      }
    }
  }
  return undefined;
}

let totalQuestions = 0;
let droppedQuestions = 0;
const unitProblems: string[] = [];
const packProblems: string[] = [];
const perDomain: string[] = [];
const regenerate = new Set<string>();

for (const pack of GENERATED_PACKS as readonly ContentPack[]) {
  const seenPrompts = new Set<string>();
  const positions: number[] = [];
  let mcCounter = 0;
  let dropped = 0;

  for (const skill of pack.skills) {
    const keep: AuthoredQuestion[] = [];
    for (const q of skill.questions) {
      totalQuestions += 1;
      const defect = questionDefect(q, seenPrompts);
      if (defect === undefined) {
        keep.push(q);
        if (q.format === 'multiple_choice') positions.push((q.options ?? []).indexOf(q.expected_answer));
      } else {
        dropped += 1;
        console.log(`  - ${pack.domain_slug}/${skill.skill_id.replace(`skl_${pack.domain_slug}-`, '')}: ${defect}: "${q.prompt.slice(0, 70)}"`);
      }
    }
    if (drop) skill.questions = keep.map((q) => (q.format === 'multiple_choice' ? spreadCorrectOption(q, (mcCounter += 1)) : q));
    if (keep.length < 2) {
      unitProblems.push(`${pack.domain_slug}/${skill.skill_id}: only ${keep.length} good question(s) left`);
      regenerate.add(pack.domain_slug);
    }

    const explanationWords = wordCount(skill.explanation);
    if (explanationWords < 35 || explanationWords > 170) {
      unitProblems.push(`${pack.domain_slug}/${skill.skill_id}: explanation is ${explanationWords} words`);
      regenerate.add(pack.domain_slug);
    }
    if (nonLatinShare(`${skill.explanation} ${skill.worked_example}`) > 0.05) {
      unitProblems.push(`${pack.domain_slug}/${skill.skill_id}: text drifts out of English`);
      regenerate.add(pack.domain_slug);
    }
  }

  if (drop) {
    positions.length = 0;
    for (const skill of pack.skills) for (const q of skill.questions) if (q.format === 'multiple_choice') positions.push((q.options ?? []).indexOf(q.expected_answer));
  }
  const titles = pack.units.map((unit) => norm(unit.title));
  if (new Set(titles).size !== titles.length) packProblems.push(`${pack.domain_slug}: duplicate unit titles`);
  if (positions.length >= 4) {
    const counts = [0, 1, 2, 3].map((index) => positions.filter((position) => position === index).length);
    if (Math.max(...counts) / positions.length > 0.6) {
      packProblems.push(`${pack.domain_slug}: correct option is in the same position for ${Math.max(...counts)}/${positions.length} multiple-choice questions`);
    }
  }
  droppedQuestions += dropped;
  perDomain.push(`${pack.domain_slug}: ${pack.skills.reduce((n, skill) => n + skill.questions.length, 0)} questions kept, ${dropped} flagged`);

  if (drop) {
    writeFileSync(
      join(OUT_DIR, `${pack.domain_slug}.ts`),
      `import type { ContentPack } from '../types.js';\n\n/** Machine-drafted by scripts/generate-content.mts, then cleaned by scripts/review-content.mts. Awaiting human review. */\nexport const pack: ContentPack = ${JSON.stringify(pack, null, 2)};\n`,
    );
  }
}

console.log(`\n${GENERATED_PACKS.length} pack(s), ${totalQuestions} question(s): ${droppedQuestions} flagged${drop ? ' and dropped' : ' (run with --drop to remove them)'}`);
for (const line of perDomain) console.log(`  ${line}`);
for (const line of [...unitProblems, ...packProblems]) console.log(`PROBLEM ${line}`);
if (regenerate.size > 0) console.log(`\nregenerate: npx tsx scripts/generate-content.mts --force --only ${[...regenerate].join(',')}`);
