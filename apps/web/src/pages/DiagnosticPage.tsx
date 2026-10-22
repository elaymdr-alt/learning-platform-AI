import { useState } from 'react';
import { Link } from 'react-router-dom';

import { Badge } from '../components/Badge.js';
import { Button, buttonClasses } from '../components/Button.js';
import { Card } from '../components/Card.js';
import { DontKnowOption } from '../components/DontKnowOption.js';
import { ErrorBanner } from '../components/ErrorBanner.js';
import { Spinner } from '../components/Spinner.js';
import { useI18n, type MessageKey } from '../lib/i18n/index.js';
import {
  useAnswerDiagnosticMutation,
  useDiagnosticResultQuery,
  useStartDiagnosticMutation,
  type DiagnosticSessionView,
  type KnowledgeLevel,
} from '../lib/queries.js';

const LEVEL_KEY: Record<KnowledgeLevel, MessageKey> = {
  beginner: 'diag.level.beginner',
  foundation: 'diag.level.foundation',
  intermediate: 'diag.level.intermediate',
  advanced: 'diag.level.advanced',
};

const pct = (value: number): number => Math.round(Math.min(Math.max(value, 0), 1) * 100);

/**
 * The comprehensive diagnostic: every course, two four-option questions each, no feedback until
 * the end.
 *
 * The exam deliberately withholds right/wrong while it runs — a diagnostic that corrects you after
 * each answer stops measuring what you know and starts teaching the exam. The result page then
 * shows the four layers the server computed: a level, per-course estimates with their coverage, the
 * strongest and weakest courses, and the one lesson to open first.
 */
export function DiagnosticPage(): React.JSX.Element {
  const { t } = useI18n();
  const result = useDiagnosticResultQuery();
  const start = useStartDiagnosticMutation();
  const answer = useAnswerDiagnosticMutation();

  const [session, setSession] = useState<DiagnosticSessionView | null>(null);
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [sure, setSure] = useState(true);
  const [failed, setFailed] = useState(false);
  /**
   * What was already submitted, by item id. The server grades on arrival and refuses a second
   * answer (`already_answered`), so going back can only *show* the earlier answer — never change
   * it. That is also the honest behaviour for a diagnostic: rewriting answers after seeing later
   * questions would turn the measurement into an editing session.
   */
  const [answeredChoices, setAnsweredChoices] = useState<Readonly<Record<string, number>>>({});

  const question = session?.questions[index];
  const running = session !== null && !session.done;
  const chosen = question === undefined ? undefined : answeredChoices[question.item_id];
  const reviewing = chosen !== undefined;

  const goTo = (next: number): void => {
    const last = (session?.questions.length ?? 1) - 1;
    setIndex(Math.min(Math.max(next, 0), last));
    // The pending pick belongs to the question being left; the earlier one is read from `answeredChoices`.
    setChoice(null);
    setSure(true);
  };

  const begin = (): void => {
    setFailed(false);
    start.mutate(undefined, {
      onSuccess: (data) => {
        setSession(data);
        setIndex(0);
        setChoice(null);
        setSure(true);
        setAnsweredChoices({});
      },
      onError: () => setFailed(true),
    });
  };

  const submit = (): void => {
    if (session === null || question === undefined || choice === null) return;
    setFailed(false);
    const itemId = question.item_id;
    const picked = choice;
    answer.mutate(
      { session_id: session.session_id, item_id: itemId, choice: picked, sure },
      {
        onSuccess: (data) => {
          setAnsweredChoices((current) => ({ ...current, [itemId]: picked }));
          setChoice(null);
          setSure(true);
          if (data.done) {
            setSession({ ...session, answered: data.answered, done: true });
            void result.refetch();
          } else {
            setIndex((current) => current + 1);
          }
        },
        onError: () => setFailed(true),
      },
    );
  };

  if (result.isLoading) return <Spinner label={t('common.loading')} />;
  if (failed) return <ErrorBanner message={t('diag.error')} retryable onRetry={() => setFailed(false)} />;

  if (running && question !== undefined) {
    return (
      <div className="mx-auto flex max-w-3xl flex-col gap-6">
        <header className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="font-heading text-h1 text-foreground">{t('diag.title')}</h1>
            <Badge variant="outline">{t('diag.question', { n: index + 1, total: session.total })}</Badge>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuemin={0} aria-valuemax={session.total} aria-valuenow={index + 1}>
            <div className="h-full rounded-full bg-accent transition-all duration-300" style={{ width: `${((index + 1) / session.total) * 100}%` }} />
          </div>
        </header>

        <Card padding="md" className="flex flex-col gap-4">
          <p className="text-sm text-muted-foreground">{t('diag.answeredCount', { answered: session.answered, total: session.total })}</p>
          <p className="text-h3 leading-relaxed text-foreground">{question.prompt}</p>
          <ul className="flex flex-col gap-2">
            {question.options.map((option, optionIndex) => {
              const state = reviewing
                ? optionIndex === chosen
                  ? 'border-accent bg-muted'
                  : 'border-border/50 opacity-60'
                : choice === optionIndex
                  ? 'border-accent bg-muted'
                  : 'border-border/50 hover:bg-muted';
              return (
                <li key={optionIndex}>
                  <button
                    type="button"
                    disabled={reviewing}
                    onClick={() => setChoice(optionIndex)}
                    aria-pressed={reviewing ? optionIndex === chosen : choice === optionIndex}
                    className={`min-h-11 w-full rounded-xl border px-4 py-2 text-start text-foreground transition-colors duration-200 ${state}`}
                  >
                    {option}
                  </button>
                </li>
              );
            })}
            {/* The fifth option: "I don't know". Sent as `options.length`, scored as declared ignorance. */}
            <li>
              <DontKnowOption
                selected={reviewing ? chosen === question.options.length : choice === question.options.length}
                disabled={reviewing}
                onSelect={() => setChoice(question.options.length)}
              />
            </li>
          </ul>
          {reviewing ? (
            <p className="text-xs leading-relaxed text-muted-foreground">{t('diag.reviewNote')}</p>
          ) : choice === question.options.length ? (
            <p className="text-xs leading-relaxed text-muted-foreground">{t('diag.dontKnowNote')}</p>
          ) : (
            <>
              <label className="flex items-center gap-2 text-sm text-foreground">
                <input type="checkbox" checked={sure} onChange={(event) => setSure(event.target.checked)} className="size-4 accent-current" />
                {t('diag.sure')}
              </label>
              <p className="text-xs text-muted-foreground">{t('diag.sureHint')}</p>
            </>
          )}
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="outline" onClick={() => goTo(index - 1)} disabled={index === 0}>
              {t('diag.back')}
            </Button>
            {reviewing ? (
              <Button onClick={() => goTo(index + 1)} disabled={index >= session.questions.length - 1}>
                {t('diag.next')}
              </Button>
            ) : (
              <Button onClick={submit} disabled={choice === null || answer.isPending}>
                {answer.isPending ? t('diag.finishing') : t('diag.submit')}
              </Button>
            )}
          </div>
        </Card>
      </div>
    );
  }

  if (result.data !== null && result.data !== undefined) {
    const analysis = result.data.analysis;
    const courses = analysis.courses.filter((course) => course.asked > 0);
    return (
      <div className="mx-auto flex max-w-4xl flex-col gap-8">
        <header className="flex flex-col gap-2">
          <h1 className="font-heading text-h1 text-foreground">{t('diag.resultTitle')}</h1>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="primary">{t(LEVEL_KEY[analysis.overall.level])}</Badge>
            <span className="text-muted-foreground">{t('diag.accuracy', { correct: analysis.overall.correct, asked: analysis.overall.asked, pct: pct(analysis.overall.accuracy) })}</span>
          </div>
          <p className="text-sm text-muted-foreground">{t('diag.levelNote', { pct: pct(analysis.overall.confidence) })}</p>
        </header>

        {analysis.start_here === null ? null : (
          <Card padding="md" variant="bordered" className="flex flex-col gap-3">
            <p className="text-foreground">
              {t('diag.startHere', { lesson: courses.find((course) => course.course_id === analysis.start_here?.course_id)?.title ?? '' })}
            </p>
            <div className="flex flex-wrap gap-2">
              <Link to={`/app/lesson/${encodeURIComponent(analysis.start_here.lesson_id)}`} className={buttonClasses('primary')}>
                {t('diag.openLesson')}
              </Link>
              <Link to="/app/dossier" className={buttonClasses('secondary')}>
                {t('diag.toDossier')}
              </Link>
            </div>
          </Card>
        )}

        <section className="flex flex-col gap-3">
          <h2 className="font-heading text-h2 text-foreground">{t('diag.byCourse')}</h2>
          <ul className="grid gap-3 md:grid-cols-2">
            {courses.map((course) => (
              <li key={course.course_id}>
                <Card padding="sm" className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-foreground">{course.title}</span>
                    {course.unfamiliar ? (
                      <Badge variant="destructive">{t('diag.unfamiliar')}</Badge>
                    ) : course.level === null ? null : (
                      <Badge variant="outline">{t(LEVEL_KEY[course.level])}</Badge>
                    )}
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label={course.title} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct(course.score ?? 0)}>
                    <div className="h-full rounded-full bg-accent" style={{ width: `${pct(course.score ?? 0)}%` }} />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {t('diag.courseMeta', { asked: course.asked, skills: course.skills_asked })}
                    {course.dont_know === 0 ? null : ` · ${t('diag.dontKnowCount', { n: course.dont_know })}`}
                  </p>
                </Card>
              </li>
            ))}
          </ul>
        </section>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={begin} disabled={start.isPending}>
            {t('diag.retake')}
          </Button>
          <Link to="/app/dossier" className={buttonClasses('secondary')}>
            {t('diag.toDossier')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="font-heading text-h1 text-foreground">{t('diag.title')}</h1>
        <p className="text-muted-foreground">{t('diag.subtitle')}</p>
      </header>
      <Card padding="md" className="flex flex-col gap-3">
        <p className="leading-relaxed text-foreground">{t('diag.intro1')}</p>
        <p className="leading-relaxed text-foreground">{t('diag.intro2')}</p>
        <div className="flex flex-wrap gap-2">
          <Button onClick={begin} disabled={start.isPending}>
            {start.isPending ? t('diag.finishing') : t('diag.start')}
          </Button>
          <Link to="/app/dossier" className={buttonClasses('outline')}>
            {t('diag.toDossier')}
          </Link>
        </div>
      </Card>
    </div>
  );
}
