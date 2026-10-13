/**
 * Lists EVERY content defect at once (content.test.ts stops at the first one per check).
 * Same rules: each expected answer must score correct against itself, multiple-choice options
 * must be distinguishable after normalisation and contain the answer, and no distractor may score
 * correct. Usage: npx tsx scripts/check-content.mts [domain-slug ...]
 */
import { deterministicScoringEngine } from '@lpa/assessment';
import { CONTENT_PACKS, materialisePack } from '@lpa/content';
import { normalise } from '@lpa/shared-kernel';

const only = process.argv.slice(2);
let problems = 0;
let checked = 0;

for (const pack of CONTENT_PACKS) {
  if (only.length > 0 && !only.includes(pack.domain_slug)) continue;
  const materialised = materialisePack(pack);
  const authored = new Map(pack.skills.flatMap((skill) => skill.questions).map((q) => [q.version_id, q]));
  for (const { question, version } of materialised.questions) {
    checked += 1;
    const score = (response: string) =>
      deterministicScoringEngine.score({ question, version, response, answer_id: 'ans_check-content-0001' });
    const report = (message: string): void => {
      problems += 1;
      console.log(`${pack.domain_slug} ${version.version_id}: ${message}`);
    };
    const own = score(version.expected_answer);
    if (!own.ok || own.value.correctness !== 'correct') report(`own answer "${version.expected_answer}" scores ${own.ok ? own.value.score : 'error'}`);
    const options = authored.get(version.version_id as `qvr_${string}`)?.options;
    if (options === undefined) continue;
    if (options.length < 3 || !options.includes(version.expected_answer)) report('options must number 3+ and contain the answer');
    if (new Set(options.map(normalise)).size !== options.length) report('options are indistinguishable after normalisation');
    for (const option of options) {
      if (option === version.expected_answer) continue;
      const wrong = score(option);
      if (wrong.ok && wrong.value.correctness === 'correct') report(`distractor "${option}" is accepted as correct`);
    }
  }
}
console.log(`${checked} question(s) checked, ${problems} problem(s)`);
if (problems > 0) process.exitCode = 1;
