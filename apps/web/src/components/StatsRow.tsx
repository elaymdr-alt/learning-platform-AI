import { useI18n } from '../lib/i18n/index.js';
import { Card } from './Card.js';
import type { DomainState } from '../lib/queries.js';

/** One KPI tile: a label, a number, and a caption that says what it measures. */
interface StatProps {
  readonly label: string;
  readonly value: string;
  readonly caption: string;
}

function Stat({ label, value, caption }: StatProps): React.JSX.Element {
  return (
    <Card>
      {/* The figure's `aria-label` reads label and value as one announcement —
          "Domains in progress: 3" — instead of an orphan number followed by an
          unexplained caption. `role="group"` is what makes the label the
          figure's accessible name rather than its contents. */}
      <figure role="group" aria-label={`${label}: ${value}`} className="flex flex-col gap-1">
        <div className="font-body text-small text-muted-foreground">{label}</div>
        <div className="font-heading text-h2 tabular-nums text-foreground">{value}</div>
        <figcaption className="font-body text-small text-muted-foreground">{caption}</figcaption>
      </figure>
    </Card>
  );
}

/** Unit-interval double → `55%`, clamped the way MasteryCard clamps. */
function percent(value: number): number {
  return Math.round(Math.min(Math.max(value, 0), 1) * 100);
}

/** Mean of a numeric list; `0` for an empty list rather than `NaN`. */
function mean(values: readonly number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((total, value) => total + value, 0) / values.length;
}

/**
 * The dashboard's KPI row: four numbers derived entirely from learner state
 * that has already been fetched — no new requests, because a stat that costs a
 * round-trip of its own would be a second failure mode for data the page
 * already holds.
 *
 * `evidenceCount` comes from the evidence feed rather than the state record on
 * purpose: the feed is the raw count of submitted records, while the state's
 * per-skill counts only cover observations that rolled into a skill. The two
 * legitimately differ, and this tile promises the feed's number.
 */
export function StatsRow({
  domains,
  evidenceCount,
}: {
  readonly domains: readonly DomainState[];
  readonly evidenceCount: number | undefined;
}): React.JSX.Element {
  const { t } = useI18n();
  const mastery = mean(domains.map((domain) => domain.mastery_projection));
  const confidence = mean(domains.map((domain) => domain.confidence_projection));

  return (
    <section aria-label={t('stats.aria')} className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      <Stat
        label={t('stats.domains.label')}
        value={String(domains.length)}
        caption={domains.length === 1 ? t('stats.domains.captionOne') : t('stats.domains.captionMany')}
      />
      <Stat
        label={t('stats.mastery.label')}
        value={`${percent(mastery)}%`}
        caption={t('stats.mastery.caption')}
      />
      <Stat
        label={t('stats.confidence.label')}
        value={`${percent(confidence)}%`}
        caption={t('stats.confidence.caption')}
      />
      <Stat
        label={t('stats.evidence.label')}
        value={evidenceCount === undefined ? '—' : String(evidenceCount)}
        caption={t('stats.evidence.caption')}
      />
    </section>
  );
}
