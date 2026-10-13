/**
 * Drafts the missing course packs with the approved model provider (decision `prv_model-provider`,
 * ADR-0011 — the free `learning` combo behind the local 9router).
 *
 * This is an authoring tool run by a person, never part of the app or the tests. The free model
 * "thinks" at length, and a single request for a whole course spends its entire budget on
 * thinking and returns nothing — so the work is split into small requests: one outline per
 * domain, then one request per unit. Everything else (ids, prerequisites, difficulty, mastery
 * criteria, provenance) is filled in here, deterministically. A pack is written only if it
 * passes the same checks `content.test.ts` applies (materialises; every expected answer scores
 * correct; every multiple-choice distractor scores not-correct). Output is stamped
 * `origin: 'model'` — a draft until a person reviews it.
 *
 *   npx tsx scripts/generate-content.mts                  # every domain without a pack
 *   npx tsx scripts/generate-content.mts --only linux,git-and-github
 *   npx tsx scripts/generate-content.mts --force          # regenerate existing drafts too
 *   npx tsx scripts/generate-content.mts --concurrency 3
 *   GEN_DUMP=<dir> ...                                    # keep every raw model reply
 */
import { existsSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { OpenAiCompatibleGateway, parseFirstJsonValue } from '@lpa/agent-runtime';
import { deterministicScoringEngine } from '@lpa/assessment';
import { DOMAIN_CATALOG, type MasteryCriteria } from '@lpa/contracts';
import { AUTHORED_COURSES, materialisePack, mathematicsPack, pythonPack, type AuthoredQuestion, type ContentPack } from '@lpa/content';
import { loadConfig, loadLocalEnvFile } from '@lpa/platform';
import { normalise } from '@lpa/shared-kernel';

import { createModels } from '../apps/api/src/wiring.js';

const OUT_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'packages', 'content', 'src', 'generated');
const HAND_AUTHORED = new Set<string>([pythonPack.domain_slug, mathematicsPack.domain_slug, ...AUTHORED_COURSES.map((pack) => pack.domain_slug)]);
const UNITS = 5;
const MAX_ATTEMPTS = 3;

const MASTERY: MasteryCriteria = {
  required_aspects: ['knowledge', 'practical_skill'],
  mastery_threshold: 0.7,
  min_evidence_count: 4,
  min_confidence: 0.4,
  allow_assessment_gate: true,
};

interface DraftQuestion {
  prompt: string;
  expected_answer: string;
  rubric: string[];
  format: 'short_answer' | 'multiple_choice';
  options: string[];
  difficulty: number;
  level: 'memorization' | 'understanding' | 'application';
}
interface DraftSkill {
  label: string;
  explanation: string;
  worked_example: string;
  misconception_hint: string;
  key_points: string[];
  questions: DraftQuestion[];
}
interface Outline {
  slug: string;
  title: string;
  objective: string;
  exit_criteria: string;
  minutes: number;
}
type DraftUnit = Outline & { skill: DraftSkill };
interface Domain {
  slug: string;
  label: string;
}

const args = process.argv.slice(2);
const flag = (name: string): string | undefined => {
  const index = args.indexOf(`--${name}`);
  return index === -1 ? undefined : (args[index + 1] ?? 'true');
};

// ---------------------------------------------------------------- prompts

const SYSTEM =
  'You write accurate, beginner-friendly course content. Reply with ONE short JSON object and nothing else: no markdown fences, no commentary, and do not deliberate at length.';

function feedbackBlock(feedback: string[]): string {
  return feedback.length === 0 ? '' : `\n\nYour previous attempt had these problems, fix them:\n- ${feedback.join('\n- ')}`;
}

function outlinePrompt(label: string, feedback: string[]): string {
  return `Plan an introductory course for the domain "${label}" for an adult beginner: ${UNITS} units, ordered easiest to hardest, each building on the previous.

Return JSON: {"title": string, "units": [ ${UNITS} x {"slug": lowercase kebab-case word(s), unique, "title": string, "objective": string (one sentence starting with a verb), "exit_criteria": string (one sentence), "minutes": number 15-45} ]}${feedbackBlock(feedback)}`;
}

function unitPrompt(label: string, course: string, outline: Outline[], index: number, feedback: string[]): string {
  const unit = outline[index]!;
  return `Course: "${course}" (domain: ${label}). Units: ${outline.map((u, i) => `${i + 1}. ${u.title}`).join('; ')}.
Write the teaching content for unit ${index + 1}: "${unit.title}". Objective: ${unit.objective}

Return JSON: {"label": string (2-4 words), "explanation": string (60-110 words, plain, for someone new), "worked_example": string (one short, fully worked, correct example), "misconception_hint": string (one sentence shown after a wrong answer), "key_points": [3 or 4 short strings], "questions": [ exactly 3 x {"prompt": string, "expected_answer": string (1-4 words a learner can type, containing a word of 2+ letters), "rubric": [1 or 2 short strings], "format": "short_answer" or "multiple_choice", "options": [4 distinct strings, one exactly equal to expected_answer] (multiple_choice only), "difficulty": number 0.1-0.9, "level": "memorization" or "understanding" or "application"} ]}
Make 2 short_answer and 1 multiple_choice. Wrong options must be plausible but clearly wrong. Every fact must be correct.${feedbackBlock(feedback)}`;
}

// ---------------------------------------------------------------- reading the replies

function asString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}
const NEWLINE = String.fromCharCode(10);

/** Free text; models sometimes send a list of lines or a small object instead of one string. */
function asText(value: unknown): string {
  if (typeof value === 'string') return value.trim();
  if (Array.isArray(value)) return value.map(asText).filter((item) => item !== '').join(NEWLINE);
  if (typeof value === 'object' && value !== null) {
    return Object.values(value as Record<string, unknown>).map(asText).filter((item) => item !== '').join(NEWLINE);
  }
  return '';
}
function asStrings(value: unknown): string[] {
  return Array.isArray(value) ? value.map(asString).filter((item) => item !== '') : [];
}
function kebab(value: unknown): string {
  return asString(value).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

function readOutline(raw: unknown): { title: string; units: Outline[]; problems: string[] } {
  const problems: string[] = [];
  const object = typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>) : {};
  const rawUnits = Array.isArray(object['units']) ? object['units'] : [];
  if (rawUnits.length < UNITS) problems.push(`need ${UNITS} units, got ${rawUnits.length}`);
  const seen = new Set<string>();
  const units = rawUnits.slice(0, UNITS).map((candidate, index) => {
    const unit = (candidate ?? {}) as Record<string, unknown>;
    const slug = kebab(unit['slug']);
    if (slug.length < 3) problems.push(`unit ${index + 1}: slug is missing or too short`);
    if (seen.has(slug)) problems.push(`unit ${index + 1}: duplicate slug "${slug}"`);
    seen.add(slug);
    for (const field of ['title', 'objective', 'exit_criteria'] as const) {
      if (asString(unit[field]) === '') problems.push(`unit ${index + 1}: ${field} is empty`);
    }
    const minutes = typeof unit['minutes'] === 'number' ? Math.min(45, Math.max(15, Math.round(unit['minutes']))) : 25;
    return {
      slug,
      title: asString(unit['title']),
      objective: asString(unit['objective']),
      exit_criteria: asString(unit['exit_criteria']),
      minutes,
    };
  });
  return { title: asString(object['title']), units, problems };
}

/** The skill object itself, even if the model wrapped it (`{"unit": {...}}`, `{"skill": {...}}`). */
function unwrapSkill(raw: unknown): unknown {
  if (typeof raw !== 'object' || raw === null || 'explanation' in raw) return raw;
  for (const value of Object.values(raw as Record<string, unknown>)) {
    if (typeof value === 'object' && value !== null && !Array.isArray(value) && 'explanation' in value) return value;
  }
  return raw;
}

/** One unit's teaching content, read loosely; unusable questions are dropped by validation. */
function readSkill(raw: unknown): DraftSkill {
  const skill = typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>) : {};
  const questions: DraftQuestion[] = [];
  for (const rawQuestion of Array.isArray(skill['questions']) ? skill['questions'] : []) {
    const q = (rawQuestion ?? {}) as Record<string, unknown>;
    questions.push({
      prompt: asString(q['prompt']),
      expected_answer: asString(q['expected_answer']),
      rubric: asStrings(q['rubric']),
      format: q['format'] === 'multiple_choice' ? 'multiple_choice' : 'short_answer',
      options: asStrings(q['options']),
      difficulty: typeof q['difficulty'] === 'number' ? Math.min(0.9, Math.max(0.1, q['difficulty'])) : 0.4,
      level: ['memorization', 'understanding', 'application'].includes(String(q['level']))
        ? (q['level'] as DraftQuestion['level'])
        : 'understanding',
    });
  }
  return {
    label: asString(skill['label']),
    explanation: asText(skill['explanation']),
    worked_example: asText(skill['worked_example']),
    misconception_hint: asText(skill['misconception_hint']),
    key_points: asStrings(skill['key_points']),
    questions,
  };
}

// ---------------------------------------------------------------- building and checking a pack

const UNIT_SHAPE = [
  { difficulty: 'introductory', target: 0.8, activities: ['explain', 'guided_practice', 'assessment'], evidence: ['activity_completion', 'assessment_result'], aspects: ['knowledge', 'conceptual_understanding'] },
  { difficulty: 'introductory', target: 0.8, activities: ['worked_example', 'guided_practice', 'independent_practice'], evidence: ['activity_completion'], aspects: ['knowledge', 'conceptual_understanding'] },
  { difficulty: 'intermediate', target: 0.85, activities: ['explain', 'guided_practice', 'problem_solving'], evidence: ['activity_completion', 'problem_solving'], aspects: ['conceptual_understanding', 'practical_skill'] },
  { difficulty: 'intermediate', target: 0.85, activities: ['worked_example', 'independent_practice', 'problem_solving'], evidence: ['activity_completion', 'problem_solving'], aspects: ['practical_skill', 'application'] },
  { difficulty: 'advanced', target: 0.85, activities: ['problem_solving', 'worked_example', 'review'], evidence: ['problem_solving', 'practical_task'], aspects: ['practical_skill', 'application'] },
] as const;

function toPack(domain: Domain, title: string, drafts: DraftUnit[]): ContentPack {
  const slug = domain.slug;
  const shapeOf = (index: number) => UNIT_SHAPE[Math.min(index, UNIT_SHAPE.length - 1)]!;
  const units = drafts.map((unit, index) => ({
    unit_id: `unt_${slug}-${unit.slug}` as const,
    title: unit.title,
    objective: unit.objective,
    skill_ids: [`skl_${slug}-${unit.slug}` as const],
    prerequisite_unit_ids: index === 0 ? [] : [`unt_${slug}-${drafts[index - 1]!.slug}` as const],
    difficulty: shapeOf(index).difficulty,
    target_capability: shapeOf(index).target,
    estimated_minutes: unit.minutes,
    exit_criteria: unit.exit_criteria,
    mastery_criteria: MASTERY,
    expected_evidence: [...shapeOf(index).evidence],
    suggested_activity_types: [...shapeOf(index).activities],
  }));
  const skills = drafts.map((unit, index) => ({
    skill_id: `skl_${slug}-${unit.slug}` as const,
    label: unit.skill.label,
    capability_aspects: [...shapeOf(index).aspects],
    explanation: unit.skill.explanation,
    worked_example: unit.skill.worked_example,
    misconception_hint: unit.skill.misconception_hint,
    key_points: unit.skill.key_points,
    questions: unit.skill.questions.map((q, n): AuthoredQuestion => {
      const base = `${slug}-${unit.slug}-${n + 1}`;
      return {
        question_id: `qst_${base}`,
        version_id: `qvr_${base}-1`,
        prompt: q.prompt,
        expected_answer: q.expected_answer,
        rubric: q.rubric,
        difficulty: q.difficulty,
        format: q.format,
        capability_level: q.level,
        ...(q.format === 'multiple_choice' ? { options: q.options } : {}),
      };
    }),
  }));
  return {
    pack_id: `${slug}-foundations-draft`,
    domain_slug: domain.slug as ContentPack['domain_slug'],
    title: title === '' ? `${domain.label} foundations` : title,
    language: 'en',
    origin: 'model',
    source: {
      source_id: `src_${slug}-foundations-draft`,
      title: `${domain.label} foundations (machine-drafted course, awaiting review)`,
      uri: `internal://content/${slug}-foundations-draft`,
      version_label: '0.1.0-draft',
      license: 'internal',
    },
    units,
    skills,
  } as ContentPack;
}

/** The same checks `content.test.ts` applies, so a pack that is written is a pack that passes. */
function validate(pack: ContentPack): string[] {
  const problems: string[] = [];
  let materialised;
  try {
    materialised = materialisePack(pack);
  } catch (error) {
    return [`materialising failed: ${error instanceof Error ? error.message : String(error)}`];
  }
  for (const skill of pack.skills) {
    // Thresholds mirror `content.test.ts` (explanation > 40, example > 20, hint > 20, 3+ key points).
    if (skill.explanation.length < 80) problems.push(`${skill.skill_id}: "explanation" has ${skill.explanation.length} characters, need at least 80`);
    if (skill.worked_example.length < 25) problems.push(`${skill.skill_id}: "worked_example" has ${skill.worked_example.length} characters, need at least 25`);
    if (skill.misconception_hint.length < 25) problems.push(`${skill.skill_id}: "misconception_hint" has ${skill.misconception_hint.length} characters, need at least 25`);
    if (skill.key_points.length < 3) problems.push(`${skill.skill_id}: "key_points" has ${skill.key_points.length} items, need 3 or 4`);
    if (skill.questions.length < 2) problems.push(`${skill.skill_id}: fewer than 2 usable questions`);
  }
  const authoredByVersion = new Map(pack.skills.flatMap((skill) => skill.questions).map((q) => [q.version_id, q]));
  for (const { question, version } of materialised.questions) {
    const authored = authoredByVersion.get(version.version_id as `qvr_${string}`);
    const score = (response: string) =>
      deterministicScoringEngine.score({ question, version, response, answer_id: 'ans_generator-check-0001' });
    const own = score(version.expected_answer);
    if (!own.ok || own.value.correctness !== 'correct') {
      problems.push(`${version.version_id}: expected answer "${version.expected_answer}" does not score as correct`);
      continue;
    }
    if (authored?.format !== 'multiple_choice') continue;
    const options = authored.options ?? [];
    if (options.length < 3 || !options.includes(version.expected_answer)) {
      problems.push(`${version.version_id}: options must number 3+ and include the expected answer`);
    } else if (new Set(options.map(normalise)).size !== options.length) {
      problems.push(`${version.version_id}: options are indistinguishable`);
    } else {
      for (const option of options) {
        if (option === version.expected_answer) continue;
        const wrong = score(option);
        if (wrong.ok && wrong.value.correctness === 'correct') {
          problems.push(`${version.version_id}: distractor "${option}" is accepted as correct`);
        }
      }
    }
  }
  return problems;
}

/** Keeps only the questions that pass on their own, so one bad question does not sink a unit. */
function pruneInvalidQuestions(domain: Domain, unit: DraftUnit): void {
  unit.skill.questions = unit.skill.questions.filter((question) => {
    if (question.prompt === '' || question.expected_answer === '' || question.rubric.length === 0) return false;
    const probe = toPack(domain, '', [{ ...unit, skill: { ...unit.skill, questions: [question] } }]);
    return validate(probe).every((issue) => !issue.includes('qvr_'));
  });
}

// ---------------------------------------------------------------- the run

async function main(): Promise<void> {
  loadLocalEnvFile();
  const config = loadConfig(process.env);
  if (!config.ok) throw new Error(`configuration error: ${JSON.stringify(config.error)}`);
  // The ADR-0006 gate decides whether this run may use the model at all.
  const gate = await createModels(config.value);
  if (!gate.ok) throw new Error(`model provider not approved: ${gate.error.message}`);
  const { model_base_url: baseUrl, model_api_key: apiKey, model_name: model } = config.value;
  if (baseUrl === undefined || apiKey === undefined || model === undefined || config.value.model_provider === 'stub') {
    throw new Error('set LPA_MODEL_PROVIDER=openai-compatible with LPA_MODEL_BASE_URL, LPA_MODEL_API_KEY and LPA_MODEL_NAME');
  }
  const gateway = new OpenAiCompatibleGateway({ baseUrl, apiKey, model, timeoutMs: 600_000 });

  const only = flag('only')?.split(',');
  const force = flag('force') !== undefined;
  const concurrency = Number(flag('concurrency') ?? 2);
  const dump = process.env['GEN_DUMP'];
  const targets = DOMAIN_CATALOG.filter((domain) => !HAND_AUTHORED.has(domain.slug))
    .filter((domain) => only === undefined || only.includes(domain.slug))
    .filter((domain) => force || only !== undefined || !existsSync(join(OUT_DIR, `${domain.slug}.ts`)));
  console.log(`generating ${targets.length} domain(s) with "${model}", concurrency ${concurrency}`);

  /** One model call, retrying transient failures (rate limits, an empty "all thinking" reply). */
  const ask = async (tag: string, user: string, tokens: number): Promise<string | undefined> => {
    for (let retry = 0; retry <= 3; retry += 1) {
      const reply = await gateway.invoke({
        capability_class: 'balanced',
        system: SYSTEM,
        prompt: user,
        prompt_version: 'content-draft-2',
        response_format: 'json',
        max_output_tokens: tokens,
        temperature: 0.4,
      });
      if (reply.ok) {
        if (dump !== undefined) writeFileSync(join(dump, `${tag}.txt`), reply.value.text);
        return reply.value.text;
      }
      console.log(`[${tag}] ${reply.error.code}: ${reply.error.message.slice(0, 160)}`);
      if (!reply.error.retryable) return undefined;
      await new Promise((resolve) => setTimeout(resolve, 6000 * (retry + 1)));
    }
    return undefined;
  };

  const draftUnit = async (domain: Domain, course: string, outline: Outline[], index: number): Promise<DraftUnit | undefined> => {
    let feedback: string[] = [];
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
      const text = await ask(`${domain.slug}-u${index + 1}-${attempt}`, unitPrompt(domain.label, course, outline, index, feedback), 14_000);
      if (text === undefined) continue;
      const parsed = parseFirstJsonValue(text);
      if (parsed === undefined) {
        // Cut off mid-JSON (the model spent its budget thinking) or not JSON at all.
        feedback = ['your reply was not one complete JSON object; answer with a shorter, complete JSON object only'];
        console.log(`[${domain.slug}] unit ${index + 1} attempt ${attempt}: reply was not complete JSON (${text.length} chars)`);
        continue;
      }
      const unit: DraftUnit = { ...outline[index]!, skill: readSkill(unwrapSkill(parsed)) };
      pruneInvalidQuestions(domain, unit);
      const issues = validate(toPack(domain, '', [unit]));
      if (issues.length === 0) return unit;
      feedback = issues.slice(0, 6);
      console.log(`[${domain.slug}] unit ${index + 1} attempt ${attempt}: ${issues.length} problem(s): ${issues[0]?.slice(0, 200)}`);
    }
    return undefined;
  };

  const failed: string[] = [];
  let next = 0;
  const worker = async (): Promise<void> => {
    for (;;) {
      const domain = targets[next++];
      if (domain === undefined) return;

      let outline: ReturnType<typeof readOutline> | undefined;
      let feedback: string[] = [];
      for (let attempt = 1; attempt <= MAX_ATTEMPTS && outline === undefined; attempt += 1) {
        const text = await ask(`${domain.slug}-outline-${attempt}`, outlinePrompt(domain.label, feedback), 6000);
        if (text === undefined) continue;
        const parsed = readOutline(parseFirstJsonValue(text));
        if (parsed.problems.length === 0) outline = parsed;
        else {
          feedback = parsed.problems;
          console.log(`[${domain.slug}] outline attempt ${attempt}: ${parsed.problems.join('; ')}`);
        }
      }
      if (outline === undefined) {
        failed.push(domain.slug);
        continue;
      }

      const units: DraftUnit[] = [];
      for (let index = 0; index < outline.units.length; index += 1) {
        const unit = await draftUnit(domain, outline.title, outline.units, index);
        if (unit === undefined) break;
        units.push(unit);
      }
      if (units.length !== outline.units.length) {
        console.log(`[${domain.slug}] FAILED: only ${units.length}/${outline.units.length} units validated`);
        failed.push(domain.slug);
        continue;
      }
      const pack = toPack(domain, outline.title, units);
      const issues = validate(pack);
      if (issues.length > 0) {
        console.log(`[${domain.slug}] FAILED final check: ${issues.slice(0, 3).join(' | ')}`);
        failed.push(domain.slug);
        continue;
      }
      writeFileSync(
        join(OUT_DIR, `${domain.slug}.ts`),
        `import type { ContentPack } from '../types.js';\n\n/** Machine-drafted by scripts/generate-content.mts (model "${model}"). Awaiting human review. */\nexport const pack: ContentPack = ${JSON.stringify(pack, null, 2)};\n`,
      );
      console.log(`[${domain.slug}] written (${pack.units.length} units, ${pack.skills.reduce((n, skill) => n + skill.questions.length, 0)} questions)`);
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, concurrency) }, worker));

  // Rebuild the index from whatever is on disk, so a partial run is still a consistent build.
  const files = readdirSync(OUT_DIR)
    .filter((name) => name.endsWith('.ts') && name !== 'index.ts')
    .map((name) => name.replace(/\.ts$/, ''))
    .sort();
  const ident = (slug: string): string => `pack_${slug.replace(/-/g, '_')}`;
  writeFileSync(
    join(OUT_DIR, 'index.ts'),
    `import type { ContentPack } from '../types.js';\n${files.map((slug) => `import { pack as ${ident(slug)} } from './${slug}.js';`).join('\n')}\n\n/**\n * Machine-drafted content packs. Rewritten by \`scripts/generate-content.mts\`; do not edit by hand.\n * Every pack here has \`origin: 'model'\` and stays a draft until a person has reviewed it.\n */\nexport const GENERATED_PACKS: readonly ContentPack[] = [${files.map(ident).join(', ')}];\n`,
  );
  console.log(`done: ${files.length} draft pack(s) on disk${failed.length === 0 ? '' : `, FAILED: ${failed.join(', ')}`}`);
  if (failed.length > 0) process.exitCode = 1;
}

await main();
