import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import { Badge } from '../components/Badge.js';
import { Button, buttonClasses } from '../components/Button.js';
import { Card } from '../components/Card.js';
import { ErrorBanner } from '../components/ErrorBanner.js';
import { Spinner } from '../components/Spinner.js';
import { VideoHelp } from '../components/VideoHelp.js';
import { useI18n } from '../lib/i18n/index.js';
import {
  useAcademyLessonQuery,
  useAskCourseMutation,
  useCompleteLessonMutation,
  useLessonQuizMutation,
  type AcademyAnswer,
  type ChatTurn,
} from '../lib/queries.js';

function QuizItem({ lessonId, index, prompt, options }: { readonly lessonId: string; readonly index: number; readonly prompt: string; readonly options: readonly string[] }) {
  const answer = useLessonQuizMutation(lessonId);
  const result = answer.data;
  return (
    <Card padding="md">
      <p className="leading-relaxed text-foreground">
        {index + 1}. {prompt}
      </p>
      <div className="mt-3 flex flex-col gap-2">
        {options.map((option, choice) => {
          const mark = result === undefined ? '' : choice === result.answer_index ? 'border-accent bg-muted' : answer.variables?.choice === choice ? 'opacity-60' : 'opacity-80';
          return (
            <button
              key={choice}
              type="button"
              disabled={result !== undefined || answer.isPending}
              onClick={() => answer.mutate({ index, choice })}
              className={`min-h-11 rounded-xl border border-border/50 px-4 py-2 text-start text-foreground transition-colors duration-200 hover:bg-muted ${mark}`}
            >
              {option}
            </button>
          );
        })}
      </div>
      {result === undefined ? null : (
        <p role="status" className="mt-3 text-sm leading-relaxed text-foreground">
          <span className={result.correct ? 'font-medium text-accent' : 'font-medium'}>{result.correct ? '✓ ' : '✗ '}</span>
          {result.why}
        </p>
      )}
    </Card>
  );
}

/** "Ask the master": questions answered only from this course's sources, with citations. */
function AskTeacher({ courseId, lessonTitle }: { readonly courseId: string; readonly lessonTitle: string }) {
  const { t } = useI18n();
  const ask = useAskCourseMutation(courseId);
  const [turns, setTurns] = useState<readonly (ChatTurn & { citations?: AcademyAnswer['citations'] })[]>([]);
  const [draft, setDraft] = useState('');

  const send = (question: string): void => {
    const text = question.trim();
    if (text === '' || ask.isPending) return;
    const history = turns.map(({ role, content }) => ({ role, content }));
    setTurns((c) => [...c, { role: 'user', content: text }]);
    setDraft('');
    ask.mutate(
      { question: text, history },
      { onSuccess: (a) => setTurns((c) => [...c, { role: 'assistant', content: a.text, citations: a.citations }]) },
    );
  };

  const presets = [t('ask.preset.simpler', { lesson: lessonTitle }), t('ask.preset.example', { lesson: lessonTitle }), t('ask.preset.pro', { lesson: lessonTitle })];

  return (
    <Card padding="md">
      <h2 className="font-heading text-h3 text-foreground">{t('ask.title')}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{t('ask.subtitle')}</p>
      <div className="mt-3 flex flex-col gap-3" aria-live="polite">
        {turns.map((turn, i) => (
          <div key={i} className={`whitespace-pre-wrap rounded-2xl p-3 leading-relaxed text-foreground ${turn.role === 'user' ? 'bg-muted' : 'border border-border/50'}`}>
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
          </div>
        ))}
        {ask.isPending ? <p className="text-sm text-muted-foreground">{t('tutor.thinking')}</p> : null}
        {ask.isError ? <ErrorBanner message={t('ask.error')} /> : null}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {presets.map((p) => (
          <Button key={p} type="button" size="sm" variant="outline" onClick={() => send(p)}>
            {p}
          </Button>
        ))}
      </div>
      <form
        className="mt-3 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          send(draft);
        }}
      >
        <label htmlFor="ask-input" className="sr-only">
          {t('ask.placeholder')}
        </label>
        <input
          id="ask-input"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={t('ask.placeholder')}
          className="min-h-11 flex-1 rounded-xl border border-border bg-card px-3 text-foreground focus-visible:outline-2 focus-visible:outline-accent"
        />
        <Button type="submit" disabled={draft.trim() === ''}>
          {t('tutor.send')}
        </Button>
      </form>
    </Card>
  );
}

/** One lesson: teach first (full text, code, key points, pitfalls, sources), test at the end. */
export function AcademyLessonPage(): React.JSX.Element {
  const { t } = useI18n();
  const { id } = useParams<{ id: string }>();
  const query = useAcademyLessonQuery(id);
  const complete = useCompleteLessonMutation();

  if (query.isError) return <ErrorBanner message={t('academy.error')} retryable onRetry={() => void query.refetch()} />;
  if (query.data === undefined) return <Spinner label={t('learn.loading')} />;
  const lesson = query.data;

  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-6">
      <Link to={`/app/courses/${lesson.course}`} className="text-sm text-muted-foreground hover:text-foreground">
        {t('academy.backToSyllabus')}
      </Link>
      <header className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="font-heading text-h1 text-foreground">{lesson.title}</h1>
          {lesson.completed ? <Badge variant="primary">{t('academy.read')}</Badge> : null}
        </div>
        <p className="text-muted-foreground">
          {lesson.objective} · {t('today.minutes', { minutes: lesson.minutes })}
        </p>
      </header>

      {lesson.sections.map((section) => (
        <section key={section.heading} className="flex flex-col gap-3">
          <h2 className="font-heading text-h2 text-foreground">{section.heading}</h2>
          {section.paragraphs.map((p, i) => (
            <p key={i} className="leading-loose text-foreground">
              {p}
            </p>
          ))}
          {section.bullets !== undefined && section.bullets.length > 0 ? (
            <ul className="flex list-disc flex-col gap-1 ps-5 leading-relaxed text-foreground">
              {section.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          ) : null}
          {section.code !== undefined && section.code.code.trim() !== '' ? (
            <pre dir="ltr" className="overflow-x-auto rounded-xl bg-muted p-4 font-mono text-sm leading-relaxed text-foreground">
              {section.code.code}
            </pre>
          ) : null}
        </section>
      ))}

      <Card padding="md">
        <h2 className="font-heading text-h3 text-foreground">{t('academy.keyPoints')}</h2>
        <ul className="mt-2 flex list-disc flex-col gap-1 ps-5 leading-relaxed text-foreground">
          {lesson.key_points.map((k) => (
            <li key={k}>{k}</li>
          ))}
        </ul>
      </Card>
      {lesson.pitfalls.length > 0 ? (
        <Card padding="md">
          <h2 className="font-heading text-h3 text-foreground">{t('academy.pitfalls')}</h2>
          <ul className="mt-2 flex list-disc flex-col gap-1 ps-5 leading-relaxed text-foreground">
            {lesson.pitfalls.map((k) => (
              <li key={k}>{k}</li>
            ))}
          </ul>
        </Card>
      ) : null}
      {lesson.pro_tip !== '' ? (
        <Card padding="md" variant="bordered">
          <p className="text-sm font-medium text-accent">{t('academy.proTip')}</p>
          <p className="mt-1 leading-relaxed text-foreground">{lesson.pro_tip}</p>
        </Card>
      ) : null}

      <VideoHelp topic={lesson.title} />

      <section className="flex flex-col gap-3">
        <h2 className="font-heading text-h2 text-foreground">{t('academy.quiz')}</h2>
        {lesson.quiz.map((q, i) => (
          <QuizItem key={`${lesson.id}-${i}`} lessonId={lesson.id} index={i} prompt={q.prompt} options={q.options} />
        ))}
      </section>

      <AskTeacher courseId={lesson.course} lessonTitle={lesson.title} />

      <section className="flex flex-col gap-1 text-xs text-muted-foreground">
        <p>{t('academy.sources')}</p>
        {lesson.sources.map((s) => (
          <a key={s.url} href={s.url} target="_blank" rel="noreferrer noopener" dir="ltr" className="underline-offset-4 hover:underline">
            {s.title}
          </a>
        ))}
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
        {lesson.prev === null ? <span /> : (
          <Link to={`/app/lesson/${encodeURIComponent(lesson.prev.id)}`} className={buttonClasses('ghost')}>
            {t('academy.prev')}
          </Link>
        )}
        <div className="flex flex-wrap gap-2">
          {lesson.completed ? null : (
            <Button type="button" variant="secondary" onClick={() => complete.mutate(lesson.id)} isLoading={complete.isPending}>
              {t('academy.markRead')}
            </Button>
          )}
          {lesson.next === null ? null : (
            <Link
              to={`/app/lesson/${encodeURIComponent(lesson.next.id)}`}
              onClick={() => {
                if (!lesson.completed) complete.mutate(lesson.id);
              }}
              className={buttonClasses('primary')}
            >
              {t('academy.next', { title: lesson.next.title })}
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
