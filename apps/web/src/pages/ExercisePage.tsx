import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import { Badge } from '../components/Badge.js';
import { Button, buttonClasses } from '../components/Button.js';
import { Card } from '../components/Card.js';
import { CodeEditor } from '../components/CodeEditor.js';
import { EmptyState } from '../components/EmptyState.js';
import { ErrorBanner } from '../components/ErrorBanner.js';
import { Spinner } from '../components/Spinner.js';
import { VideoHelp } from '../components/VideoHelp.js';
import { useI18n } from '../lib/i18n/index.js';
import { useExercisesQuery, useRunExerciseMutation } from '../lib/queries.js';
import { useOpenTeacher, useTeacherDetail } from '../lib/teacher.js';

const draftKey = (id: string): string => `novalearn-draft-${id}`;

function readDraft(id: string): string | null {
  try {
    return localStorage.getItem(draftKey(id));
  } catch {
    return null;
  }
}

function writeDraft(id: string, code: string): void {
  try {
    localStorage.setItem(draftKey(id), code);
  } catch {
    // the draft is a convenience only
  }
}

/**
 * One exercise: the task, the idea behind it, an editor that keeps your draft,
 * a real test run, hints one at a time, and the reference solution only after
 * you have tried.
 */
export function ExercisePage(): React.JSX.Element {
  const { t } = useI18n();
  const { id = '' } = useParams<{ id: string }>();
  const query = useExercisesQuery();
  const run = useRunExerciseMutation();
  const openTeacher = useOpenTeacher();
  const exercise = query.data?.exercises.find((e) => e.id === id);

  const [code, setCode] = useState('');
  const [hints, setHints] = useState(0);
  const [showConcept, setShowConcept] = useState(false);
  const [showSolution, setShowSolution] = useState(false);

  // On an exercise page the teacher gets the task *and* the code, so "why does this fail?"
  // is answerable without pasting anything (§1.2.1).
  useTeacherDetail(exercise === undefined ? {} : { exercise_id: exercise.id, exercise_title: exercise.title, code });

  useEffect(() => {
    if (exercise !== undefined) setCode(readDraft(exercise.id) ?? exercise.starter);
    setHints(0);
    setShowSolution(false);
    run.reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exercise?.id]);

  if (query.isError) return <ErrorBanner message={t('practice.error')} retryable onRetry={() => void query.refetch()} />;
  if (query.data === undefined) return <Spinner label={t('learn.loading')} />;
  if (exercise === undefined) {
    const back = (
      <Link to="/app/practice" className={buttonClasses('secondary')}>
        {t('exercise.back')}
      </Link>
    );
    return <EmptyState title={t('exercise.notFound')} description="" action={back} />;
  }

  const update = (next: string): void => {
    setCode(next);
    writeDraft(exercise.id, next);
  };
  const result = run.data;
  const solution = result?.solution ?? exercise.solution;
  const passedCount = result?.results.filter((r) => r.passed).length ?? 0;

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/app/practice" className="text-sm text-muted-foreground hover:text-foreground">
          {t('exercise.back')}
        </Link>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => openTeacher({ exercise_id: exercise.id, exercise_title: exercise.title, code })}
        >
          {t('exercise.askTutor')}
        </Button>
      </div>

      <header className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="font-heading text-h1 text-foreground">{exercise.title}</h1>
          <Badge variant="outline">{t('practice.level', { level: exercise.level })}</Badge>
          {exercise.solved ? <Badge variant="primary">{t('practice.solved')}</Badge> : null}
        </div>
        <p className="leading-relaxed text-foreground">{exercise.description}</p>
      </header>

      <Card padding="md">
        <button type="button" className="font-medium text-accent" onClick={() => setShowConcept((v) => !v)} aria-expanded={showConcept}>
          {t('exercise.concept')}
        </button>
        {showConcept ? <p className="mt-2 leading-relaxed text-foreground">{exercise.concept}</p> : null}
      </Card>

      <VideoHelp topic={exercise.title} />

      <CodeEditor label={t('exercise.code')} value={code} onChange={update} />

      <div className="flex flex-wrap gap-2">
        <Button type="button" onClick={() => run.mutate({ exerciseId: exercise.id, code })} isLoading={run.isPending}>
          {t('exercise.run')}
        </Button>
        <Button type="button" variant="secondary" onClick={() => setHints((n) => n + 1)} disabled={hints >= exercise.hints.length}>
          {t('exercise.hint')}
        </Button>
        <Button type="button" variant="ghost" onClick={() => update(exercise.starter)}>
          {t('exercise.reset')}
        </Button>
      </div>

      {hints > 0 ? (
        <ol className="flex list-decimal flex-col gap-1 ps-5 text-foreground">
          {exercise.hints.slice(0, hints).map((hint) => (
            <li key={hint}>{hint}</li>
          ))}
        </ol>
      ) : null}

      {run.isError ? <ErrorBanner message={t('learn.error')} /> : null}

      {result === undefined ? null : (
        <Card padding="md">
          <div role="status" className="flex flex-col gap-3">
            {result.timed_out ? (
              <p className="text-foreground">{t('exercise.timedOut')}</p>
            ) : result.compile_error !== null ? (
              <div>
                <p className="font-medium text-foreground">{t('exercise.compileError')}</p>
                <pre dir="ltr" className="mt-2 overflow-x-auto whitespace-pre-wrap font-mono text-sm text-muted-foreground">{result.compile_error}</pre>
              </div>
            ) : (
              <p className={result.passed ? 'font-medium text-accent' : 'font-medium text-foreground'}>
                {result.passed ? t('exercise.passed') : t('exercise.failed', { passed: passedCount, total: result.results.length })}
              </p>
            )}
            {result.results.length > 0 ? (
              <ul className="flex flex-col gap-1">
                {result.results.map((r) => (
                  <li key={r.name} className="text-sm text-foreground">
                    <span aria-hidden="true">{r.passed ? '✓' : '✗'}</span> {r.name}
                    {r.error === undefined ? null : (
                      <span dir="ltr" className="ms-2 font-mono text-xs text-muted-foreground">{r.error}</span>
                    )}
                  </li>
                ))}
              </ul>
            ) : null}
            {result.stdout.length > 0 ? (
              <div>
                <p className="text-sm text-muted-foreground">{t('exercise.output')}</p>
                <pre dir="ltr" className="mt-1 overflow-x-auto font-mono text-sm text-foreground">{result.stdout}</pre>
              </div>
            ) : null}
          </div>
        </Card>
      )}

      {solution !== null ? (
        <Card padding="md">
          <button type="button" className="font-medium text-accent" onClick={() => setShowSolution((v) => !v)} aria-expanded={showSolution}>
            {t('exercise.solution')}
          </button>
          {showSolution ? (
            <>
              <p className="mt-2 text-sm text-muted-foreground">{t('exercise.solutionNote')}</p>
              <pre dir="ltr" className="mt-2 overflow-x-auto rounded-xl bg-muted p-4 font-mono text-sm text-foreground">{solution}</pre>
            </>
          ) : null}
        </Card>
      ) : null}
    </div>
  );
}
