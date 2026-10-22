/**
 * Prints the numbered source passages of one lesson (the chunks its syllabus entry is bound to), so an agent writes
 * the lesson from exactly that text. No model and no network call.
 * Run: npx tsx scripts/academy/show-lesson-sources.mts <course> <lesson-id>
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { readChunks } from './upstream.mjs';

const [course = '', lessonId = ''] = process.argv.slice(2);
const syllabus = JSON.parse(readFileSync(join('data/academy', course, 'syllabus.json'), 'utf8')) as { id: string; title: string; lessons: { id: string; title: string; objective: string; chunk_ids?: string[] }[] }[];
const chapter = syllabus.find((c) => c.lessons.some((l) => l.id === lessonId));
const lesson = chapter?.lessons.find((l) => l.id === lessonId);
if (chapter === undefined || lesson === undefined || lesson.chunk_ids === undefined) throw new Error(`lesson "${lessonId}" not found in ${course} (or it has no chunk_ids)`);
const wanted = new Set(lesson.chunk_ids);
const passages = readChunks(course).filter((c) => wanted.has(c.id));
console.log(`COURSE ${course} | CHAPTER ${chapter.title} | LESSON ${lesson.id}: ${lesson.title}\nOBJECTIVE: ${lesson.objective}\n${passages.length} passages. Use ONLY these. Every "sources" url you write must be copied exactly from a url below.\n`);
passages.forEach((p, i) => console.log(`[${i + 1}] ${p.title}\nurl: ${p.url}\n${p.text.slice(0, 1800)}\n`));
