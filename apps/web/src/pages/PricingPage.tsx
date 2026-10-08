import { CheckIcon } from '@phosphor-icons/react/Check';
import { CrownIcon } from '@phosphor-icons/react/Crown';
import { LockIcon } from '@phosphor-icons/react/Lock';
import { Link } from 'react-router-dom';

import { Button, buttonClasses } from '../components/Button.js';
import { Card } from '../components/Card.js';
import { Badge } from '../components/ui/badge.js';
import { Separator } from '../components/ui/separator.js';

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
 */

type TierId = 'free' | 'gold' | 'lifetime';

interface Tier {
  readonly id: TierId;
  readonly name: string;
  /** The amount itself. `''` where no price has been set — see `PRICE_UNSET`. */
  readonly amount: string;
  readonly cadence: string;
  readonly summary: string;
  readonly features: readonly string[];
  /** Whether this is the plan the page steers towards. Exactly one is. */
  readonly featured: boolean;
}

/** Marker for "no amount has been set", distinct from the free tier's `£0`. */
const PRICE_UNSET = 'Not announced';

function TierCard({ tier }: { readonly tier: Tier }): React.JSX.Element {
  // `amount === ''` means unset, not zero — Free is the only tier with a number.
  const amount = tier.amount === '' ? PRICE_UNSET : tier.amount;
  const isFree = tier.id === 'free';

  return (
    <Card className="flex h-full flex-col">
      {/* The featured card's price is the one gold element on the page. The
          checks stay in `text-foreground` so they read as "included" without
          competing with it — MASTER.md allows gold on one thing per screen. */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-heading text-h2 text-foreground">{tier.name}</h3>
        {tier.featured && (
          <Badge variant="outline">
            <CrownIcon size={12} weight="fill" aria-hidden="true" />
            Recommended
          </Badge>
        )}
      </div>

      <p className="mt-4 flex flex-wrap items-baseline gap-x-2">
        <span className={`font-heading text-h1 ${tier.featured ? 'text-accent' : 'text-foreground'}`}>
          {amount}
        </span>
        <span className="font-body text-small text-muted-foreground">{tier.cadence}</span>
      </p>

      <p className="mt-4 font-body text-body text-muted-foreground">{tier.summary}</p>

      <ul className="mt-5 flex flex-1 flex-col gap-2">
        {tier.features.map((feature) => (
          <li key={feature} className="flex items-start gap-2 font-body text-small text-foreground">
            <CheckIcon size={16} weight="bold" className="mt-0.5 shrink-0" aria-hidden="true" />
            {feature}
          </li>
        ))}
      </ul>

      <div className="mt-6">
        {/* Disabled on every tier, because none of them can be bought yet. The
            labels say which is why, rather than offering a dead Subscribe. */}
        <Button variant="secondary" className="w-full" disabled>
          {isFree ? 'Included with every account' : 'Not on sale yet'}
        </Button>
      </div>
    </Card>
  );
}

/** A dash is absence, so it takes the muted treatment; a value is real. */
function cellClass(value: string): string {
  return `px-5 py-3 font-body text-small ${value === NOT_INCLUDED ? 'text-muted-foreground' : 'text-foreground'}`;
}

const TIERS: readonly Tier[] = [
  {
    id: 'free',
    name: 'Free',
    amount: '£0',
    cadence: 'forever, no card',
    summary: 'Enough to find out whether a mastery-tracked learning loop is for you.',
    features: [
      'Three domains on your dashboard',
      'Mastery tracked per domain',
      'Ten AI tutor sessions a month',
      'Ninety days of evidence history',
    ],
    featured: false,
  },
  {
    id: 'gold',
    name: 'Gold',
    amount: '',
    cadence: 'monthly, cancel any time',
    summary:
      'The whole platform: every domain we ship, an unlimited tutor, and an evidence trail that never expires.',
    features: [
      'Every shipped domain',
      'Unlimited AI tutor sessions',
      'Evidence kept for as long as the account lives',
      'Evidence export as CSV',
      'Priority access to new domains',
    ],
    featured: true,
  },
  {
    id: 'lifetime',
    name: 'Lifetime',
    amount: '',
    cadence: 'one payment, no renewal',
    summary: 'Gold, bought once, at the founding member price — kept for the life of the account.',
    features: [
      'Everything in Gold',
      'A founding member price that does not rise',
      'A say in what gets built next',
    ],
    featured: false,
  },
];

/** `—` means "not in this plan"; rendered muted, never as a word. */
const NOT_INCLUDED = '—';

const COMPARISON: readonly {
  readonly feature: string;
  readonly free: string;
  readonly gold: string;
  readonly lifetime: string;
}[] = [
  { feature: 'Domains on your dashboard', free: 'Three', gold: 'All shipped', lifetime: 'All shipped' },
  { feature: 'Mastery tracked per domain', free: 'Included', gold: 'Included', lifetime: 'Included' },
  { feature: 'AI tutor sessions', free: '10 a month', gold: 'Unlimited', lifetime: 'Unlimited' },
  { feature: 'Evidence history kept', free: '90 days', gold: 'For life', lifetime: 'For life' },
  { feature: 'Evidence export as CSV', free: NOT_INCLUDED, gold: 'Included', lifetime: 'Included' },
  { feature: 'Priority access to new domains', free: NOT_INCLUDED, gold: 'Included', lifetime: 'Included' },
  { feature: 'Founding member price', free: NOT_INCLUDED, gold: NOT_INCLUDED, lifetime: 'Included' },
];
export function PricingPage(): React.JSX.Element {
  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-2">
        <p className="font-body text-small uppercase tracking-[0.18em] text-muted-foreground">Plans</p>
        <h1 className="font-heading text-h1 text-foreground">What each plan is for</h1>
        <p className="max-w-prose font-body text-body text-muted-foreground">
          NovaLearn charges for reach and history, not for the mastery model itself — what you can
          track, how long your evidence survives, and whether you can take it with you.
        </p>
      </header>

      <Card padding="sm">
        <div className="flex items-start gap-3">
          <LockIcon size={18} weight="regular" className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
          <div className="flex flex-col gap-2">
            <p className="font-body text-body text-foreground">
              No billing exists in this build, and no amount has been set for Gold or Lifetime.
            </p>
            <p className="font-body text-small text-muted-foreground">
              There is no plan or entitlement model in the contracts, no billing route in the API
              and no checkout here — so quoting a price would mean publishing a number this
              codebase has never agreed to, behind a button with nothing behind it. Every account is
              currently on the same footing, which is what the Free tier below describes.
            </p>
            <Separator className="my-1" />
            <p className="font-body text-small text-muted-foreground">
              Nothing on this page takes a payment or collects card details.
            </p>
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
          Side by side
        </h2>
        <Card padding="none" className="mt-5">
          {/* `overflow-x-auto` on the wrapper, not the table, so the card keeps
              its border while the table scrolls inside it on a narrow screen. */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[34rem] border-collapse">
              <caption className="sr-only">What each NovaLearn plan includes</caption>
              <thead>
                <tr className="border-b border-border">
                  <th
                    scope="col"
                    className="px-5 py-3 text-left font-body text-small font-medium uppercase tracking-[0.14em] text-muted-foreground"
                  >
                    Included
                  </th>
                  {TIERS.map((tier) => (
                    <th key={tier.id} scope="col" className="px-5 py-3 text-left font-heading text-h3 text-foreground">
                      {tier.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARISON.map((row, index) => (
                  <tr key={row.feature} className={index === 0 ? undefined : 'border-t border-border'}>
                    <th scope="row" className="px-5 py-3 text-left font-body text-small font-normal text-foreground">
                      {row.feature}
                    </th>
                    <td className={cellClass(row.free)}>{row.free}</td>
                    <td className={cellClass(row.gold)}>{row.gold}</td>
                    <td className={cellClass(row.lifetime)}>{row.lifetime}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </section>

      <Card padding="sm">
        <p className="max-w-prose font-body text-small text-muted-foreground">
          What you can change today lives in Settings; what the platform currently knows about you
          lives in your Profile.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link to="/app/settings" className={buttonClasses('ghost')}>
            <CrownIcon size={16} weight="regular" aria-hidden="true" />
            Account settings
          </Link>
          <Link to="/app/profile" className={buttonClasses('ghost')}>
            Your profile
          </Link>
        </div>
      </Card>
    </div>
  );
}