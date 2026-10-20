/**
 * Reasoned second opinion for lab -> chapter mapping: a model reads the exercise and the
 * course's chapter list (titles + lesson objectives) and must pick the chapter that teaches the
 * concept the exercise trains, with a one-sentence reason. Results (auditable) go to
 * data/academy/lab-llm.json; merged and cross-checked by map-labs.mts.
 * Run: npx tsx scripts/academy/map-labs-llm.mts
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

import { ACADEMY_COURSES, EXERCISES } from '@lpa/content';

import { askJson } from '../llm-client.mjs';

const OUT = 'data/academy/lab-llm.json';
const FALLBACK = ['python', 'programming-foundations'];
const done: Record<string, { skill_id: string | null; confidence: number; reason: string }> = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : {};

const SYSTEM = `You classify hands-on coding exercises of a learning platform. You get one exercise (Persian text, code) and the list of chapters of ONE course (id, Persian title, lesson titles and objectives).
Pick the single chapter whose lessons teach the concept this exercise trains. Judge by the concept and the code idioms the solution needs, not by superficial words. If no chapter fits (for example a finance-specific task), answer null.
Return ONLY JSON: {"skill_id":"<chapter id or null>","confidence":0..1,"reason":"one short English sentence naming the concept and why that chapter"}`;

const todo = EXERCISES.filter((e) => done[e.id] === undefined);
let next = 0;
async function worker(): Promise<void> {
  for (;;) {
    const e = todo[next++];
    if (e === undefined) return;
    const courses = ACADEMY_COURSES.filter((c) => (e.course === undefined ? FALLBACK.includes(c.id) : c.id === e.course));
    const chapters = courses.flatMap((c) => c.chapters.map((ch) => ({ id: ch.id, title: ch.title, lessons: ch.lessons.map((l) => `${l.title} — ${l.objective}`) })));
    try {
      const r = await askJson(SYSTEM, { exercise: { id: e.id, title: e.title, description: e.description, concept: e.concept, solution: e.solution.slice(0, 900) }, chapters });
      const id = typeof r['skill_id'] === 'string' && chapters.some((c) => c.id === r['skill_id']) ? (r['skill_id'] as string) : null;
      done[e.id] = { skill_id: id, confidence: Number(r['confidence'] ?? 0), reason: String(r['reason'] ?? '') };
      writeFileSync(OUT, JSON.stringify(done, null, 1));
      process.stdout.write('.');
    } catch (error) {
      console.log(`\n${e.id}: ${String(error).slice(0, 100)}`);
    }
  }
}
await Promise.all([worker(), worker(), worker()]);
console.log(`\n${Object.keys(done).length}/${EXERCISES.length} classified`);
