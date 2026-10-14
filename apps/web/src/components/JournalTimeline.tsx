import { Card } from './Card.js';
import { useI18n } from '../lib/i18n/index.js';
import { formatDateLong } from '../lib/format.js';
import type { LearningDecision } from '../lib/queries.js';

/**
 * The decision journal: one entry per decision, newest first, each with the
 * server's machine-readable reasons so the learner can see why a step was
 * chosen. Display only — nothing is derived here.
 */
export function JournalTimeline({ decisions }: { readonly decisions: readonly LearningDecision[] }): React.JSX.Element {
  const { t, label, dateLocale } = useI18n();

  if (decisions.length === 0) {
    return <p className="text-sm text-muted-foreground">{t('progress.journalEmpty')}</p>;
  }

  return (
    <ol className="flex flex-col gap-3">
      {decisions.map((decision) => (
        <li key={decision.decision_id}>
          <Card>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-body text-body text-foreground">
                <span className="font-medium">{label('action', decision.action_type)}</span>
                {' · '}
                {label('domain', decision.target_domain)}
              </p>
              {decision.created_at === undefined ? null : (
                <time dateTime={decision.created_at} className="text-sm text-muted-foreground">
                  {formatDateLong(decision.created_at, dateLocale)}
                </time>
              )}
            </div>
            <ul className="mt-2 flex list-disc flex-col gap-1 ps-5">
              {decision.rationale.map((reason, index) => (
                <li key={index} className="text-sm text-muted-foreground">
                  {reason.detail}
                </li>
              ))}
            </ul>
          </Card>
        </li>
      ))}
    </ol>
  );
}
