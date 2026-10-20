import { useEffect } from 'react';
import { create } from 'zustand';

/**
 * Where the learner is, for the teacher panel (PLATFORM-INTEGRATION.md §1.2.1).
 *
 * Two sources feed one object:
 *
 * - the **route**, derived from `location.pathname` by `contextFromPath`, which
 *   every page gets for free because `AppShell` calls `setPath` on navigation;
 * - the **detail**, published by a page that knows more than its URL does — the
 *   lesson title, the quiz question on screen, the code in the editor.
 *
 * Detail wins over the route (a lesson page's own `course_id` is more precise
 * than a regex), and it is cleared on navigation so a stale exercise's code can
 * never leak into the next page's question.
 */
export interface TeacherContext {
  readonly route: string;
  readonly course_id?: string;
  readonly lesson_id?: string;
  readonly lesson_title?: string;
  readonly exercise_id?: string;
  readonly exercise_title?: string;
  readonly code?: string;
  readonly quiz_question?: string;
}

/** The ids a URL alone can supply. */
export function contextFromPath(pathname: string): TeacherContext {
  const lesson = /^\/app\/lesson\/([^/]+)/.exec(pathname);
  if (lesson !== null) return { route: pathname, lesson_id: decodeURIComponent(lesson[1] as string) };
  const course = /^\/app\/courses\/([^/]+)/.exec(pathname);
  if (course !== null) return { route: pathname, course_id: decodeURIComponent(course[1] as string) };
  const exercise = /^\/app\/practice\/([^/]+)/.exec(pathname);
  if (exercise !== null) return { route: pathname, exercise_id: decodeURIComponent(exercise[1] as string) };
  return { route: pathname };
}

/**
 * The memory key for a conversation.
 *
 * Keyed by the thing being studied, not by the URL: `/app/lesson/x` and the
 * panel opened from the syllabus for the same lesson share one conversation,
 * which is what "keep talking about this" means. Pages without an id fall back
 * to the route.
 */
export function pageKeyOf(context: TeacherContext): string {
  if (context.lesson_id !== undefined) return `lesson:${context.lesson_id}`;
  if (context.exercise_id !== undefined) return `exercise:${context.exercise_id}`;
  if (context.course_id !== undefined) return `course:${context.course_id}`;
  return `page:${context.route}`;
}

interface TeacherState {
  readonly open: boolean;
  readonly base: TeacherContext;
  readonly detail: Partial<TeacherContext>;
  /** Opens the panel, optionally pinning extra context (a quiz question, a lesson). */
  readonly openWith: (detail?: Partial<TeacherContext>) => void;
  readonly close: () => void;
  readonly setPath: (pathname: string) => void;
  readonly setDetail: (detail: Partial<TeacherContext>) => void;
}

export const useTeacherStore = create<TeacherState>()((set) => ({
  open: false,
  base: { route: '/' },
  detail: {},
  openWith: (detail = {}) => set((state) => ({ open: true, detail: { ...state.detail, ...detail } })),
  close: () => set({ open: false }),
  setPath: (pathname) => set((state) => (state.base.route === pathname ? state : { base: contextFromPath(pathname), detail: {} })),
  setDetail: (detail) => set({ detail }),
}));

/** Route plus page-published detail, merged. */
export function useTeacherContext(): TeacherContext {
  const base = useTeacherStore((state) => state.base);
  const detail = useTeacherStore((state) => state.detail);
  return { ...base, ...detail };
}

/**
 * Publishes what the page knows and the URL does not. Cleared on unmount so the
 * next page starts from its own route rather than inheriting this one's code.
 */
export function useTeacherDetail(detail: Partial<TeacherContext>): void {
  const setDetail = useTeacherStore((state) => state.setDetail);
  const key = JSON.stringify(detail);
  useEffect(() => {
    setDetail(detail);
    return () => setDetail({});
    // `key` is the structural identity of `detail`; re-running on object identity would loop.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, setDetail]);
}

/** Opens the panel for the current page — the one call a page or a link needs. */
export function useOpenTeacher(): (detail?: Partial<TeacherContext>) => void {
  return useTeacherStore((state) => state.openWith);
}
