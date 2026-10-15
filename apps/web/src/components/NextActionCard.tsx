import { SparkleIcon } from '@phosphor-icons/react/Sparkle';

import { Button } from './Button.js';
import { useI18n } from '../lib/i18n/index.js';
import { Card } from './Card.js';
import { Spinner } from './Spinner.js';
import type { LearningDecision } from '../lib/queries.js';

/** `skl_prompt-engineering-prompt-anatomy` → `prompt anatomy`: readable without a lookup. */
function skillWords(skillId: string | null): string {
  if (skillId === null) return '';
  return skillId.replace(/^skl_/, '').split('-').slice(-2).join(' ');
}

const REASONS_FA: Record<string, string> = {
  goal_relevance: 'مرتبط با هدف یادگیری شما',
  estimated_learning_impact: 'بیشترین اثر روی یادگیری',
  prerequisite_blocking: 'پیش‌نیاز هنوز کامل نشده',
  prerequisite_unmet: 'پیش‌نیاز هنوز کامل نشده',
  high_uncertainty: 'هنوز شواهد کافی از سطح شما نیست',
  skill_gap: 'فاصله تا تسلط',
  low_confidence: 'اطمینان پایین از سطح شما',
  retention_decay: 'در حال فراموش شدن؛ وقت مرور است',
  repeated_failure: 'چند بار پشت‌سرهم اشتباه',
  regression: 'افت عملکرد اخیر',
  staleness: 'مدتی است تمرین نشده',
  goal_mismatch: 'خارج از هدف فعلی',
  policy_block: 'محدودیت سیاست آموزشی',
  policy_constraint: 'محدودیت سیاست آموزشی',
};

function reasonLabel(code: string, language: string): string {
  const fa = REASONS_FA[code.toLowerCase()];
  return language === 'fa' && fa !== undefined ? fa : code.toLowerCase().replace(/_/g, ' ');
}

function videoQueries(domain: string, skill: string): string[] {
  return [`آموزش ${domain} ${skill}`.trim(), `${domain} ${skill} آموزش فارسی`.trim()];
}

/**
 * The "what should I do next" panel, plus the reasons behind the choice.
 *
 * `rationale` is a list of *typed reasons*, each with a machine `code`, a signed
 * `contribution` and a human `detail` — so this renders one row per reason and
 * keeps the contribution visible. Showing only `detail` would present the engine
 * as an oracle; showing only `code` would be unreadable. The contribution sign
 * is the point: a `+0.31` against a `−0.12` is what makes a recommendation
 * arguable.
 */
export function NextActionCard({
  decision,
  onRequest,
  isPending,
  errorMessage,
}: {
  readonly decision: LearningDecision | undefined;
  readonly onRequest: () => void;
  readonly isPending: boolean;
  readonly errorMessage: string | undefined;
}): React.JSX.Element {
  const { t, rich, label, language } = useI18n();

  return (
    <Card className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-heading text-h3 text-foreground">{t('next.title')}</h3>
        {isPending && <Spinner size="sm" label={t('next.asking')} />}
      </div>

      {errorMessage !== undefined && (
        <p role="alert" className="mt-4 text-sm text-foreground">
          {errorMessage}
        </p>
      )}

      {decision === undefined ? (
        <p className="mt-3 text-sm text-muted-foreground">
          {t('next.none')}
        </p>
      ) : (
        <div className="mt-3 flex flex-1 flex-col">
          <p className="font-body text-body text-foreground">
            {rich('next.target', {
              action: <span className="font-medium">{label('action', decision.action_type)}</span>,
              domain: label('domain', decision.target_domain),
            })}
            {decision.target_skill_id === null ? '' : ` · ${skillWords(decision.target_skill_id)}`}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {t('next.confidence', { value: Math.round(decision.confidence * 100) })}
          </p>

          <ul className="mt-4 flex flex-col gap-1 border-t border-border pt-3">
            {decision.rationale.map((reason) => (
              <li key={reason.code} className="flex items-baseline justify-between gap-3 text-sm">
                <span className="text-foreground">{reasonLabel(reason.code, language)}</span>
                <span className="shrink-0 tabular-nums text-muted-foreground" dir="ltr">
                  {reason.contribution >= 0 ? '+' : ''}
                  {reason.contribution.toFixed(2)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4">
            <p className="text-sm font-medium text-foreground">{language === 'fa' ? 'ویدیوهای فارسی پیشنهادی (جست‌وجوی یوتیوب)' : 'Suggested videos (YouTube search)'}</p>
            <ul className="mt-2 flex flex-col gap-1">
              {videoQueries(label('domain', decision.target_domain), skillWords(decision.target_skill_id)).map((query) => (
                <li key={query}>
                  <a
                    href={`https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="text-sm text-accent underline-offset-4 hover:underline"
                  >
                    {query}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-border pt-4">
        <Button type="button" onClick={onRequest} isLoading={isPending}>
          <span className="inline-flex items-center gap-2">
            <SparkleIcon aria-hidden="true" weight="fill" className="size-4" />
            {decision === undefined ? t('next.recommend') : t('next.again')}
          </span>
        </Button>
      </div>
    </Card>
  );
}