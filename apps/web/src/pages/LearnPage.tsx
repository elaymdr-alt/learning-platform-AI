import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import { Badge } from '../components/Badge.js';
import { Button, buttonClasses } from '../components/Button.js';
import { EmptyState } from '../components/EmptyState.js';
import { ErrorBanner } from '../components/ErrorBanner.js';
import { ExplanationView, WorkedExampleView } from '../components/ExplanationView.js';
import { FeedbackPanel } from '../components/FeedbackPanel.js';
import { QuestionView } from '../components/QuestionView.js';
import { Spinner } from '../components/Spinner.js';
import { VideoHelp } from '../components/VideoHelp.js';
import { useI18n } from '../lib/i18n/index.js';
import { useNextStepMutation, useSubmitAnswerMutation } from '../lib/queries.js';

const PLACEMENT_ACTIONS = new Set(['assessment', 'diagnose', 'request_evidence']);
const PLACEMENT_TARGET = 10;

/**
 * One learning session for one domain.
 *
 * A small state machine driven by the server: `next-step` says what to show
 * (material, a question, or "unavailable"); a question's answer produces
 * feedback; "Next" asks the server again. The page never decides what the
 * learner studies, scores an answer, or counts progress.
 */
export function LearnPage(): React.JSX.Element {
  const { t, label } = useI18n();
  const { domain } = useParams<{ domain: string }>();
  const next = useNextStepMutation();
  const submit = useSubmitAnswerMutation();
  const started = useRef<string | undefined>(undefined);
  const [placementDone, setPlacementDone] = useState(0);
  const [placementEnded, setPlacementEnded] = useState(false);

  const load = (): void => {
    if (submit.data !== undefined && PLACEMENT_ACTIONS.has(next.data?.decision.action_type ?? '')) {
      setPlacementDone((n) => n + 1);
    }
    submit.reset();
    next.mutate(domain);
  };

  useEffect(() => {
    if (domain === undefined || started.current === domain) return;
    started.current = domain;
    next.mutate(domain);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [domain]);

  const step = next.data;
  const inPlacement = PLACEMENT_ACTIONS.has(step?.decision.action_type ?? '');
  useEffect(() => {
    if (!inPlacement && placementDone > 0 && step !== undefined) setPlacementEnded(true);
  }, [inPlacement, placementDone, step]);
  const presentation = step?.presentation;
  const activityId = step?.activity?.activity_id;
  const skillId = step?.activity?.teaches_skill_id ?? step?.activity?.context.skill_id;
  const back = (
    <Link to="/app/explore" className={buttonClasses('secondary')}>
      {t('learn.backToExplore')}
    </Link>
  );

  let body: React.JSX.Element;
  if (next.isError || submit.isError) {
    body = <ErrorBanner message={t('learn.error')} retryable onRetry={submit.isError ? () => submit.reset() : load} />;
  } else if (presentation === undefined) {
    body = <Spinner label={t('learn.loading')} />;
  } else if (presentation.kind === 'unavailable') {
    // Finishing a domain is the moment to go deeper, not to stop: offer a professional recap.
    const recap = (
      <div className="flex flex-wrap gap-2">
        <Link
          to={`/app/tutor?mode=chat&prompt=${encodeURIComponent(t('learn.recapPrompt', { domain: label('domain', domain ?? '') }))}`}
          className={buttonClasses('primary')}
        >
          {t('learn.recap')}
        </Link>
        {back}
      </div>
    );
    body = <EmptyState title={t('learn.unavailable')} description={presentation.reason} action={recap} />;
  } else if (presentation.kind === 'question') {
    body = (
      <>
        {submit.data === undefined ? (
          <QuestionView
            presentation={presentation}
            onSubmit={(response) => {
              if (activityId !== undefined) submit.mutate({ activityId, response });
            }}
          />
        ) : (
          <>
            <FeedbackPanel result={submit.data} activityId={activityId} response={submit.variables?.response} />
            {submit.data.feedback.correctness === 'correct' && skillId !== undefined ? (
              <div className="flex flex-wrap gap-2">
                <Link to={`/app/deep/${encodeURIComponent(skillId)}`} className={buttonClasses('primary')}>
                  {t('hook.pro')}
                </Link>
                <Link to={`/app/deep/${encodeURIComponent(skillId)}?layer=master`} className={buttonClasses('secondary')}>
                  {t('hook.master')}
                </Link>
              </div>
            ) : null}
            <div>
              <Button onClick={load}>{t('learn.next')}</Button>
            </div>
          </>
        )}
      </>
    );
  } else {
    body = (
      <>
        {presentation.kind === 'explanation' ? (
          <ExplanationView presentation={presentation} />
        ) : (
          <WorkedExampleView presentation={presentation} />
        )}
        <div>
          <Button onClick={load}>{t('learn.continue')}</Button>
        </div>
      </>
    );
  }

  const context = step?.activity?.context;
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-heading text-h2 text-foreground">{domain}</h1>
        {context?.unit_title ? <Badge>{context.unit_title}</Badge> : null}
      </div>
      {inPlacement ? (
        <div role="note" className="rounded-xl border border-border/50 bg-card p-4">
          <p className="font-heading text-h3 text-foreground">{t('placement.title')}</p>
          <p className="mt-1 text-sm text-muted-foreground">{t('placement.help')}</p>
          <p className="mt-2 text-sm text-foreground">
            {t('placement.progress', { done: placementDone, target: PLACEMENT_TARGET })}
          </p>
        </div>
      ) : null}
      {placementEnded && !inPlacement ? (
        <div role="note" className="rounded-xl border border-border/50 bg-card p-4">
          <p className="font-heading text-h3 text-foreground">{t('placement.summaryTitle')}</p>
          <p className="mt-1 text-sm text-muted-foreground">{t('placement.summaryBody')}</p>
          <Link to="/app/progress" className={`${buttonClasses('secondary')} mt-3`}>
            {t('placement.viewProgress')}
          </Link>
        </div>
      ) : null}
      {presentation !== undefined && presentation.kind !== 'unavailable' ? (
        <VideoHelp topic={`${label('domain', domain ?? '')} ${'title' in presentation ? presentation.title : ''}`.trim()} />
      ) : null}
      {next.isPending || submit.isPending ? <Spinner label={t('learn.loading')} /> : <div className="flex flex-col gap-5">{body}</div>}
    </div>
  );
}
