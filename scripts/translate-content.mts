/**
 * Translates every course into Persian with a cheap/free OpenAI-compatible model
 * (OpenRouter Gemma, or the 9router combo) and writes `packages/content/src/fa/<domain>.ts`.
 *
 * Every translated question is checked with the real scorer: its answer must score correct
 * against itself and no distractor may. A question that fails keeps its English original,
 * so a bad translation can never make an answer unscorable. Resumable: finished domains
 * are skipped. Run: npx tsx scripts/translate-content.mts [domain ...]
 *
 * Env (from .env): LPA_TRANSLATE_BASE_URL / _API_KEY / _MODEL, falling back to
 * LPA_MODEL_BASE_URL / LPA_MODEL_API_KEY / LPA_MODEL_NAME.
 */
import { existsSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { deterministicScoringEngine } from '@lpa/assessment';
import { ENGLISH_PACKS, applyOverlay, materialisePack, type ContentPack, type FaOverlay, type FaSkill } from '@lpa/content';
import { loadLocalEnvFile } from '@lpa/platform';
import { normalise } from '@lpa/shared-kernel';

loadLocalEnvFile();
const env = process.env;
const BASE = (env['LPA_TRANSLATE_BASE_URL'] ?? env['LPA_MODEL_BASE_URL'] ?? '').replace(/\/$/, '');
const KEY = env['LPA_TRANSLATE_API_KEY'] ?? env['LPA_MODEL_API_KEY'] ?? '';
// Comma-separated: the first is tried first; OpenRouter falls back to the next on error or rate limit.
const MODELS = (env['LPA_TRANSLATE_MODEL'] ?? env['LPA_MODEL_NAME'] ?? '').split(',').map((m) => m.trim()).filter((m) => m !== '');
const MODEL = MODELS[0] ?? '';
const OUT = 'packages/content/src/fa';
if (BASE === '' || MODEL === '') throw new Error('set LPA_TRANSLATE_BASE_URL and LPA_TRANSLATE_MODEL (or the LPA_MODEL_* values) in .env');

const SYSTEM = `You translate English course material into natural, fluent Persian (Farsi) for an adult learner.
Rules: keep code, numbers, symbols, function and library names unchanged; after a technical term write the English in parentheses once, e.g. «تابع (function)».
Short answers ("answer") must be 1 to 3 Persian words (or the unchanged code/number). Multiple-choice "options" must contain the translated answer exactly and stay clearly different from each other.
Return ONLY JSON with exactly the same keys and array lengths as the input.`;

/** Reads a plain JSON completion or, if the router streamed anyway, joins the SSE deltas. */
function replyText(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed.startsWith('data:')) {
    const body = JSON.parse(trimmed) as { choices?: { message?: { content?: string } }[] };
    return body.choices?.[0]?.message?.content ?? '';
  }
  let out = '';
  for (const line of trimmed.split(/\r?\n/)) {
    const data = line.replace(/^data:\s*/, '').trim();
    if (data === '' || data === '[DONE]' || !data.startsWith('{')) continue;
    try {
      const chunk = JSON.parse(data) as { choices?: { delta?: { content?: string }; message?: { content?: string } }[] };
      out += chunk.choices?.[0]?.delta?.content ?? chunk.choices?.[0]?.message?.content ?? '';
    } catch {
      // ignore keep-alive or partial lines
    }
  }
  return out;
}

async function ask(payload: unknown, attempt = 1): Promise<Record<string, unknown>> {
  try {
    const response = await fetch(`${BASE}/chat/completions`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...(KEY === '' ? {} : { authorization: `Bearer ${KEY}` }) },
      body: JSON.stringify({
        model: MODEL,
        ...(MODELS.length > 1 ? { models: MODELS } : {}),
        temperature: 0.2,
        stream: false,
        // Without this some routers cap replies at 256 tokens and every translation is cut off.
        max_tokens: 6000,
        messages: [
          { role: 'system', content: SYSTEM },
          { role: 'user', content: JSON.stringify(payload) },
        ],
      }),
    });
    if (response.status === 429 || response.status >= 500) throw new Error(`status ${response.status}`);
    // Reasoning models may prepend their thinking; keep only what follows it.
    const text = replyText(await response.text()).replace(/<think>[\s\S]*?<\/think>/g, '');
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start === -1 || end <= start) throw new Error('no JSON in reply');
    return JSON.parse(text.slice(start, end + 1)) as Record<string, unknown>;
  } catch (error) {
    if (attempt >= 4) throw error;
    await new Promise((r) => setTimeout(r, 4000 * attempt));
    return ask(payload, attempt + 1);
  }
}

const strings = (v: unknown, n?: number): string[] | undefined =>
  Array.isArray(v) && v.every((x) => typeof x === 'string') && (n === undefined || v.length === n) ? (v as string[]) : undefined;
const str = (v: unknown): string | undefined => (typeof v === 'string' && v.trim() !== '' ? v.trim() : undefined);

async function translateSkill(skill: ContentPack['skills'][number]): Promise<FaSkill> {
  const reply = await ask({
    label: skill.label,
    explanation: skill.explanation,
    worked_example: skill.worked_example,
    misconception_hint: skill.misconception_hint,
    key_points: skill.key_points,
    questions: skill.questions.map((q) => ({ prompt: q.prompt, answer: q.expected_answer, options: q.options ?? [] })),
  });
  const questions: Record<string, { prompt: string; expected_answer: string; options?: string[] }> = {};
  const raw = Array.isArray(reply['questions']) ? (reply['questions'] as Record<string, unknown>[]) : [];
  skill.questions.forEach((q, i) => {
    const t = raw[i];
    const prompt = str(t?.['prompt']);
    const answer = str(t?.['answer']);
    const options = strings(t?.['options'], q.options?.length ?? 0);
    if (prompt === undefined || answer === undefined || options === undefined) return;
    questions[q.version_id] = { prompt, expected_answer: answer, ...(q.options === undefined ? {} : { options }) };
  });
  const keyPoints = strings(reply['key_points'], skill.key_points.length);
  return {
    ...(str(reply['label']) === undefined ? {} : { label: str(reply['label']) }),
    ...(str(reply['explanation']) === undefined ? {} : { explanation: str(reply['explanation']) }),
    ...(str(reply['worked_example']) === undefined ? {} : { worked_example: str(reply['worked_example']) }),
    ...(str(reply['misconception_hint']) === undefined ? {} : { misconception_hint: str(reply['misconception_hint']) }),
    ...(keyPoints === undefined ? {} : { key_points: keyPoints }),
    questions,
  };
}

/** Drops every translated question the deterministic scorer could not grade fairly. */
function keepScorable(pack: ContentPack, overlay: FaOverlay): { overlay: FaOverlay; dropped: number } {
  const translated = applyOverlay(pack, overlay);
  const materialised = materialisePack(translated);
  const authored = new Map(translated.skills.flatMap((s) => s.questions).map((q) => [q.version_id as string, q]));
  const bad = new Set<string>();
  for (const { question, version } of materialised.questions) {
    const score = (response: string) =>
      deterministicScoringEngine.score({ question, version, response, answer_id: 'ans_translate-check-0001' });
    const own = score(version.expected_answer);
    if (!own.ok || own.value.correctness !== 'correct') bad.add(version.version_id);
    const options = authored.get(version.version_id)?.options;
    if (options !== undefined) {
      if (new Set(options.map(normalise)).size !== options.length) bad.add(version.version_id);
      if (!options.map(normalise).includes(normalise(version.expected_answer))) bad.add(version.version_id);
      for (const option of options) {
        if (normalise(option) === normalise(version.expected_answer)) continue;
        const wrong = score(option);
        if (wrong.ok && wrong.value.correctness === 'correct') bad.add(version.version_id);
      }
    }
  }
  const skills: Record<string, FaSkill> = {};
  for (const [id, skill] of Object.entries(overlay.skills)) {
    const questions = Object.fromEntries(Object.entries(skill.questions ?? {}).filter(([v]) => !bad.has(v)));
    skills[id] = { ...skill, questions };
  }
  return { overlay: { ...overlay, skills }, dropped: bad.size };
}

const only = process.argv.slice(2);
for (const pack of ENGLISH_PACKS) {
  if (only.length > 0 && !only.includes(pack.domain_slug)) continue;
  const file = join(OUT, `${pack.domain_slug}.ts`);
  if (existsSync(file)) {
    console.log(`skip ${pack.domain_slug} (done)`);
    continue;
  }
  const skills: Record<string, FaSkill> = {};
  for (const skill of pack.skills) {
    try {
      skills[skill.skill_id] = await translateSkill(skill);
      process.stdout.write('.');
    } catch (error) {
      console.log(`\n  ${skill.skill_id}: kept English (${String(error)})`);
    }
  }
  const unitReply = await ask({ titles: pack.units.map((u) => u.title) }).catch(() => ({}) as Record<string, unknown>);
  const titles = strings((unitReply as Record<string, unknown>)['titles'], pack.units.length);
  const units = titles === undefined ? {} : Object.fromEntries(pack.units.map((u, i) => [u.unit_id, titles[i] as string]));

  const { overlay, dropped } = keepScorable(pack, { domain_slug: pack.domain_slug, units, skills });
  writeFileSync(
    file,
    `import type { FaOverlay } from './overlay.js';\n\n/** Machine-translated by scripts/translate-content.mts and scorer-checked. */\nexport const overlay: FaOverlay = ${JSON.stringify(overlay, null, 2)};\n`,
    'utf8',
  );
  console.log(`\n${pack.domain_slug}: written, ${dropped} question(s) kept in English`);
}

// Regenerate the index from every finished domain.
const done = readdirSync(OUT).filter((f) => f.endsWith('.ts') && f !== 'index.ts' && f !== 'overlay.ts').sort();
const ident = (f: string): string => `fa_${f.replace(/\.ts$/, '').replace(/-/g, '_')}`;
writeFileSync(
  join(OUT, 'index.ts'),
  `import type { FaOverlay } from './overlay.js';\n${done.map((f) => `import { overlay as ${ident(f)} } from './${f.replace(/\.ts$/, '.js')}';`).join('\n')}\n\n/** Generated by scripts/translate-content.mts — do not edit by hand. */\nexport const FA_OVERLAYS: readonly FaOverlay[] = [${done.map(ident).join(', ')}];\n`,
  'utf8',
);
console.log(`index: ${done.length} translated domain(s)`);
