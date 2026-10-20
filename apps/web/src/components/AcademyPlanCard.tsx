import { Link } from 'react-router-dom';

import { buttonClasses } from './Button.js';
import { Badge } from './Badge.js';
import { Card } from './Card.js';
import { useI18n, type MessageKey } from '../lib/i18n/index.js';
import type { AcademyPlan, PlanAction } from '../lib/queries.js';

/** Where an action leads: a lesson (its quiz is at the end), a lab, or the course page. */
export function hrefOfAction(action: PlanAction): string {
  if (action.exercise_id !== undefined) return `/app/practice/${encodeURIComponent(action.exercise_id)}`;
  if (action.lesson_id !== undefined) return `/app/lesson/${encodeURIComponent(action.lesson_id)}`;
  return `/app/courses/${encodeURIComponent(action.course_id)}`;
}

const KIND: Record<PlanAction['kind'], MessageKey> = {
  lesson: 'plan.kind.lesson',
  lab: 'plan.kind.lab',
  check: 'plan.kind.check',
  review: 'plan.kind.review',
  repair: 'plan.kind.repair',
  quick_check: 'plan.kind.quick_check',
};

const REASON: Record<string, MessageKey> = {
  weak_gap: 'plan.reason.weak_gap',
  fading: 'plan.reason.fading',
  next_lesson: 'plan.reason.next_lesson',
  practice: 'plan.reason.practice',
  not_yet_proven: 'plan.reason.not_yet_proven',
  placed_inferred: 'plan.reason.placed_inferred',
};

/** Today's academy plan: what to do now and why, each with one click to start. */
export function AcademyPlanCard({ data }: { readonly data: AcademyPlan }): React.JSX.Element {
  const { t } = useI18n();
  return (
    <Card padding="md" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="font-heading text-h3 text-foreground">{t('plan.title')}</h2>
          <p className="text-sm text-muted-foreground">{t('plan.subtitle')}</p>
        </div>
        <Badge>{t('plan.total', { n: String(data.planned_minutes) })}</Badge>
      </div>
      {data.plan.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t('plan.empty')}</p>
      ) : (
        <ol className="flex flex-col gap-3">
          {data.plan.map((action, i) => {
            const reason = REASON[action.reason];
            return (
              <li key={`${action.kind}-${action.skill_id}-${action.lesson_id ?? action.exercise_id ?? i}`} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/50 p-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={action.kind === 'repair' ? 'destructive' : 'outline'}>{t(KIND[action.kind])}</Badge>
                    <span className="text-xs text-muted-foreground">{t('plan.minutes', { n: String(action.minutes) })}</span>
                  </div>
                  <p className="mt-1 font-medium text-foreground">{action.title}</p>
                  <p className="text-xs text-muted-foreground">{action.course_title}</p>
                  {reason === undefined ? null : <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{t(reason)}</p>}
                </div>
                <Link to={hrefOfAction(action)} className={buttonClasses('primary', 'sm')}>
                  {t('plan.start')}
                </Link>
              </li>
            );
          })}
        </ol>
      )}
      <Link to="/app/roadmap" className={buttonClasses('ghost', 'sm')}>
        {t('plan.roadmap')}
      </Link>
    </Card>
  );
}
