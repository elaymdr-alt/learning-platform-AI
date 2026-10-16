/**
 * Writes the "professional" and "mastery" layers for every skill of the focus domains, in Persian,
 * with a cheap model. Each layer is validated structurally (lengths, four distinct options, a valid
 * answer index); a skill whose reply fails twice is skipped, never half-written. Resumable.
 * Run: npx tsx scripts/generate-depth.mts [domain ...]   (default: the focus domains)
 */
import { existsSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

import { ENGLISH_PACKS, type DepthOverlay, type DepthQuestion, type SkillDepth } from '@lpa/content';
import { normalise } from '@lpa/shared-kernel';

import { askJson } from './llm-client.mjs';

const OUT = 'packages/content/src/depth';
const FOCUS = [
  'prompt-engineering', 'ai-agents', 'llm', 'rag-and-embedding', 'ai', 'machine-learning', 'deep-learning',
  'python', 'programming-and-algorithms', 'backend-and-api', 'frontend', 'web-development', 'databases',
  'software-architecture', 'system-design',
];

const SYSTEM = `You are a senior engineer and an exceptional teacher writing for an adult Persian-speaking learner who has finished the basic lesson and wants to reach a professional level.
Write everything in fluent, natural Persian. Keep code, commands, library and API names unchanged; after a technical term give the English once in parentheses, e.g. «زمینه (context)».
Be concrete, accurate and current. No fluff, no generic motivation. Prefer real techniques, real numbers, real failure modes. If something depends on the tool or version, say so.

Return ONLY this JSON:
{
 "pro": {
   "hook": "one irresistible Persian sentence inviting the learner to see how professionals really do this (max 25 words, ends with a question)",
   "title": "short title",
   "explanation": "250-450 words: what professionals do differently and WHY, the mental model behind it",
   "techniques": ["4-6 concrete professional techniques, each one or two sentences"],
   "example": "a concrete realistic example (code, prompt or scenario) showing the technique, before/after if useful",
   "pitfalls": ["3-4 mistakes even experienced people make, each with the fix"],
   "questions": [3 items of {"prompt": "scenario-based question testing understanding, not memory", "options": [4 options, one correct, wrong ones are believable misconceptions], "answer_index": 0-3, "why": "one or two sentences"}]
 },
 "master": {
   "hook": "one irresistible Persian sentence inviting the learner to build their own personal version (max 25 words, ends with a question)",
   "title": "short title",
   "goal": "what the learner will own at the end, 1-2 sentences",
   "steps": ["4-6 concrete steps to build it"],
   "template": "a complete reusable personal template (prompt template, code skeleton or checklist) the learner can copy and fill",
   "questions": [2 items, same shape as above, testing judgement while building]
 }
}`;

function validQuestions(value: unknown, count: number): DepthQuestion[] | undefined {
  if (!Array.isArray(value) || value.length < count) return undefined;
  const out: DepthQuestion[] = [];
  for (const raw of value.slice(0, count) as Record<string, unknown>[]) {
    const options = raw['options'];
    const index = Number(raw['answer_index']);
    if (typeof raw['prompt'] !== 'string' || typeof raw['why'] !== 'string') return undefined;
    if (!Array.isArray(options) || options.length !== 4 || !options.every((o) => typeof o === 'string' && o.trim() !== '')) return undefined;
    if (new Set((options as string[]).map(normalise)).size !== 4 || !Number.isInteger(index) || index < 0 || index > 3) return undefined;
    out.push({ prompt: raw['prompt'], options: options as string[], answer_index: index, why: raw['why'] });
  }
  return out;
}

const strs = (v: unknown, min: number): string[] | undefined =>
  Array.isArray(v) && v.length >= min && v.every((x) => typeof x === 'string' && x.trim() !== '') ? (v as string[]) : undefined;
const str = (v: unknown, minLength = 1): string | undefined => (typeof v === 'string' && v.trim().length >= minLength ? v.trim() : undefined);

function parse(reply: Record<string, unknown>): SkillDepth | undefined {
  const pro = reply['pro'] as Record<string, unknown> | undefined;
  const master = reply['master'] as Record<string, unknown> | undefined;
  if (pro === undefined || master === undefined) return undefined;
  const p = {
    hook: str(pro['hook']), title: str(pro['title']), explanation: str(pro['explanation'], 400), example: str(pro['example'], 40),
    techniques: strs(pro['techniques'], 3), pitfalls: strs(pro['pitfalls'], 2), questions: validQuestions(pro['questions'], 3),
  };
  const m = {
    hook: str(master['hook']), title: str(master['title']), goal: str(master['goal']), template: str(master['template'], 40),
    steps: strs(master['steps'], 3), questions: validQuestions(master['questions'], 2),
  };
  if (Object.values(p).some((v) => v === undefined) || Object.values(m).some((v) => v === undefined)) return undefined;
  return { pro: p as SkillDepth['pro'], master: m as SkillDepth['master'] };
}

const targets = process.argv.slice(2).length > 0 ? process.argv.slice(2) : FOCUS;
for (const slug of targets) {
  const pack = ENGLISH_PACKS.find((p) => p.domain_slug === slug);
  if (pack === undefined) continue;
  const file = join(OUT, `${slug}.ts`);
  // Resume: keep finished skills and only generate the missing ones.
  const skills: Record<string, SkillDepth> = {};
  if (existsSync(file)) {
    const previous = (await import(pathToFileURL(resolve(file)).href)) as { overlay: DepthOverlay };
    Object.assign(skills, previous.overlay.skills);
    if (pack.skills.every((s) => skills[s.skill_id] !== undefined)) {
      console.log(`skip ${slug} (done)`);
      continue;
    }
  }
  // All skills of a domain in parallel: each reply is long, so this turns ~20 minutes into ~3.
  await Promise.all(
    pack.skills.filter((s) => skills[s.skill_id] === undefined).map(async (skill) => {
      const payload = { domain: slug, lesson: skill.label, basic_explanation: skill.explanation, key_points: skill.key_points, example: skill.worked_example };
      for (let attempt = 1; attempt <= 2; attempt += 1) {
        try {
          const depth = parse(await askJson(SYSTEM, payload));
          if (depth !== undefined) {
            skills[skill.skill_id] = depth;
            break;
          }
        } catch (error) {
          if (attempt === 2) console.log(`
  ${skill.skill_id}: skipped (${String(error)})`);
        }
      }
      process.stdout.write(skills[skill.skill_id] === undefined ? 'x' : '.');
    }),
  );
  // Keep curriculum order regardless of which reply finished first.
  const ordered = Object.fromEntries(pack.skills.filter((s) => skills[s.skill_id] !== undefined).map((s) => [s.skill_id, skills[s.skill_id] as SkillDepth]));
  const overlay: DepthOverlay = { domain_slug: slug, skills: ordered };
  writeFileSync(
    file,
    `import type { DepthOverlay } from './types.js';\n\n/** Generated by scripts/generate-depth.mts. */\nexport const overlay: DepthOverlay = ${JSON.stringify(overlay, null, 2)};\n`,
    'utf8',
  );
  console.log(`\n${slug}: ${Object.keys(skills).length}/${pack.skills.length} skills deepened`);
}

const done = readdirSync(OUT).filter((f) => f.endsWith('.ts') && !['index.ts', 'types.ts', 'lookup.ts'].includes(f)).sort();
const ident = (f: string): string => `depth_${f.replace(/\.ts$/, '').replace(/-/g, '_')}`;
writeFileSync(
  join(OUT, 'index.ts'),
  `import type { DepthOverlay } from './types.js';\n${done.map((f) => `import { overlay as ${ident(f)} } from './${f.replace(/\.ts$/, '.js')}';`).join('\n')}\n\n/** Generated by scripts/generate-depth.mts — do not edit by hand. */\nexport const DEPTH_OVERLAYS: readonly DepthOverlay[] = [${done.map(ident).join(', ')}];\n`,
  'utf8',
);
console.log(`index: ${done.length} deepened domain(s)`);
