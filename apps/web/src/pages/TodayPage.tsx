import { Link } from 'react-router-dom';

import { AcademyPlanCard } from '../components/AcademyPlanCard.js';
import { Badge } from '../components/Badge.js';
import { buttonClasses } from '../components/Button.js';
import { Card } from '../components/Card.js';
import { ErrorBanner } from '../components/ErrorBanner.js';
import { MentorStrip } from '../components/MentorStrip.js';
import { Spinner } from '../components/Spinner.js';
import { StudyTimer } from '../components/StudyTimer.js';
import { useI18n, type MessageKey } from '../lib/i18n/index.js';
import { useAcademyPlanQuery, useLogStudyMutation, useTodayQuery, type TodayBlock } from '../lib/queries.js';

const TITLES: Record<TodayBlock['kind'], MessageKey> = {
  review: 'today.block.review',
  lesson: 'today.block.lesson',
  practice: 'today.block.practice',
  explain: 'today.block.explain',
  reflect: 'today.block.reflect',
};

/** Where each block's Start button leads, or `null` when there is nothing to do. */
function hrefOf(block: TodayBlock): string | null {
  switch (block.kind) {
    case 'review':
      return block.reviews[0] === undefined ? null : `/app/learn/${block.reviews[0].domain_slug}`;
    case 'lesson':
      return `/app/learn/${block.domain_slug}`;
    case 'practice':
      return block.exercise_id === null ? null : `/app/practice/${block.exercise_id}`;
    case 'explain':
      return `/app/tutor?mode=explain&skill=${encodeURIComponent(block.skill_id)}&label=${encodeURIComponent(block.skill_label)}`;
    case 'reflect':
      return '/app/tutor?mode=chat';
  }
}

function BlockBody({ block }: { readonly block: TodayBlock }): React.JSX.Element | null {
  const { t, label } = useI18n();
  switch (block.kind) {
    case 'review':
      return block.reviews.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t('today.block.reviewNone')}</p>
      ) : (
        <ul className="flex flex-wrap gap-2">
          {block.reviews.map((r) => (
            <li key={r.skill_id}>
              <Badge>{r.label}</Badge>
            </li>
          ))}
        </ul>
      );
    case 'lesson':
      return <p className="text-sm text-foreground">{label('domain', block.domain_slug)}</p>;
    case 'practice':
      return (
        <p className="text-sm text-foreground">{block.exercise_title ?? t('today.block.practiceDone')}</p>
      );
    case 'explain':
      return <p className="text-sm text-foreground">{block.skill_label}</p>;
    case 'reflect':
      return <p className="text-sm text-muted-foreground">{t('today.block.reflectBody')}</p>;
  }
}

/**
 * The daily home: one two-hour plan built by the server from evidence (reviews due,
 * the next lesson, the next unsolved exercise, the weakest skill to explain), a
 * focus timer, and visible progress toward today's goal.
 */
export function TodayPage(): React.JSX.Element {
  const { t } = useI18n();
  const plan = useTodayQuery();
  const academy = useAcademyPlanQuery();
  const log = useLogStudyMutation();

  if (plan.isError) {
    return <ErrorBanner message={t('today.error')} retryable onRetry={() => void plan.refetch()} />;
  }
  if (plan.data === undefined) return <Spinner label={t('learn.loading')} />;

  const { minutes_today: done, goal_minutes: goal, streak_days: streak, blocks } = plan.data;
  const percent = Math.min(Math.round((done / goal) * 100), 100);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-h1 text-foreground">{t('today.title')}</h1>
          <p className="mt-1 text-muted-foreground">{t('today.subtitle')}</p>
        </div>
        {streak > 0 ? <Badge variant="primary">{t('today.streak', { days: streak })}</Badge> : null}
      </header>

      <MentorStrip />

      <div>
        <div className="flex justify-between text-sm text-foreground">
          <span>{t('today.progress', { done, goal })}</span>
          {done >= goal ? <span className="text-accent">{t('today.goalReached')}</span> : null}
        </div>
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          aria-label={t('today.progress', { done, goal })}
          className="mt-2 h-2 overflow-hidden rounded-full bg-muted"
        >
          <div className="h-full rounded-full bg-accent transition-all duration-500" style={{ width: `${percent}%` }} />
        </div>
      </div>

      {/* The academy plan: chosen from mastery evidence and the learner profile. Absent until it loads. */}
      {academy.data !== undefined && Array.isArray(academy.data.plan) ? <AcademyPlanCard data={academy.data} /> : null}

      <StudyTimer onSave={(minutes) => log.mutate(minutes)} saving={log.isPending} />

      <ol className="flex flex-col gap-3">
        {blocks.map((block, index) => {
          const href = hrefOf(block);
          return (
            <li key={block.kind}>
              <Card padding="md">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex min-w-0 flex-col gap-1">
                    <p className="font-heading text-h3 text-foreground">
                      {index + 1}. {t(TITLES[block.kind])}
                      <span className="ms-2 text-sm font-normal text-muted-foreground">
                        {t('today.minutes', { minutes: block.minutes })}
                      </span>
                    </p>
                    <BlockBody block={block} />
                  </div>
                  {href === null ? null : (
                    <Link to={href} className={buttonClasses('secondary')}>
                      {t('today.start')}
                    </Link>
                  )}
                </div>
              </Card>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
