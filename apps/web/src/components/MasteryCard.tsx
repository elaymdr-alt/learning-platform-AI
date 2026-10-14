import type { CSSProperties } from 'react';

import { Link } from 'react-router-dom';

import { buttonClasses } from './Button.js';
import { Card } from '../components/Card.js';
import { useI18n } from '../lib/i18n/index.js';
import type { DomainState } from '../lib/queries.js';

/** Mastery and confidence are unit-interval doubles; clamp before rendering. */
function percent(value: number): number {
  return Math.round(Math.min(Math.max(value, 0), 1) * 100);
}

/**
 * A labelled meter.
 *
 * Uses the native `progressbar` role so the value is announced, rather than a
 * div whose fill width happens to look like a bar. Gold (`bg-accent`) for the
 * fill: it is the one saturated accent in the system, and this is the one
 * element on the card that earns it.
 */
function Meter({ label, value }: { readonly label: string; readonly value: number }): React.JSX.Element {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      aria-valuetext={`${value}%`}
      className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
    >
      <div className="h-full rounded-full bg-accent transition-[width] duration-300" style={{ width: `${value}%` }} />
    </div>
  );
}

/**
 * One domain's standing, read straight from learner state.
 *
 * The numbers shown are the server's `mastery_projection` and
 * `confidence_projection`, never a value recomputed in the browser. Showing
 * both matters: mastery is what the learner has earned, confidence is how much
 * evidence stands behind it, and a learner at 70% mastery on 4 observations is
 * in a different place from one at 70% on 40.
 */
interface MasteryCardProps {
  readonly domain: DomainState;
  /**
   * Forwarded to the underlying `Card`. `DashboardPage` renders a grid of these
   * and staggers the entrance per row, which is only expressible from the
   * caller — hence a passthrough rather than a hard-coded animation here.
   */
  readonly className?: string;
  /** Same reason as `className`: `style` carries the stagger's `animationDelay`. */
  readonly style?: CSSProperties;
}

export function MasteryCard({ domain, className, style }: MasteryCardProps): React.JSX.Element {
  const { t, label } = useI18n();
  const skills = Object.entries(domain.skills);

  return (
    <Card className={className} style={style}>
      <h3 className="font-heading text-h3 text-foreground">{label('domain', domain.domain_slug)}</h3>
      <Link to={`/app/learn/${domain.domain_slug}`} className={`${buttonClasses('secondary')} mt-3`}>
        {t('explore.continue')}
      </Link>

      <dl className="mt-4 space-y-4">
        {(
          [
            [t('metric.mastery'), percent(domain.mastery_projection)],
            [t('metric.confidence'), percent(domain.confidence_projection)],
          ] as const
        ).map(([metric, value]) => (
          <div key={metric}>
            <dt className="flex items-baseline justify-between text-sm text-muted-foreground">
              <span>{metric}</span>
              <span className="font-body tabular-nums text-foreground">{value}%</span>
            </dt>
            <dd className="mt-2">
              <Meter label={metric} value={value} />
            </dd>
          </div>
        ))}
      </dl>

      {skills.length === 0 ? (
        <p className="mt-5 text-sm text-muted-foreground">{t('masteryCard.noSkills')}</p>
      ) : (
        <ul className="mt-5 divide-y divide-border border-t border-border">
          {skills.map(([skillId, skill]) => (
            <li key={skillId} className="flex items-baseline justify-between gap-3 py-2 text-sm">
              <span className="font-body text-foreground">{skill.label}</span>
              <span className="shrink-0 font-body tabular-nums text-muted-foreground">
                {percent(skill.mastery)}% · {skill.evidence_count}{' '}
                {skill.evidence_count === 1 ? t('masteryCard.observationOne') : t('masteryCard.observationMany')}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}