import { useEffect, useRef, useState } from 'react';

import { Badge } from './Badge.js';
import { Button } from './Button.js';
import { ErrorBanner } from './ErrorBanner.js';
import { useI18n, type MessageKey } from '../lib/i18n/index.js';
import { useTeacherAskMutation, useTeacherHistoryQuery, useTeacherResetMutation } from '../lib/queries.js';
import { pageKeyOf, type TeacherContext } from '../lib/teacher.js';

/**
 * The one chat component (PLATFORM-INTEGRATION.md §1.8).
 *
 * The floating panel, the tutor page and any future surface render this, so
 * there is a single place where a question is shaped, sent, cited and rendered.
 * Everything the teacher needs travels with the question — the context object is
 * the whole difference between a generic chatbot and a mentor who knows you are
 * on lesson 4, staring at question 2, with a half-written function on screen.
 */

interface Turn {
  readonly role: 'user' | 'assistant';
  readonly content: string;
  readonly citations?: readonly { readonly n: number; readonly title: string; readonly url: string }[];
  readonly standard?: boolean;
  readonly persianFailed?: boolean;
}

export interface TeacherChatProps {
  readonly context: TeacherContext;
  /** Memory key; defaults to the one derived from `context`. */
  readonly page?: string;
  /** A ready-made first question (deep links, "ask about this quiz item"). */
  readonly initialQuestion?: string | null;
  readonly autoFocus?: boolean;
}

const FIELD =
  'w-full rounded-xl border border-border bg-card p-3 text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

export function TeacherChat({ context, page, initialQuestion = null, autoFocus = false }: TeacherChatProps): React.JSX.Element {
  const { t } = useI18n();
  const key = page ?? pageKeyOf(context);
  const ask = useTeacherAskMutation();
  const reset = useTeacherResetMutation();
  const history = useTeacherHistoryQuery(key);
  const [turns, setTurns] = useState<readonly Turn[]>([]);
  const [draft, setDraft] = useState('');
  const seeded = useRef(false);
  const sentInitial = useRef(false);

  // A page change is a different conversation: drop what is on screen first.
  useEffect(() => {
    seeded.current = false;
    sentInitial.current = false;
    setTurns([]);
    setDraft('');
  }, [key]);

  // Then restore the one the server kept for this page. It must never overwrite
  // live turns: the history request and the first answer can settle in either
  // order, and losing the answer to a late response is a real bug, not a test artefact.
  useEffect(() => {
    if (seeded.current || history.data === undefined) return;
    seeded.current = true;
    const stored = history.data.turns;
    setTurns((current) => (current.length > 0 ? current : stored.map((turn) => ({ role: turn.role, content: turn.content }))));
  }, [history.data]);

  const send = (raw: string): void => {
    const text = raw.trim();
    if (text === '' || ask.isPending) return;
    const prior = turns.map(({ role, content }) => ({ role, content }));
    setTurns((current) => [...current, { role: 'user', content: text }]);
    setDraft('');
    ask.mutate(
      { question: text, history: prior, context, page: key },
      {
        onSuccess: (answer) =>
          setTurns((current) => [
            ...current,
            {
              role: 'assistant',
              content: answer.text,
              citations: answer.citations,
              standard: answer.source === 'deterministic',
              persianFailed: !answer.persian,
            },
          ]),
      },
    );
  };

  useEffect(() => {
    if (initialQuestion === null || initialQuestion === '' || sentInitial.current) return;
    sentInitial.current = true;
    send(initialQuestion);
    // Only the arrival of a new ready-made question should trigger this.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuestion]);

  const lesson = context.lesson_title;
  const quick: readonly MessageKey[] =
    lesson === undefined
      ? ['teacher.quick.simpler', 'teacher.quick.example', 'teacher.quick.exam', 'teacher.quick.pitfall']
      : ['teacher.quick.simplerLesson', 'teacher.quick.exampleLesson', 'teacher.quick.exam', 'teacher.quick.pitfall'];

  return (
    <div className="flex flex-col gap-3">
      {turns.length === 0 ? <p className="text-sm text-muted-foreground">{t('teacher.empty')}</p> : null}

      <div className="flex flex-col gap-2" aria-live="polite">
        {turns.map((turn, index) => (
          <div
            key={index}
            className={`max-w-[90%] rounded-2xl p-3 text-sm leading-relaxed whitespace-pre-wrap ${
              turn.role === 'user' ? 'self-end bg-muted text-foreground' : 'self-start border border-border/50 bg-card text-foreground'
            }`}
          >
            {turn.content}
            {turn.citations !== undefined && turn.citations.length > 0 ? (
              <ul className="mt-2 flex flex-col gap-1 text-xs">
                {turn.citations.map((c) => (
                  <li key={c.n}>
                    <a href={c.url} target="_blank" rel="noreferrer noopener" className="text-accent underline-offset-4 hover:underline" dir="ltr">
                      [{c.n}] {c.title}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
            {turn.standard === true || turn.persianFailed === true ? (
              <div className="mt-2 flex flex-wrap gap-1">
                {turn.persianFailed === true ? <Badge variant="outline">{t('teacher.persianFailed')}</Badge> : null}
                {turn.standard === true && turn.persianFailed !== true ? <Badge variant="outline">{t('teacher.unavailable')}</Badge> : null}
              </div>
            ) : null}
          </div>
        ))}
        {ask.isPending ? <p className="text-xs text-muted-foreground">{t('tutor.thinking')}</p> : null}
      </div>

      {ask.isError ? <ErrorBanner message={t('teacher.error')} /> : null}

      <div className="flex flex-wrap gap-2">
        {quick.map((messageKey) => (
          <Button
            key={messageKey}
            type="button"
            size="sm"
            variant="outline"
            disabled={ask.isPending}
            onClick={(event) => {
              event.preventDefault();
              send(lesson === undefined ? t(messageKey) : t(messageKey, { lesson }));
            }}
          >
            {lesson === undefined ? t(messageKey) : t(messageKey, { lesson })}
          </Button>
        ))}
      </div>

      <form
        className="flex flex-col gap-2 sm:flex-row"
        onSubmit={(event) => {
          event.preventDefault();
          send(draft);
        }}
      >
        <label className="sr-only" htmlFor={`teacher-input-${key}`}>
          {t('teacher.placeholder')}
        </label>
        <textarea
          id={`teacher-input-${key}`}
          rows={2}
          value={draft}
          autoFocus={autoFocus}
          placeholder={t('teacher.placeholder')}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault();
              send(draft);
            }
          }}
          className={FIELD}
        />
        <div className="flex items-center gap-2">
          <Button type="submit" disabled={draft.trim() === ''} isLoading={ask.isPending}>
            {t('tutor.send')}
          </Button>
          {turns.length === 0 ? null : (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                reset.mutate(key);
                setTurns([]);
              }}
            >
              {t('teacher.new')}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
