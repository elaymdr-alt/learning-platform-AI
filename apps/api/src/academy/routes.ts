import type { IncomingMessage } from 'node:http';

import { ACADEMY_CATALOG, ACADEMY_COURSES, EXERCISES, type AcademyLesson } from '@lpa/content';
import { isErr, type LpaError } from '@lpa/shared-kernel';

import type { CoachDeps } from '../coach/context.js';
import type { ChatMessage } from '../coach/tutor.js';
import { hasDataset, retrieve } from './retrieval.js';

type Reply = { readonly status: number; readonly body: unknown };
type ReadJson = (req: IncomingMessage) => Promise<{ ok: true; value: Record<string, unknown> } | { ok: false; error: LpaError }>;

const notFound = (what: string): Reply => ({ status: 404, body: { error: { code: 'NOT_FOUND', message: `${what} not found`, retryable: false } } });
const bad = (message: string): Reply => ({ status: 400, body: { error: { code: 'VALIDATION_FAILED', message, retryable: false } } });

function findLesson(id: string): { course: string; lesson: AcademyLesson; next: AcademyLesson | undefined; prev: AcademyLesson | undefined } | undefined {
  for (const course of ACADEMY_COURSES) {
    const all = course.chapters.flatMap((c) => c.lessons);
    const i = all.findIndex((l) => l.id === id);
    if (i !== -1) return { course: course.id, lesson: all[i] as AcademyLesson, next: all[i + 1], prev: all[i - 1] };
  }
  return undefined;
}

/**
 * The academy (learner-scoped): GET /academy/courses · GET /academy/courses/{id} ·
 * GET /academy/lessons/{id} · POST /academy/lessons/{id}/complete · POST /academy/lessons/{id}/quiz ·
 * POST /academy/courses/{id}/ask (tutor grounded in the course dataset).
 */
export async function academyRoutes(
  coach: CoachDeps | undefined,
  req: IncomingMessage,
  suffix: string,
  readJson: ReadJson,
): Promise<Reply | undefined> {
  if (!suffix.startsWith('/academy/')) return undefined;
  if (coach === undefined) return { status: 501, body: { error: { code: 'NOT_IMPLEMENTED', message: 'coach is not wired', retryable: false } } };
  const method = req.method ?? 'GET';
  const done = new Set(coach.store.log.completed);

  if (method === 'GET' && suffix === '/academy/courses') {
    const courses = ACADEMY_CATALOG.map((entry) => {
      const built = ACADEMY_COURSES.find((c) => c.id === entry.id);
      const lessons = built?.chapters.flatMap((c) => c.lessons) ?? [];
      return {
        id: entry.id,
        title: entry.title,
        summary: entry.summary,
        ready: built !== undefined,
        chapters: built?.chapters.length ?? 0,
        lessons: lessons.length,
        completed: lessons.filter((l) => done.has(l.id)).length,
        minutes: lessons.reduce((n, l) => n + l.minutes, 0),
      };
    });
    const last = coach.store.log.completed.at(-1);
    const resume = last === undefined ? undefined : findLesson(last);
    return { status: 200, body: { courses, resume: resume?.next === undefined ? null : { lesson_id: resume.next.id, title: resume.next.title, course: resume.course } } };
  }

  const courseMatch = /^\/academy\/courses\/([^/]+)$/.exec(suffix);
  if (method === 'GET' && courseMatch !== null) {
    const course = ACADEMY_COURSES.find((c) => c.id === courseMatch[1]);
    if (course === undefined) return notFound('course');
    return {
      status: 200,
      body: {
        id: course.id,
        title: course.title,
        summary: course.summary,
        labs: EXERCISES.filter((e) => e.course === course.id).map((e) => ({
          id: e.id,
          title: e.title,
          solved: coach.store.log.attempts.some((a) => a.exercise_id === e.id && a.passed),
        })),
        chapters: course.chapters.map((c) => ({
          id: c.id,
          title: c.title,
          summary: c.summary,
          lessons: c.lessons.map((l) => ({ id: l.id, title: l.title, objective: l.objective, minutes: l.minutes, completed: done.has(l.id) })),
        })),
      },
    };
  }

  const lessonMatch = /^\/academy\/lessons\/([^/]+)$/.exec(suffix);
  if (method === 'GET' && lessonMatch !== null) {
    const found = findLesson(decodeURIComponent(lessonMatch[1] as string));
    if (found === undefined) return notFound('lesson');
    const { quiz, ...lesson } = found.lesson;
    return {
      status: 200,
      body: {
        ...lesson,
        course: found.course,
        completed: done.has(lesson.id),
        quiz: quiz.map(({ prompt, options }) => ({ prompt, options })),
        next: found.next === undefined ? null : { id: found.next.id, title: found.next.title },
        prev: found.prev === undefined ? null : { id: found.prev.id, title: found.prev.title },
      },
    };
  }

  const body = method === 'POST' ? await readJson(req) : undefined;
  if (body !== undefined && isErr(body)) return { status: 400, body: { error: body.error } };
  const value = body?.ok === true ? body.value : {};

  const completeMatch = /^\/academy\/lessons\/([^/]+)\/complete$/.exec(suffix);
  if (method === 'POST' && completeMatch !== null) {
    const id = decodeURIComponent(completeMatch[1] as string);
    if (findLesson(id) === undefined) return notFound('lesson');
    if (!done.has(id)) coach.store.log.completed.push(id);
    return { status: 200, body: { completed: true } };
  }

  const quizMatch = /^\/academy\/lessons\/([^/]+)\/quiz$/.exec(suffix);
  if (method === 'POST' && quizMatch !== null) {
    const found = findLesson(decodeURIComponent(quizMatch[1] as string));
    const index = Number(value['index']);
    const choice = Number(value['choice']);
    const question = found?.lesson.quiz[index];
    if (question === undefined || !Number.isInteger(choice)) return bad('index and choice are required');
    const correct = choice === question.answer_index;
    coach.store.log.quiz.push({ lesson: found!.lesson.id, index, correct, at: coach.clock.now().toISOString() });
    return { status: 200, body: { correct, answer_index: question.answer_index, why: question.why } };
  }

  const askMatch = /^\/academy\/courses\/([^/]+)\/ask$/.exec(suffix);
  if (method === 'POST' && askMatch !== null) {
    const course = askMatch[1] as string;
    const question = typeof value['question'] === 'string' ? value['question'].trim() : '';
    if (question === '') return bad('question is required');
    const history = Array.isArray(value['history'])
      ? (value['history'] as { role?: string; content?: unknown }[])
          .filter((m) => typeof m.content === 'string')
          .map((m) => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: m.content as string }) as ChatMessage)
      : [];
    if (!hasDataset(course)) return { status: 200, body: { text: 'منبع این دوره هنوز آماده نیست.', source: 'deterministic', citations: [] } };
    try {
      const passages = await retrieve(course, [question], 6);
      const reply = await coach.tutor.answerFromSources(question, passages, history);
      return { status: 200, body: { ...reply, citations: passages.map((p, i) => ({ n: i + 1, title: p.title, url: p.url })) } };
    } catch (error) {
      return { status: 503, body: { error: { code: 'DEPENDENCY_UNAVAILABLE', message: `retrieval failed (is Ollama running?): ${String(error)}`, retryable: true } } };
    }
  }

  return undefined;
}
