import { CheckIcon } from '@phosphor-icons/react/Check';
import { CrownIcon } from '@phosphor-icons/react/Crown';
import { LockIcon } from '@phosphor-icons/react/Lock';
import { Link } from 'react-router-dom';

import { Button, buttonClasses } from '../components/Button.js';
import { Card } from '../components/Card.js';
import { Badge } from '../components/Badge.js';
import { Separator } from '../components/Separator.js';
import { useI18n, type MessageKey } from '../lib/i18n/index.js';

/**
 * "Pricing" — the destination of the shell's gold *Upgrade* link.
 *
 * The tiers and the feature matrix are real: every row describes something the
 * platform either has or is specified to have. What this page deliberately does
 * **not** do is quote a currency amount for Gold or Lifetime, or render a
 * working *Subscribe* button.
 *
 * That is because nothing to charge exists: there is no plan or entitlement
 * concept anywhere in `packages/contracts`, no billing route in the API, and no
 * checkout in this repo. Publishing a price would be a figure the codebase has
 * never agreed to, behind a button that would either dead-end or need faking a
 * success path. So the free tier shows what it is, the paid tiers show their
 * billing cadence with the amount marked unannounced, and both say so plainly.
 * If a pricing source of truth lands, this is the only file that needs to
 * change: add the amount to `TIERS` and swap the disabled buttons for links.
 *
 * All copy lives in the message catalogues (`lib/i18n`); this file holds only the
 * structure — which tier has which keys — so both languages stay in step.
 */

type TierId = 'free' | 'gold' | 'lifetime';

interface Tier {
  readonly id: TierId;
  readonly nameKey: MessageKey;
  /** The amount itself. `''` where no price has been set — see `pricing.notAnnounced`. */
  readonly amount: string;
  readonly cadenceKey: MessageKey;
  readonly summaryKey: MessageKey;
  readonly featureKeys: readonly MessageKey[];
  /** Whether this is the plan the page steers towards. Exactly one is. */
  readonly featured: boolean;
}

/** `—` means "not in this plan"; rendered muted, never as a word. */
const NOT_INCLUDED = '—';

const TIERS: readonly Tier[] = [
  {
    id: 'free',
    nameKey: 'pricing.free.name',
    amount: '£0',
    cadenceKey: 'pricing.free.cadence',
    summaryKey: 'pricing.free.summary',
    featureKeys: ['pricing.free.f1', 'pricing.free.f2', 'pricing.free.f3', 'pricing.free.f4'],
    featured: false,
  },
  {
    id: 'gold',
    nameKey: 'pricing.gold.name',
    amount: '',
    cadenceKey: 'pricing.gold.cadence',
    summaryKey: 'pricing.gold.summary',
    featureKeys: ['pricing.gold.f1', 'pricing.gold.f2', 'pricing.gold.f3', 'pricing.gold.f4', 'pricing.gold.f5'],
    featured: true,
  },
  {
    id: 'lifetime',
    nameKey: 'pricing.lifetime.name',
    amount: '',
    cadenceKey: 'pricing.lifetime.cadence',
    summaryKey: 'pricing.lifetime.summary',
    featureKeys: ['pricing.lifetime.f1', 'pricing.lifetime.f2', 'pricing.lifetime.f3'],
    featured: false,
  },
];

/** One comparison cell: a catalogue key, or `NOT_INCLUDED` for an absent feature. */
type Cell = MessageKey | typeof NOT_INCLUDED;

const COMPARISON: readonly {
  readonly featureKey: MessageKey;
  readonly free: Cell;
  readonly gold: Cell;
  readonly lifetime: Cell;
}[] = [
  { featureKey: 'pricing.compare.row.domains', free: 'pricing.compare.three', gold: 'pricing.compare.allShipped', lifetime: 'pricing.compare.allShipped' },
  { featureKey: 'pricing.compare.row.mastery', free: 'pricing.compare.yes', gold: 'pricing.compare.yes', lifetime: 'pricing.compare.yes' },
  { featureKey: 'pricing.compare.row.tutor', free: 'pricing.compare.tenMonth', gold: 'pricing.compare.unlimited', lifetime: 'pricing.compare.unlimited' },
  { featureKey: 'pricing.compare.row.history', free: 'pricing.compare.ninetyDays', gold: 'pricing.compare.forLife', lifetime: 'pricing.compare.forLife' },
  { featureKey: 'pricing.compare.row.export', free: NOT_INCLUDED, gold: 'pricing.compare.yes', lifetime: 'pricing.compare.yes' },
  { featureKey: 'pricing.compare.row.priority', free: NOT_INCLUDED, gold: 'pricing.compare.yes', lifetime: 'pricing.compare.yes' },
  { featureKey: 'pricing.compare.row.founding', free: NOT_INCLUDED, gold: NOT_INCLUDED, lifetime: 'pricing.compare.yes' },
];

/** A dash is absence, so it takes the muted treatment; a value is real. */
function cellClass(value: Cell): string {
  return `px-5 py-3 font-body text-small ${value === NOT_INCLUDED ? 'text-muted-foreground' : 'text-foreground'}`;
}

function TierCard({ tier }: { readonly tier: Tier }): React.JSX.Element {
  const { t } = useI18n();
  // `amount === ''` means unset, not zero — Free is the only tier with a number.
  const amount = tier.amount === '' ? t('pricing.notAnnounced') : tier.amount;
  const isFree = tier.id === 'free';

  return (
    <Card className="flex h-full flex-col">
      {/* The featured card's price is the one gold element on the page. The
          checks stay in `text-foreground` so they read as "included" without
          competing with it — MASTER.md allows gold on one thing per screen. */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-heading text-h2 text-foreground">{t(tier.nameKey)}</h3>
        {tier.featured && (
          <Badge variant="outline">
            <CrownIcon size={12} weight="fill" aria-hidden="true" />
            {t('pricing.recommended')}
          </Badge>
        )}
      </div>

      <p className="mt-4 flex flex-wrap items-baseline gap-x-2">
        <span className={`font-heading text-h1 ${tier.featured ? 'text-accent' : 'text-foreground'}`}>
          {amount}
        </span>
        <span className="font-body text-small text-muted-foreground">{t(tier.cadenceKey)}</span>
      </p>

      <p className="mt-4 font-body text-body text-muted-foreground">{t(tier.summaryKey)}</p>

      <ul className="mt-5 flex flex-1 flex-col gap-2">
        {tier.featureKeys.map((featureKey) => (
          <li key={featureKey} className="flex items-start gap-2 font-body text-small text-foreground">
            <CheckIcon size={16} weight="bold" className="mt-0.5 shrink-0" aria-hidden="true" />
            {t(featureKey)}
          </li>
        ))}
      </ul>

      <div className="mt-6">
        {/* Disabled on every tier, because none of them can be bought yet. The
            labels say which is why, rather than offering a dead Subscribe. */}
        <Button variant="secondary" className="w-full" disabled>
          {isFree ? t('pricing.includedWithEvery') : t('pricing.notOnSale')}
        </Button>
      </div>
    </Card>
  );
}

export function PricingPage(): React.JSX.Element {
  const { t } = useI18n();

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-2">
        <p className="font-body text-small uppercase tracking-[0.18em] text-muted-foreground">{t('pricing.eyebrow')}</p>
        <h1 className="font-heading text-h1 text-foreground">{t('pricing.title')}</h1>
        <p className="max-w-prose font-body text-body text-muted-foreground">{t('pricing.intro')}</p>
      </header>

      <Card padding="sm">
        <div className="flex items-start gap-3">
          <LockIcon size={18} weight="regular" className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
          <div className="flex flex-col gap-2">
            <p className="font-body text-body text-foreground">{t('pricing.notice.headline')}</p>
            <p className="font-body text-small text-muted-foreground">{t('pricing.notice.body')}</p>
            <Separator className="my-1" />
            <p className="font-body text-small text-muted-foreground">{t('pricing.notice.footer')}</p>
          </div>
        </div>
      </Card>

      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {TIERS.map((tier) => (
          <li key={tier.id} className="flex">
            <TierCard tier={tier} />
          </li>
        ))}
      </ul>

      <section aria-labelledby="comparison-heading">
        <h2 id="comparison-heading" className="font-heading text-h2 text-foreground">
          {t('pricing.compare.heading')}
        </h2>
        <Card padding="none" className="mt-5">
          {/* `overflow-x-auto` on the wrapper, not the table, so the card keeps
              its border while the table scrolls inside it on a narrow screen. */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[34rem] border-collapse">
              <caption className="sr-only">{t('pricing.compare.caption')}</caption>
              <thead>
                <tr className="border-b border-border">
                  <th
                    scope="col"
                    className="px-5 py-3 text-start font-body text-small font-medium uppercase tracking-[0.14em] text-muted-foreground"
                  >
                    {t('pricing.compare.included')}
                  </th>
                  {TIERS.map((tier) => (
                    <th key={tier.id} scope="col" className="px-5 py-3 text-start font-heading text-h3 text-foreground">
                      {t(tier.nameKey)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARISON.map((row, index) => (
                  <tr key={row.featureKey} className={index === 0 ? undefined : 'border-t border-border'}>
                    <th scope="row" className="px-5 py-3 text-start font-body text-small font-normal text-foreground">
                      {t(row.featureKey)}
                    </th>
                    {([row.free, row.gold, row.lifetime] as const).map((cell, column) => (
                      <td key={TIERS[column]?.id} className={cellClass(cell)}>
                        {cell === NOT_INCLUDED ? NOT_INCLUDED : t(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </section>

      <Card padding="sm">
        <p className="max-w-prose font-body text-small text-muted-foreground">{t('pricing.footer.note')}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link to="/app/settings" className={buttonClasses('ghost')}>
            <CrownIcon size={16} weight="regular" aria-hidden="true" />
            {t('pricing.footer.settings')}
          </Link>
          <Link to="/app/profile" className={buttonClasses('ghost')}>
            {t('pricing.footer.profile')}
          </Link>
        </div>
      </Card>
    </div>
  );
}
