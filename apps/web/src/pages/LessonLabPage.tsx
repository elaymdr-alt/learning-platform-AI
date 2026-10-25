import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import { Badge } from '../components/Badge.js';
import { Button, buttonClasses } from '../components/Button.js';
import { Card } from '../components/Card.js';
import { CodeEditor } from '../components/CodeEditor.js';
import { EmptyState } from '../components/EmptyState.js';
import { ErrorBanner } from '../components/ErrorBanner.js';
import { Spinner } from '../components/Spinner.js';
import { useI18n } from '../lib/i18n/index.js';
import { useLabQuery, useRestartLabMutation, useSubmitLabMutation, type LabView } from '../lib/queries.js';

/**
 * The lab of one lesson: a short intro, a worked example, then one task at a time. The judge's verdict
 * (or, when no model is reachable, the plain test result with an explicit notice) comes back after each answer.
 */
export function LessonLabPage(): React.JSX.Element {
  const { t } = useI18n();
  const { lessonId = '' } = useParams<{ lessonId: string }>();
  const query = useLabQuery(lessonId);
  const submit = useSubmitLabMutation(lessonId);
  const restart = useRestartLabMutation(lessonId);
  const [answer, setAnswer] = useState('');
  const [hints, setHints] = useState(0);

  const back = (
    <Link to={`/app/lesson/${encodeURIComponent(lessonId)}`} className={buttonClasses('secondary')}>
      {t('lab.back')}
    </Link>
  );
  if (query.isLoading) return <Spinner label={t('learn.loading')} />;
  if (query.isError || query.data === undefined) return <EmptyState title={t('lab.notFound')} description="" action={back} />;
  const lab: LabView = query.data;
  const task = lab.task;

  const textual = task.kind !== 'code';
  const current = textual || answer !== '' ? answer : (task.starter ?? '');
  const send = (): void => submit.mutate(current, { onSuccess: () => { setAnswer(''); setHints(0); } });

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to={`/app/lesson/${encodeURIComponent(lessonId)}`} className="text-sm text-muted-foreground hover:text-foreground">
          {t('lab.back')}
        </Link>
        <Badge variant="outline">{t('lab.attempt', { n: Math.min(lab.attempt + 1, lab.max_attempts), max: lab.max_attempts })}</Badge>
      </div>

      <p className="leading-relaxed text-foreground">{lab.intro}</p>

      <Card padding="md">
        <h2 className="font-heading text-h2 text-foreground">{t('lab.example')}: {lab.worked_example.title}</h2>
        <p className="mt-2 leading-relaxed text-foreground">{lab.worked_example.body}</p>
        {lab.worked_example.code === undefined ? null : (
          <pre dir="ltr" className="mt-2 overflow-x-auto rounded-xl bg-muted p-4 font-mono text-sm text-foreground">{lab.worked_example.code.code}</pre>
        )}
      </Card>

      <Card padding="md">
        <h2 className="font-heading text-h2 text-foreground">{t('lab.task')}</h2>
        <p className="mt-2 leading-relaxed text-foreground">{task.prompt}</p>
        {task.items === null ? null : <p dir="auto" className="mt-2 text-sm text-muted-foreground">{task.items.join(' ، ')}</p>}
      </Card>

      {lab.status === 'active' ? (
        <>
          {textual ? (
            <div className="flex flex-col gap-2">
              <label htmlFor="lab-answer" className="text-sm font-medium text-foreground">{t('lab.answer')}</label>
              {task.kind === 'ordering' ? <p className="text-sm text-muted-foreground">{t('lab.answerHelp')}</p> : null}
              <textarea
                id="lab-answer"
                dir="auto"
                rows={5}
                value={answer}
                onChange={(event) => setAnswer(event.target.value)}
                className="w-full resize-y rounded-xl border border-border bg-muted p-4 leading-relaxed text-foreground focus-visible:outline-2 focus-visible:outline-offset-2"
              />
            </div>
          ) : (
            <CodeEditor label={t('lab.answer')} value={current} onChange={setAnswer} />
          )}
          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={send} isLoading={submit.isPending} disabled={current.trim() === ''}>
              {t('lab.submit')}
            </Button>
            <Button type="button" variant="secondary" onClick={() => setHints((n) => n + 1)} disabled={hints >= task.hints.length}>
              {t('lab.hint')}
            </Button>
          </div>
          {hints > 0 ? (
            <ol className="flex list-decimal flex-col gap-1 ps-5 text-foreground">
              {task.hints.slice(0, hints).map((hint) => (
                <li key={hint}>{hint}</li>
              ))}
            </ol>
          ) : null}
        </>
      ) : null}

      {submit.isError ? <ErrorBanner message={t('lab.error')} /> : null}

      {lab.last_verdict === null ? null : (
        <Card padding="md">
          <div role="status" className="flex flex-col gap-2">
            <h2 className="font-heading text-h2 text-foreground">{t('lab.feedback')}</h2>
            {lab.last_verdict.notice === null ? null : <p className="text-sm text-muted-foreground">{lab.last_verdict.notice}</p>}
            <p className="leading-relaxed text-foreground">{lab.last_verdict.feedback}</p>
            {lab.last_verdict.strengths.length > 0 ? (
              <div>
                <p className="text-sm font-medium text-foreground">{t('lab.strengths')}</p>
                <ul className="list-disc ps-5 text-foreground">{lab.last_verdict.strengths.map((s) => <li key={s}>{s}</li>)}</ul>
              </div>
            ) : null}
            {lab.last_verdict.gaps.length > 0 ? (
              <div>
                <p className="text-sm font-medium text-foreground">{t('lab.gaps')}</p>
                <ul className="list-disc ps-5 text-foreground">{lab.last_verdict.gaps.map((g) => <li key={g}>{g}</li>)}</ul>
              </div>
            ) : null}
            {lab.last_verdict.hint === '' || lab.status !== 'active' ? null : <p className="text-foreground">{lab.last_verdict.hint}</p>}
          </div>
        </Card>
      )}

      {lab.status === 'done' ? <p className="font-medium text-accent">{t('lab.done')}</p> : null}
      {lab.review_hint === null ? null : <p className="text-foreground">{lab.review_hint}</p>}
      {lab.solution === null ? null : (
        <Card padding="md">
          <h2 className="font-heading text-h2 text-foreground">{t('lab.solution')}</h2>
          <pre dir="auto" className="mt-2 overflow-x-auto whitespace-pre-wrap rounded-xl bg-muted p-4 font-mono text-sm text-foreground">{lab.solution}</pre>
        </Card>
      )}
      {lab.status === 'active' ? null : (
        <div className="flex flex-wrap gap-2">
          {back}
          <Button type="button" variant="secondary" onClick={() => restart.mutate()} isLoading={restart.isPending}>
            {t('lab.restart')}
          </Button>
        </div>
      )}
    </div>
  );
}
