/**
 * Writes a whole academy course from its dataset:
 *  1. a professional syllabus drafted from the outline of every source document;
 *  2. each lesson written in Persian ONLY from passages retrieved for that lesson, with citations.
 * Lessons are cached in data/academy/<course>/lessons/ (resumable) and assembled into
 * packages/content/src/academy/courses/<course>.ts. Run: npx tsx scripts/academy/build-course.mts <course>
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { ACADEMY_CATALOG, type AcademyCourseContent, type AcademyLesson, type LessonQuiz, type LessonSection } from '@lpa/content';

import { outline, retrieve } from '../../apps/api/src/academy/retrieval.js';
import { askJson } from '../llm-client.mjs';

const courseId = process.argv[2] ?? '';
const course = ACADEMY_CATALOG.find((c) => c.id === courseId);
if (course === undefined) throw new Error(`unknown course "${courseId}"`);
const dir = join('data/academy', course.id);
mkdirSync(join(dir, 'lessons'), { recursive: true });

interface PlanLesson { id: string; title: string; objective: string; queries: string[] }
interface PlanChapter { id: string; title: string; summary: string; lessons: PlanLesson[] }

const SYLLABUS = `Never add transliteration (Finglish). Never repeat a lesson title. Use the standard Persian term for each concept (e.g. Context Engineering = «مهندسی زمینه (Context Engineering)»). You design professional course syllabi like the best paid academies. The learner is an adult Persian speaker aiming for a senior professional level.
From the outline of the source documents (the only material available), design a complete, logically ordered syllabus that covers the material from foundations to advanced practice.
8 to 12 chapters, 3 to 6 lessons per chapter. Titles and summaries in Persian (technical terms in English in parentheses once). For each lesson give 2-3 English search queries that will find its passages in the sources.
Return ONLY JSON: {"chapters":[{"title":"...","summary":"one sentence","lessons":[{"title":"...","objective":"what the learner can do after it","queries":["...","..."]}]}]}`;

const LESSON = `Never add transliteration (Finglish) of Persian words. You are a senior engineer and an outstanding teacher writing one lesson of a professional course in fluent Persian for an adult learner.
Use ONLY the numbered source passages provided; do not invent facts, APIs or numbers that are not in them. Keep code, commands and API names exactly as in the sources. Give the English of a technical term once in parentheses.
Teach deeply: start from why it matters, build the mental model, then details, then a real example. Prefer clear structure over length, but be complete (roughly 900-1500 words in total).
Return ONLY JSON:
{"sections":[{"heading":"...","paragraphs":["..."],"bullets":["optional"],"code":{"language":"python","code":"optional, from the sources"}}],
 "key_points":["4-6"], "pitfalls":["3-4 common mistakes with the fix"], "pro_tip":"one advanced insight",
 "source_ids":[numbers of the passages you used],
 "quiz":[4 items {"prompt":"scenario question testing understanding","options":[4 distinct options],"answer_index":0-3,"why":"short explanation"}]}`;

async function syllabus(): Promise<PlanChapter[]> {
  const file = join(dir, 'syllabus.json');
  if (existsSync(file)) return JSON.parse(readFileSync(file, 'utf8')) as PlanChapter[];
  // Short requests only: this network drops any connection that streams for about a minute.
  const lines = outline(course!.id).slice(0, 220);
  const top = await askJson(
    `${SYLLABUS}
For THIS step return only the chapters: {"chapters":[{"title":"...","summary":"one sentence"}]}`,
    { course: course!.title, outline: lines },
  );
  const heads = ((top['chapters'] as { title: string; summary: string }[] | undefined) ?? []).slice(0, 12);
  if (heads.length < 4) throw new Error('syllabus too small; rerun');
  const chapters: PlanChapter[] = [];
  for (const [ci, head] of heads.entries()) {
    const reply = await askJson(
      `${SYLLABUS}
For THIS step design only the lessons of one chapter: {"lessons":[{"title":"...","objective":"...","queries":["...","..."]}]}`,
      { course: course!.title, chapter: head, all_chapters: heads.map((h) => h.title), outline: lines },
    );
    let lessons = ((reply['lessons'] as { title: string; objective: string; queries: string[] }[] | undefined) ?? []).slice(0, 6);
    // Validate: real lessons, no duplicates across the course; one retry, then skip the chapter.
    const seen = new Set(chapters.flatMap((c) => c.lessons.map((l) => l.title.trim())));
    lessons = lessons.filter((l) => typeof l.title === 'string' && l.title.trim() !== '' && !seen.has(l.title.trim()));
    if (lessons.length < 2) {
      const retry = await askJson(
        `${SYLLABUS}
For THIS step design only 3-5 NEW lessons of one chapter, none repeating: ${[...seen].join(' | ')}. Return {"lessons":[{"title":"...","objective":"...","queries":["..."]}]}`,
        { course: course!.title, chapter: head, outline: lines.slice(0, 120) },
      );
      lessons = ((retry['lessons'] as typeof lessons | undefined) ?? []).filter((l) => typeof l.title === 'string' && !seen.has(l.title.trim())).slice(0, 6);
    }
    if (lessons.length < 2) continue;
    chapters.push({
      id: `${course!.id}-c${ci + 1}`,
      title: head.title,
      summary: head.summary,
      lessons: lessons.map((l, li) => ({ id: `${course!.id}-c${ci + 1}-l${li + 1}`, title: l.title, objective: l.objective, queries: l.queries ?? [l.title] })),
    });
    process.stdout.write('s');
  }
  writeFileSync(file, JSON.stringify(chapters, null, 2));
  return chapters;
}

function validQuiz(value: unknown): LessonQuiz[] {
  if (!Array.isArray(value)) return [];
  return (value as Record<string, unknown>[])
    .filter((q) => {
      const o = q['options'];
      const i = Number(q['answer_index']);
      return typeof q['prompt'] === 'string' && Array.isArray(o) && o.length === 4 && new Set(o).size === 4 && Number.isInteger(i) && i >= 0 && i < 4;
    })
    .map((q) => ({ prompt: q['prompt'] as string, options: q['options'] as string[], answer_index: Number(q['answer_index']), why: String(q['why'] ?? '') }));
}

/** Coerces model variations into the lesson schema: objects in string lists, empty code blocks. */
function text(v: unknown): string {
  if (typeof v === 'string') return v;
  if (v !== null && typeof v === 'object') return Object.values(v as Record<string, unknown>).map(text).filter(Boolean).join(' — ');
  return v === undefined || v === null ? '' : String(v);
}
const list = (v: unknown): string[] => (Array.isArray(v) ? v.map(text).filter((s) => s.trim() !== '') : []);
function normalise(lesson: AcademyLesson): AcademyLesson {
  return {
    ...lesson,
    sections: lesson.sections.map((s) => {
      const code = s.code as { language?: unknown; code?: unknown } | undefined;
      const hasCode = code !== undefined && typeof code.code === 'string' && code.code.trim() !== '';
      return {
        heading: text(s.heading),
        paragraphs: list(s.paragraphs),
        ...(list(s.bullets).length > 0 ? { bullets: list(s.bullets) } : {}),
        ...(hasCode ? { code: { language: text(code!.language) || 'text', code: code!.code as string } } : {}),
      };
    }),
    key_points: list(lesson.key_points),
    pitfalls: list(lesson.pitfalls),
    pro_tip: text(lesson.pro_tip),
    sources: lesson.sources.filter((src, i, all) => all.findIndex((o) => o.url === src.url) === i),
    quiz: lesson.quiz.map((q) => ({ prompt: text(q.prompt), options: list(q.options), answer_index: q.answer_index, why: text(q.why) })),
  };
}

async function lesson(chapter: PlanChapter, plan: PlanLesson): Promise<AcademyLesson | undefined> {
  const file = join(dir, 'lessons', `${plan.id}.json`);
  if (existsSync(file)) return JSON.parse(readFileSync(file, 'utf8')) as AcademyLesson;
  const passages = await retrieve(course!.id, [plan.title, ...plan.queries], 10);
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      const input = {
        course: course!.title,
        chapter: chapter.title,
        lesson: plan.title,
        objective: plan.objective,
        passages: passages.map((p, i) => ({ id: i + 1, title: p.title, text: p.text.slice(0, 1400) })),
      };
      const partA = await askJson(`${LESSON}
For THIS part write only the first half: why it matters and the core concepts/mental model, 2-3 sections, about 450 words. Return {"sections":[...],"source_ids":[...]}`, input);
      const partB = await askJson(`${LESSON}
For THIS part write only the second half: how it works in practice, a real example with code from the sources if any, and advanced details, 2-3 sections, about 450 words, plus key_points, pitfalls and pro_tip. The first half already covered: ${JSON.stringify(((partA['sections'] as LessonSection[] | undefined) ?? []).map((s) => s.heading))}. Return {"sections":[...],"key_points":[...],"pitfalls":[...],"pro_tip":"...","source_ids":[...]}`, input);
      const partC = await askJson(`${LESSON}
For THIS part write only the quiz: 4 scenario questions. Return {"quiz":[...]}`, { lesson: plan.title, objective: plan.objective, passages: input.passages.slice(0, 5) });
      const reply: Record<string, unknown> = {
        sections: [...((partA['sections'] as unknown[]) ?? []), ...((partB['sections'] as unknown[]) ?? [])],
        key_points: partB['key_points'],
        pitfalls: partB['pitfalls'],
        pro_tip: partB['pro_tip'],
        source_ids: [...((partA['source_ids'] as number[]) ?? []), ...((partB['source_ids'] as number[]) ?? [])],
        quiz: partC['quiz'],
      };
      const sections = (reply['sections'] as LessonSection[] | undefined)?.filter((s) => typeof s.heading === 'string' && Array.isArray(s.paragraphs)) ?? [];
      const quiz = validQuiz(reply['quiz']);
      const words = sections.flatMap((s) => s.paragraphs).join(' ').split(/\s+/).length;
      if (sections.length < 3 || words < 400 || quiz.length < 3) continue;
      const used = Array.isArray(reply['source_ids']) ? (reply['source_ids'] as number[]) : [];
      const sources = [...new Set(used.map((n) => passages[n - 1]).filter((p) => p !== undefined).map((p) => p!.url))]
        .map((url) => ({ url, title: passages.find((p) => p.url === url)?.title ?? url }));
      const result: AcademyLesson = {
        id: plan.id,
        title: plan.title,
        objective: plan.objective,
        minutes: Math.max(8, Math.round(words / 130)),
        sections,
        key_points: (reply['key_points'] as string[] | undefined) ?? [],
        pitfalls: (reply['pitfalls'] as string[] | undefined) ?? [],
        pro_tip: String(reply['pro_tip'] ?? ''),
        sources: sources.length > 0 ? sources : passages.slice(0, 3).map((p) => ({ title: p.title, url: p.url })),
        quiz,
      };
      writeFileSync(file, JSON.stringify(result, null, 2));
      return result;
    } catch (error) {
      if (attempt === 2) console.log(`\n  ${plan.id}: failed (${String(error)})`);
    }
  }
  return undefined;
}

const chapters = await syllabus();
console.log(`${course.id}: syllabus ${chapters.length} chapters, ${chapters.reduce((n, c) => n + c.lessons.length, 0)} lessons`);

// Lessons in parallel, a few at a time.
const jobs = chapters.flatMap((c) => c.lessons.map((l) => ({ c, l })));
const results = new Map<string, AcademyLesson>();
const PARALLEL = Number(process.env['LPA_LLM_CONCURRENCY'] ?? 8);
for (let i = 0; i < jobs.length; i += PARALLEL) {
  await Promise.all(
    jobs.slice(i, i + PARALLEL).map(async ({ c, l }) => {
      // One failing lesson (e.g. retrieval timed out) must not crash the whole course.
      const written = await lesson(c, l).catch((error: unknown) => {
        console.log(`
  ${l.id}: failed (${String(error)})`);
        return undefined;
      });
      if (written !== undefined) {
        try {
          results.set(l.id, normalise(written));
        } catch (error) {
          console.log(`
  ${l.id}: malformed (${String(error)})`);
        }
      }
      process.stdout.write(written === undefined ? 'x' : '.');
    }),
  );
}

const content: AcademyCourseContent = {
  id: course.id,
  title: course.title,
  summary: course.summary,
  chapters: chapters
    .map((c) => ({ id: c.id, title: c.title, summary: c.summary, lessons: c.lessons.map((l) => results.get(l.id)).filter((l): l is AcademyLesson => l !== undefined) }))
    .filter((c) => c.lessons.length > 0),
};
const out = 'packages/content/src/academy/courses';
mkdirSync(out, { recursive: true });
writeFileSync(
  join(out, `${course.id}.ts`),
  `import type { AcademyCourseContent } from '../types.js';\n\n/** Generated by scripts/academy/build-course.mts from the course dataset. */\nexport const course: AcademyCourseContent = ${JSON.stringify(content, null, 2)};\n`,
  'utf8',
);
const done = readdirSync(out).filter((f) => f.endsWith('.ts') && f !== 'index.ts').sort();
const ident = (f: string): string => `course_${f.replace(/\.ts$/, '').replace(/-/g, '_')}`;
writeFileSync(
  join(out, 'index.ts'),
  `import type { AcademyCourseContent } from '../types.js';\n${done.map((f) => `import { course as ${ident(f)} } from './${f.replace(/\.ts$/, '.js')}';`).join('\n')}\n\n/** Generated — do not edit by hand. */\nexport const ACADEMY_COURSES: readonly AcademyCourseContent[] = [${done.map(ident).join(', ')}];\n`,
  'utf8',
);
console.log(`\n${course.id}: ${results.size}/${jobs.length} lessons written`);
