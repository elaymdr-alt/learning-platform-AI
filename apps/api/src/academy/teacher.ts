import { ACADEMY_CATALOG, ACADEMY_COURSES, EXERCISES, type AcademyLesson } from '@lpa/content';

import type { CoachDeps } from '../coach/context.js';
import type { ChatMessage } from '../coach/tutor.js';
import { mentorBrief, mentorGreeting } from './mentor-service.js';
import { hasDataset, retrieve, type Passage } from './retrieval.js';

/**
 * "Ask the teacher" — one entry point for every page (PLATFORM-INTEGRATION.md §1.2).
 *
 * The lesson page, the tutor page and the floating panel all arrive here. What
 * makes the panel feel like a mentor is not the chat box but the *context*: the
 * route, the course, the lesson, the exercise and its code, the quiz question on
 * screen. The client sends that context with every question; this module turns it
 * into (a) a course to retrieve from and (b) a note the model reads before it
 * answers, so "اینو ساده‌تر بگو" has a referent.
 *
 * Retrieval is injected (`TeacherDeps.retrieve`) so tests run with no Ollama and
 * no dataset: the real `retrieve` embeds the query over HTTP and would otherwise
 * make an offline test wait for a connection timeout.
 */

export interface TeacherContext {
  readonly route?: string;
  readonly course_id?: string;
  readonly lesson_id?: string;
  readonly lesson_title?: string;
  readonly exercise_id?: string;
  readonly exercise_title?: string;
  /** The learner's current code on an exercise page. Truncated before it reaches the prompt. */
  readonly code?: string;
  readonly quiz_question?: string;
}

export interface TeacherAskInput {
  readonly question: string;
  readonly history?: readonly ChatMessage[];
  readonly context?: TeacherContext;
  /** Memory key (`lesson:<id>`, `course:<id>`, `exercise:<id>`, `page:<route>`). */
  readonly page?: string;
}

export interface TeacherAnswer {
  readonly text: string;
  readonly source: 'model' | 'deterministic';
  readonly citations: readonly { readonly n: number; readonly title: string; readonly url: string }[];
  readonly course: string | null;
  readonly lesson: string | null;
  /** False only when the model answered twice and neither answer was Persian. */
  readonly persian: boolean;
}

export interface TeacherDeps {
  readonly coach: CoachDeps;
  /** Injected in tests; the real one embeds the query through local Ollama. */
  readonly retrieve?: (course: string, queries: readonly string[], k?: number) => Promise<Passage[]>;
  /** Injected in tests so a case never depends on whether `data/academy/` exists on this machine. */
  readonly hasDataset?: (course: string) => boolean;
}

/** Said when the question names no course and none is in context. Honest, and actionable. */
export const NO_COURSE_TEXT =
  'برای اینکه از منابع دوره جواب بدهم، یک درس یا دوره را باز کنید، یا نام دوره را در سؤال بنویسید (مثلاً «در پایتون ...»).';

/** Said when a course is known but its dataset is not built on this machine. */
export const NO_SOURCE_TEXT = 'منبع این دوره هنوز آماده نیست؛ از صفحه‌ی درس بپرسید تا از نکته‌های همان درس جواب بدهم.';

export interface LessonHit {
  readonly course: string;
  readonly lesson: AcademyLesson;
  readonly next: AcademyLesson | undefined;
  readonly prev: AcademyLesson | undefined;
}

export function findLesson(id: string): LessonHit | undefined {
  for (const course of ACADEMY_COURSES) {
    const all = course.chapters.flatMap((c) => c.lessons);
    const i = all.findIndex((l) => l.id === id);
    if (i !== -1) return { course: course.id, lesson: all[i] as AcademyLesson, next: all[i + 1], prev: all[i - 1] };
  }
  return undefined;
}

function catalogTitle(courseId: string | undefined): string | undefined {
  return courseId === undefined ? undefined : ACADEMY_CATALOG.find((c) => c.id === courseId)?.title;
}

interface CourseIndexEntry {
  readonly id: string;
  readonly title: string;
  readonly haystack: string;
}

let index: readonly CourseIndexEntry[] | undefined;

/**
 * Every course's searchable text: id, title, summary, chapter titles and lesson
 * titles/objectives. Built once, lazily — the catalogue is static content.
 */
function courseIndex(): readonly CourseIndexEntry[] {
  if (index !== undefined) return index;
  index = ACADEMY_CATALOG.map((entry) => {
    const built = ACADEMY_COURSES.find((c) => c.id === entry.id);
    const lessons =
      built === undefined ? [] : built.chapters.flatMap((c) => [c.title, ...c.lessons.map((l) => `${l.title} ${l.objective}`)]);
    return {
      id: entry.id,
      title: entry.title,
      haystack: [entry.id, entry.title, entry.summary, ...lessons].join(' ').toLowerCase(),
    };
  });
  return index;
}

/** Question words that appear in every course's text and therefore identify none of them. */
const STOPWORDS = new Set([
  'که', 'این', 'اینو', 'اون', 'آن', 'برای', 'چرا', 'چطور', 'چگونه', 'است', 'هست', 'با', 'در', 'از', 'را', 'و', 'یا',
  'چه', 'کدام', 'یک', 'می', 'شود', 'شه', 'کن', 'کنم', 'کنید', 'بده', 'بدهید', 'توضیح', 'بگو', 'بگویید', 'مثال',
  'بین', 'هم', 'تا', 'بر', 'اما', 'اگر', 'وقتی', 'یعنی', 'ساده', 'تر', 'چیست', 'چیه', 'دارد', 'داره', 'کرد', 'کردن',
  // Time words: "امروز چه بخوانم؟" is a question for the mentor, not a keyword that names a course (it also matches
  // "امروزی" inside lesson objectives). Keeping it here stops a greeting from resolving to a course.
  'امروز', 'فردا', 'دیروز',
  // A bare greeting is not a keyword either. Without this, "سلام" matches "سلامت" (health) inside the objectives of
  // the project-design lessons and a greeting would resolve to that course.
  'سلام', 'درود',
  'the', 'and', 'for', 'what', 'how', 'why', 'does', 'with', 'this', 'that', 'explain', 'give', 'example',
]);

/**
 * Which course a free-text question is about.
 *
 * Context wins over text: an explicit `course_id`, then the course that owns
 * `lesson_id`, and only then keyword matching over the catalogue. The keyword
 * pass refuses to guess — one shared word ("تابع") is not a course, so a single
 * match that several courses share returns `undefined` and the caller says so
 * instead of answering from the wrong dataset.
 */
export function resolveCourse(question: string, context: TeacherContext = {}): { id: string; title: string } | undefined {
  if (context.course_id !== undefined) {
    const known = ACADEMY_COURSES.find((c) => c.id === context.course_id);
    if (known !== undefined) return { id: known.id, title: catalogTitle(known.id) ?? known.title };
  }
  if (context.lesson_id !== undefined) {
    const hit = findLesson(context.lesson_id);
    if (hit !== undefined) return { id: hit.course, title: catalogTitle(hit.course) ?? hit.course };
  }
  if (context.exercise_id !== undefined) {
    const exercise = EXERCISES.find((e) => e.id === context.exercise_id);
    if (exercise !== undefined && exercise.course !== undefined) {
      return { id: exercise.course, title: catalogTitle(exercise.course) ?? exercise.course };
    }
  }

  const lower = question.toLowerCase();
  const tokens = new Set((lower.match(/[\p{L}\p{M}\d_+#.-]{3,}/gu) ?? []).filter((t) => !STOPWORDS.has(t)));
  if (tokens.size === 0) return undefined;

  const scored = courseIndex()
    .map((entry) => {
      let score = 0;
      for (const token of tokens) if (entry.haystack.includes(token)) score += 1;
      // Naming the course id outright ("python", "sql") is the strongest signal there is.
      if (entry.id.length > 2 && lower.includes(entry.id)) score += 3;
      return { id: entry.id, title: entry.title, score };
    })
    .sort((a, b) => b.score - a.score);

  const top = scored[0];
  if (top === undefined || top.score === 0) return undefined;
  if (top.score === 1 && scored.filter((e) => e.score === 1).length > 1) return undefined;
  return { id: top.id, title: top.title };
}

/** The block the model reads before answering: where the learner is, right now. */
export function contextNote(context: TeacherContext, courseTitle?: string, lessonTitle?: string): string {
  const lines: string[] = [];
  if (context.route !== undefined && context.route !== '') lines.push(`مسیر صفحه: ${context.route}`);
  if (courseTitle !== undefined && courseTitle !== '') lines.push(`دوره: ${courseTitle}`);
  if (lessonTitle !== undefined && lessonTitle !== '') lines.push(`درس جاری: ${lessonTitle}`);
  if (context.exercise_id !== undefined) {
    lines.push(`تمرین جاری: ${context.exercise_id}${context.exercise_title === undefined ? '' : ` (${context.exercise_title})`}`);
  }
  if (context.quiz_question !== undefined && context.quiz_question !== '') {
    lines.push(`سؤال آزمونی که شاگرد روی آن است: ${context.quiz_question.slice(0, 400)}`);
  }
  if (context.code !== undefined && context.code.trim() !== '') {
    lines.push(`کد فعلی شاگرد:\n\`\`\`\n${context.code.slice(0, 1200)}\n\`\`\``);
  }
  return lines.join('\n');
}

/** The offline answer: this lesson's own key points and pitfalls, in Persian. */
export function deterministicLessonAnswer(lesson: AcademyLesson): string {
  const points = lesson.key_points.slice(0, 5).map((k) => `- ${k}`).join('\n');
  const pitfalls = lesson.pitfalls.slice(0, 3).map((k) => `- ${k}`).join('\n');
  return [
    `مدل هوشمند الان در دسترس نیست؛ این خلاصه‌ی درس «${lesson.title}» است:`,
    points,
    pitfalls === '' ? '' : `اشتباه‌های رایج:\n${pitfalls}`,
    'حالا سعی کنید همین را با کلمات خودتان توضیح دهید.',
  ]
    .filter((part) => part !== '')
    .join('\n\n');
}

/**
 * The single answer path used by every surface.
 *
 * Order is deliberate: retrieve → model (Persian-guarded) → the lesson's own
 * material → an honest "no source" line. Every branch returns Persian text, so
 * the panel never shows an English answer or a blank screen (§1.2.3, §1.2.7).
 */
export async function askTeacher(deps: TeacherDeps, input: TeacherAskInput): Promise<TeacherAnswer> {
  const question = input.question.trim();
  const context = input.context ?? {};
  const history = input.history ?? [];
  const hit = context.lesson_id === undefined ? undefined : findLesson(context.lesson_id);
  const course = resolveCourse(question, context);
  const courseId = course?.id ?? hit?.course;
  const courseTitle = course?.title ?? catalogTitle(courseId);
  const lesson = hit?.lesson;
  const lessonTitle = context.lesson_title ?? lesson?.title;
  const now = deps.coach.clock.now();
  const brief = mentorBrief(deps.coach.store, now);
  // The teacher is also the mentor: every answer is written knowing where the learner stands.
  const note = [contextNote(context, courseTitle, lessonTitle), `وضعیت شاگرد:\n${brief}`].filter((part) => part !== '').join('\n');
  const ask = deps.retrieve ?? retrieve;
  const hasData = deps.hasDataset ?? hasDataset;
  const lessonId = lesson?.id ?? null;

  if (courseId !== undefined && hasData(courseId)) {
    try {
      const queries = lessonTitle === undefined || lessonTitle === '' ? [question] : [question, lessonTitle];
      const passages = await ask(courseId, queries, 6);
      if (passages.length > 0) {
        const citations = passages.map((p, i) => ({ n: i + 1, title: p.title, url: p.url }));
        const reply = await deps.coach.tutor.askGrounded(question, passages, history, note);
        if (reply.source === 'model') {
          return { text: reply.text, source: 'model', citations, course: courseId, lesson: lessonId, persian: true };
        }
        if (!reply.persian) {
          // The guard refused English twice; the message is already Persian and says so.
          return { text: reply.text, source: 'deterministic', citations: [], course: courseId, lesson: lessonId, persian: false };
        }
        return {
          text: lesson === undefined ? reply.text : deterministicLessonAnswer(lesson),
          source: 'deterministic',
          citations,
          course: courseId,
          lesson: lessonId,
          persian: true,
        };
      }
    } catch {
      // Retrieval (Ollama) is down or the dataset is unreadable: answer from authored material.
    }
  }

  if (courseId !== undefined) {
    return {
      text: lesson === undefined ? NO_SOURCE_TEXT : deterministicLessonAnswer(lesson),
      source: 'deterministic',
      citations: [],
      course: courseId,
      lesson: lessonId,
      persian: true,
    };
  }

  // No course in sight: this is a question for the mentor (what should I study, I am stuck, how am I doing).
  const reply = await deps.coach.tutor.mentor([...history, { role: 'user', content: question }], brief, mentorGreeting(deps.coach.store, now));
  return { text: reply.text, source: reply.source, citations: [], course: null, lesson: null, persian: true };
}
