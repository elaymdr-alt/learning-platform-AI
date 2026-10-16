import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';

import { buttonClasses } from '../components/Button.js';
import { Card } from '../components/Card.js';
import { EmptyState } from '../components/EmptyState.js';
import { ErrorBanner } from '../components/ErrorBanner.js';
import { Spinner } from '../components/Spinner.js';
import { VideoHelp } from '../components/VideoHelp.js';
import { useI18n } from '../lib/i18n/index.js';
import { useDeepAnswerMutation, useDeepLessonQuery, type DeepQuestion } from '../lib/queries.js';

type Layer = 'pro' | 'master';

/** One scenario question: click an option, the server scores it and explains why. */
function Choice({ skillId, layer, index, question }: { readonly skillId: string; readonly layer: Layer; readonly index: number; readonly question: DeepQuestion }) {
  const answer = useDeepAnswerMutation(skillId);
  const result = answer.data;
  return (
    <Card padding="md">
      <p className="leading-relaxed text-foreground">{question.prompt}</p>
      <div className="mt-3 flex flex-col gap-2">
        {question.options.map((option, choice) => {
          const chosen = answer.variables?.choice === choice;
          const state =
            result === undefined ? '' : choice === result.answer_index ? 'border-accent bg-muted' : chosen ? 'opacity-60' : 'opacity-80';
          return (
            <button
              key={choice}
              type="button"
              disabled={result !== undefined || answer.isPending}
              onClick={() => answer.mutate({ layer, index, choice })}
              className={`min-h-11 rounded-xl border border-border/50 px-4 py-2 text-start text-foreground transition-colors duration-200 hover:bg-muted ${state}`}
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

function List({ title, items }: { readonly title: string; readonly items: readonly string[] }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="font-heading text-h3 text-foreground">{title}</h2>
      <ul className="flex list-disc flex-col gap-2 ps-5 leading-relaxed text-foreground">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}

/**
 * The professional and mastery layers of a lesson. Every layer ends with a hook to the next
 * one, and mastery hooks into the next lesson, so the chain never just stops.
 */
export function DeepPage(): React.JSX.Element {
  const { t } = useI18n();
  const { skill = '' } = useParams<{ skill: string }>();
  const [params] = useSearchParams();
  const layer: Layer = params.get('layer') === 'master' ? 'master' : 'pro';
  const query = useDeepLessonQuery(skill);
  const [copied, setCopied] = useState(false);

  if (query.isError) return <ErrorBanner message={t('learn.error')} retryable onRetry={() => void query.refetch()} />;
  if (query.data === undefined) return <Spinner label={t('learn.loading')} />;
  const lesson = query.data;
  if (!lesson.available || lesson.pro === null || lesson.master === null) {
    return <EmptyState title={t('deep.notReady')} description={t('deep.notReadyBody')} />;
  }
  const pro = lesson.pro;
  const master = lesson.master;
  const next = lesson.next;

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <p className="text-sm text-muted-foreground">
        {lesson.label} · {layer === 'pro' ? t('deep.layer.pro') : t('deep.layer.master')}
      </p>

      {layer === 'pro' ? (
        <>
          <h1 className="font-heading text-h1 text-foreground">{pro.title}</h1>
          <p className="whitespace-pre-line leading-loose text-foreground">{pro.explanation}</p>
          <List title={t('deep.techniques')} items={pro.techniques} />
          <section className="flex flex-col gap-2">
            <h2 className="font-heading text-h3 text-foreground">{t('deep.example')}</h2>
            <pre dir="auto" className="overflow-x-auto whitespace-pre-wrap rounded-xl bg-muted p-4 font-mono text-sm leading-relaxed text-foreground">{pro.example}</pre>
          </section>
          <List title={t('deep.pitfalls')} items={pro.pitfalls} />
          <VideoHelp topic={pro.title} />
          <h2 className="font-heading text-h2 text-foreground">{t('deep.check')}</h2>
          {pro.questions.map((q, i) => (
            <Choice key={`pro-${i}`} skillId={skill} layer="pro" index={i} question={q} />
          ))}
          <Card padding="md" variant="bordered">
            <p className="leading-relaxed text-foreground">{master.hook}</p>
            <Link to={`/app/deep/${encodeURIComponent(skill)}?layer=master`} className={`${buttonClasses('primary')} mt-3`}>
              {t('deep.goMaster')}
            </Link>
          </Card>
        </>
      ) : (
        <>
          <h1 className="font-heading text-h1 text-foreground">{master.title}</h1>
          <p className="leading-loose text-foreground">{master.goal}</p>
          <List title={t('deep.steps')} items={master.steps} />
          <section className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-heading text-h3 text-foreground">{t('deep.template')}</h2>
              <button
                type="button"
                className="text-sm text-accent"
                onClick={() => {
                  void navigator.clipboard?.writeText(master.template);
                  setCopied(true);
                }}
              >
                {copied ? t('deep.copied') : t('deep.copy')}
              </button>
            </div>
            <pre dir="auto" className="overflow-x-auto whitespace-pre-wrap rounded-xl bg-muted p-4 font-mono text-sm leading-relaxed text-foreground">{master.template}</pre>
          </section>
          <h2 className="font-heading text-h2 text-foreground">{t('deep.check')}</h2>
          {master.questions.map((q, i) => (
            <Choice key={`master-${i}`} skillId={skill} layer="master" index={i} question={q} />
          ))}
          {next === null ? null : (
            <Card padding="md" variant="bordered">
              <p className="leading-relaxed text-foreground">{next.hook ?? t('deep.nextDefault', { lesson: next.label })}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Link to={`/app/deep/${encodeURIComponent(next.skill_id)}`} className={buttonClasses('primary')}>
                  {t('deep.goNext', { lesson: next.label })}
                </Link>
                <Link to={`/app/learn/${next.domain_slug}`} className={buttonClasses('secondary')}>
                  {t('deep.goBasics')}
                </Link>
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
