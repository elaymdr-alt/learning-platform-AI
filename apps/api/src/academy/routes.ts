import type { IncomingMessage } from 'node:http';

import { ACADEMY_CATALOG, ACADEMY_COURSES, EXERCISES, LEARNING_PATH, isDontKnowChoice } from '@lpa/content';
import { isErr, type LpaError } from '@lpa/shared-kernel';

import type { CoachDeps } from '../coach/context.js';
import { appendTeacherTurns, resetTeacher, teacherTurns } from '../coach/store.js';
import type { ChatMessage } from '../coach/tutor.js';
import { getProfile, planView, setProfile } from './plan-service.js';
import { academyReport } from './report-service.js';
import { answerSession, getSession, startSession } from './placement-service.js';
import { answerDiagnostic, diagnosticResult, getDiagnostic, startDiagnostic } from './diagnostic-service.js';
import { dossier } from './dossier-service.js';
import { journey, mentorGreeting } from './mentor-service.js';
import { memoryQueue, memorySummary, reviewMemory } from './memory-service.js';
import { masteryReport, recordDontKnow, recordLessonRead, recordQuizAnswer } from './mastery-service.js';
import { askTeacher, findLesson, type TeacherContext } from './teacher.js';

type Reply = { readonly status: number; readonly body: unknown };
type ReadJson = (req: IncomingMessage) => Promise<{ ok: true; value: Record<string, unknown> } | { ok: false; error: LpaError }>;

const notFound = (what: string): Reply => ({ status: 404, body: { error: { code: 'NOT_FOUND', message: `${what} not found`, retryable: false } } });
const bad = (message: string): Reply => ({ status: 400, body: { error: { code: 'VALIDATION_FAILED', message, retryable: false } } });

/** Labs for a course, with the learner's solved flag — shared by the syllabus, the lesson and the catalogue. */
function labsFor(coach: CoachDeps, courseId: string): { id: string; title: string; solved: boolean }[] {
  return EXERCISES.filter((e) => e.course === courseId).map((e) => ({
    id: e.id,
    title: e.title,
    solved: coach.store.log.attempts.some((a) => a.exercise_id === e.id && a.passed),
  }));
}

function parseContext(raw: unknown): TeacherContext {
  if (typeof raw !== 'object' || raw === null) return {};
  const value = raw as Record<string, unknown>;
  const text = (key: string, max = 400): string | undefined => {
    const v = value[key];
    return typeof v === 'string' && v.trim() !== '' ? v.slice(0, max) : undefined;
  };
  return {
    route: text('route', 200),
    course_id: text('course_id', 80),
    lesson_id: text('lesson_id', 120),
    lesson_title: text('lesson_title', 200),
    exercise_id: text('exercise_id', 120),
    exercise_title: text('exercise_title', 200),
    code: text('code', 4000),
    quiz_question: text('quiz_question', 600),
  };
}

function parseHistory(raw: unknown): ChatMessage[] {
  return Array.isArray(raw)
    ? (raw as { role?: string; content?: unknown }[])
        .filter((m) => typeof m.content === 'string')
        .map((m) => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: m.content as string }) as ChatMessage)
    : [];
}

/** The memory key for a conversation: explicit, else derived from what the page is. */
function pageKey(explicit: unknown, context: TeacherContext): string {
  if (typeof explicit === 'string' && explicit.trim() !== '') return explicit.slice(0, 200);
  if (context.lesson_id !== undefined) return `lesson:${context.lesson_id}`;
  if (context.exercise_id !== undefined) return `exercise:${context.exercise_id}`;
  if (context.course_id !== undefined) return `course:${context.course_id}`;
  return `page:${context.route ?? '/'}`;
}

/**
 * The academy (learner-scoped): GET /academy/courses · GET /academy/courses/{id} ·
 * GET /academy/lessons/{id} · POST /academy/lessons/{id}/complete · POST /academy/lessons/{id}/quiz ·
 * GET|POST /academy/teacher · POST /academy/teacher/reset · POST /academy/courses/{id}/ask
 * (kept as a thin alias of the teacher so nothing has two implementations).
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

  // The recommended path through the courses (static content; the page joins it with the learner's progress).
  if (method === 'GET' && suffix === '/academy/path') return { status: 200, body: { stages: LEARNING_PATH } };

  if (method === 'GET' && suffix === '/academy/courses') {
    const courses = ACADEMY_CATALOG.map((entry) => {
      const built = ACADEMY_COURSES.find((c) => c.id === entry.id);
      const lessons = built?.chapters.flatMap((c) => c.lessons) ?? [];
      const labs = labsFor(coach, entry.id);
      return {
        id: entry.id,
        title: entry.title,
        summary: entry.summary,
        ready: built !== undefined,
        chapters: built?.chapters.length ?? 0,
        lessons: lessons.length,
        completed: lessons.filter((l) => done.has(l.id)).length,
        labs: labs.length,
        labs_solved: labs.filter((l) => l.solved).length,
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
        labs: labsFor(coach, course.id),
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
    const { quiz, next: nextText, ...lesson } = found.lesson;
    return {
      status: 200,
      body: {
        ...lesson,
        course: found.course,
        completed: done.has(lesson.id),
        next_text: nextText ?? null,
        quiz: quiz.map(({ prompt, options }) => ({ prompt, options })),
        labs: labsFor(coach, found.course),
        next: found.next === undefined ? null : { id: found.next.id, title: found.next.title },
        prev: found.prev === undefined ? null : { id: found.prev.id, title: found.prev.title },
      },
    };
  }

  if (method === 'GET' && suffix === '/academy/teacher') {
    const page = new URL(req.url ?? '/', 'http://local').searchParams.get('page') ?? '';
    return { status: 200, body: { page, turns: teacherTurns(coach.store, page) } };
  }

  const body = method === 'POST' || method === 'PUT' ? await readJson(req) : undefined;
  if (body !== undefined && isErr(body)) return { status: 400, body: { error: body.error } };
  const value = body?.ok === true ? body.value : {};

  const completeMatch = /^\/academy\/lessons\/([^/]+)\/complete$/.exec(suffix);
  if (method === 'POST' && completeMatch !== null) {
    const id = decodeURIComponent(completeMatch[1] as string);
    if (findLesson(id) === undefined) return notFound('lesson');
    if (!done.has(id)) {
      coach.store.log.completed.push(id);
      recordLessonRead(coach.store, id, coach.clock.now());
    }
    return { status: 200, body: { completed: true } };
  }

  const quizMatch = /^\/academy\/lessons\/([^/]+)\/quiz$/.exec(suffix);
  if (method === 'POST' && quizMatch !== null) {
    const found = findLesson(decodeURIComponent(quizMatch[1] as string));
    const index = Number(value['index']);
    const choice = Number(value['choice']);
    const question = found?.lesson.quiz[index];
    if (question === undefined || !Number.isInteger(choice)) return bad('index and choice are required');
    // The last "option" is "I don't know": one past the real options (see `isDontKnowChoice`).
    if (choice < 0 || choice > question.options.length) return bad("choice must be an option index, or the index of the 'I don't know' option");
    const dontKnow = isDontKnowChoice(choice, question.options.length);
    const correct = !dontKnow && choice === question.answer_index;
    coach.store.log.quiz.push({ lesson: found!.lesson.id, index, correct, at: coach.clock.now().toISOString(), dont_know: dontKnow });
    // `sure` is the learner's own confidence tick (optional); it decides how much the answer proves.
    if (dontKnow) recordDontKnow(coach.store, found!.lesson.id, coach.clock.now());
    else recordQuizAnswer(coach.store, found!.lesson.id, correct, typeof value['sure'] === 'boolean' ? value['sure'] : undefined, coach.clock.now());
    return { status: 200, body: { correct, dont_know: dontKnow, answer_index: question.answer_index, why: question.why } };
  }

  if (method === 'POST' && suffix === '/academy/placement/start') {
    const courseId = typeof value['course_id'] === 'string' ? value['course_id'] : '';
    const started = startSession(coach.store, courseId, coach.clock.now());
    return started === undefined ? notFound('course') : { status: 200, body: started };
  }

  const placementMatch = /^\/academy\/placement\/([^/]+)$/.exec(suffix);
  if (method === 'GET' && placementMatch !== null) {
    const found = getSession(coach.store, decodeURIComponent(placementMatch[1] as string), coach.clock.now());
    return found === undefined ? notFound('placement session') : { status: 200, body: found };
  }

  if (method === 'POST' && suffix === '/academy/placement/answer') {
    const outcome = answerSession(coach.store, String(value['session_id'] ?? ''), String(value['item_id'] ?? ''), Number(value['choice']), value['sure'] !== false, coach.clock.now());
    if (outcome.ok) return { status: 200, body: { correct: outcome.correct, dont_know: outcome.dont_know, answer_index: outcome.answer_index, why: outcome.why, ...outcome.view } };
    if (outcome.code === 'not_found') return notFound('placement session');
    return bad(outcome.code === 'bad_choice' ? "choice must be an option index, or the index of the 'I don't know' option" : 'that item is not the pending question of this session');
  }

  if (method === 'POST' && suffix === '/academy/diagnostic/start') {
    return { status: 200, body: startDiagnostic(coach.store, coach.clock.now()) };
  }

  if (method === 'POST' && suffix === '/academy/diagnostic/answer') {
    const outcome = answerDiagnostic(
      coach.store,
      String(value['session_id'] ?? ''),
      String(value['item_id'] ?? ''),
      Number(value['choice']),
      value['sure'] !== false,
      coach.clock.now(),
    );
    if (outcome.ok) return { status: 200, body: outcome };
    if (outcome.code === 'not_found') return notFound('diagnostic session');
    if (outcome.code === 'bad_choice') return bad("choice must be an option index, or the index of the 'I don't know' option");
    if (outcome.code === 'already_answered') return bad('that question was already answered');
    if (outcome.code === 'finished') return bad('this diagnostic is already finished');
    return bad('that question is not part of this diagnostic');
  }

  if (method === 'POST' && suffix === '/academy/memory/review') {
    const outcome = reviewMemory(
      coach.store,
      String(value['skill_id'] ?? ''),
      String(value['item_id'] ?? ''),
      Number(value['choice']),
      value['sure'] !== false,
      coach.clock.now(),
    );
    if (outcome.ok) return { status: 200, body: outcome };
    if (outcome.code === 'bad_choice') return bad("choice must be an option index, or the index of the 'I don't know' option");
    return notFound(outcome.code === 'no_card' ? 'memory card' : 'review question');
  }

  if (method === 'GET' && suffix === '/academy/report') {
    return { status: 200, body: academyReport(coach.store, coach.clock.now()) };
  }

  if (method === 'GET' && suffix === '/academy/diagnostic/result') {
    const result = diagnosticResult(coach.store, coach.clock.now());
    return result === null ? notFound('diagnostic result') : { status: 200, body: result };
  }

  const diagnosticMatch = /^\/academy\/diagnostic\/([^/]+)$/.exec(suffix);
  if (method === 'GET' && diagnosticMatch !== null) {
    const found = getDiagnostic(coach.store, decodeURIComponent(diagnosticMatch[1] as string));
    return found === undefined ? notFound('diagnostic session') : { status: 200, body: found };
  }

  if (method === 'GET' && suffix === '/academy/dossier') {
    const days = Number(new URL(req.url ?? '/', 'http://local').searchParams.get('days') ?? '14');
    return { status: 200, body: dossier(coach.store, coach.clock.now(), Number.isFinite(days) ? days : 14) };
  }

  if (method === 'GET' && suffix === '/academy/memory') {
    const now = coach.clock.now();
    return { status: 200, body: { summary: memorySummary(coach.store, now), items: memoryQueue(coach.store, now, 12) } };
  }

  if (method === 'GET' && suffix === '/academy/journey') {
    return { status: 200, body: journey(coach.store, coach.clock.now()) };
  }

  if (method === 'GET' && suffix === '/academy/mentor/greeting') {
    return { status: 200, body: { text: mentorGreeting(coach.store, coach.clock.now()) } };
  }

  if (method === 'GET' && suffix === '/academy/plan') {
    return { status: 200, body: planView(coach.store, coach.clock.now()) };
  }

  if (suffix === '/academy/profile') {
    if (method === 'GET') return { status: 200, body: getProfile(coach.store) };
    if (method === 'PUT') {
      const saved = setProfile(coach.store, value);
      return saved.ok ? { status: 200, body: saved.profile } : bad(saved.message);
    }
  }

  if (method === 'GET' && suffix === '/academy/mastery') {
    return { status: 200, body: masteryReport(coach.store, coach.clock.now()) };
  }

  if (method === 'POST' && suffix === '/academy/teacher/reset') {
    const page = typeof value['page'] === 'string' ? value['page'].slice(0, 200) : '';
    if (page === '') return bad('page is required');
    resetTeacher(coach.store, page);
    return { status: 200, body: { page, turns: [] } };
  }

  if (method === 'POST' && suffix === '/academy/teacher') {
    const question = typeof value['question'] === 'string' ? value['question'].trim() : '';
    if (question === '') return bad('question is required');
    const context = parseContext(value['context']);
    const page = pageKey(value['page'], context);
    const at = coach.clock.now().toISOString();
    const answer = await askTeacher({ coach }, { question, history: parseHistory(value['history']), context, page });
    appendTeacherTurns(
      coach.store,
      page,
      [
        { role: 'user', content: question, at },
        { role: 'assistant', content: answer.text, at },
      ],
      at,
    );
    return { status: 200, body: { ...answer, page, turns: teacherTurns(coach.store, page) } };
  }

  const askMatch = /^\/academy\/courses\/([^/]+)\/ask$/.exec(suffix);
  if (method === 'POST' && askMatch !== null) {
    const course = askMatch[1] as string;
    const question = typeof value['question'] === 'string' ? value['question'].trim() : '';
    if (question === '') return bad('question is required');
    const context: TeacherContext = { course_id: course, route: `/app/courses/${course}` };
    const answer = await askTeacher({ coach }, { question, history: parseHistory(value['history']), context, page: `course:${course}` });
    return { status: 200, body: { text: answer.text, source: answer.source, citations: answer.citations } };
  }

  return undefined;
}
