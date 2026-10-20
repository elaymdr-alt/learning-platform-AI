import { ChatCircleDotsIcon } from '@phosphor-icons/react/ChatCircleDots';
import { XIcon } from '@phosphor-icons/react/X';
import { useEffect, useRef } from 'react';

import { useI18n } from '../lib/i18n/index.js';
import { pageKeyOf, useTeacherContext, useTeacherStore } from '../lib/teacher.js';
import { TeacherChat } from './TeacherChat.js';

/**
 * The floating "ask the teacher" entry that sits on every page
 * (PLATFORM-INTEGRATION.md §1.2).
 *
 * It lives inside `AppShell`, so there is exactly one instance per page and no
 * route has to remember to mount it. Placement uses the logical `start-*` inset:
 * bottom-start is bottom-left in Persian (RTL) and bottom-right in English,
 * without a conditional anywhere.
 *
 * It is a non-modal dialog — the learner can keep reading the lesson behind it,
 * which is the point of a mentor sitting next to you. Escape closes it, focus
 * moves into the panel on open and returns to the button on close.
 */
export function TeacherPanel(): React.JSX.Element {
  const { t } = useI18n();
  const open = useTeacherStore((state) => state.open);
  const openWith = useTeacherStore((state) => state.openWith);
  const close = useTeacherStore((state) => state.close);
  const context = useTeacherContext();
  const page = pageKeyOf(context);
  const button = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (open) heading.current?.focus();
  }, [open]);

  const closeAndRestore = (): void => {
    close();
    button.current?.focus();
  };

  return (
    <>
      <button
        ref={button}
        type="button"
        aria-label={t('teacher.open')}
        aria-expanded={open}
        aria-controls="teacher-panel"
        onClick={() => (open ? closeAndRestore() : openWith())}
        className="fixed bottom-5 start-5 z-40 inline-flex min-h-11 items-center gap-2 rounded-full border border-border/50 bg-card px-4 py-2 text-sm font-medium text-foreground shadow-2xl shadow-black/30 backdrop-blur-[12px] transition-colors duration-200 hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <ChatCircleDotsIcon size={18} weight="regular" aria-hidden="true" />
        {t('teacher.open')}
      </button>

      {open ? (
        <aside
          id="teacher-panel"
          role="dialog"
          aria-modal="false"
          aria-labelledby="teacher-panel-title"
          onKeyDown={(event) => {
            if (event.key === 'Escape') closeAndRestore();
          }}
          className="fixed bottom-20 start-4 z-50 flex max-h-[70vh] w-[26rem] max-w-[calc(100vw-2rem)] flex-col rounded-2xl border border-border bg-background/95 p-4 shadow-2xl shadow-black/40 backdrop-blur-[12px]"
        >
          <div className="mb-2 flex items-start justify-between gap-3">
            <div className="flex min-w-0 flex-col gap-1">
              <h2 id="teacher-panel-title" ref={heading} tabIndex={-1} className="font-heading text-h3 text-foreground focus-visible:outline-none">
                {t('teacher.title')}
              </h2>
              <p className="truncate text-xs text-muted-foreground">
                {context.lesson_title !== undefined
                  ? t('teacher.contextLesson', { title: context.lesson_title })
                  : context.exercise_title !== undefined
                    ? t('teacher.contextExercise', { title: context.exercise_title })
                    : context.course_id !== undefined
                      ? t('teacher.contextCourse', { title: context.course_id })
                      : t('teacher.subtitle')}
              </p>
            </div>
            <button
              type="button"
              onClick={closeAndRestore}
              aria-label={t('teacher.close')}
              className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-full text-muted-foreground transition-colors duration-200 hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent"
            >
              <XIcon size={16} weight="bold" aria-hidden="true" />
            </button>
          </div>

          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
            <TeacherChat context={context} page={page} autoFocus />
          </div>
        </aside>
      ) : null}
    </>
  );
}
