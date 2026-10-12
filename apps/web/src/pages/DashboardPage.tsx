import { BookOpenIcon } from '@phosphor-icons/react/BookOpen';
import { SparkleIcon } from '@phosphor-icons/react/Sparkle';

import { Card } from '../components/Card.js';
import { EmptyState } from '../components/EmptyState.js';
import { ErrorBanner } from '../components/ErrorBanner.js';
import { MasteryCard } from '../components/MasteryCard.js';
import { MasteryChart } from '../components/MasteryChart.js';
import { NextActionCard } from '../components/NextActionCard.js';
import { RecentEvidenceList } from '../components/RecentEvidenceList.js';
import { Spinner } from '../components/Spinner.js';
import { StatsRow } from '../components/StatsRow.js';
import { useAuthStore } from '../lib/auth-store.js';
import { useI18n } from '../lib/i18n/index.js';
import { useLearnerStateQuery, useNextActionMutation, useRecentEvidenceQuery } from '../lib/queries.js';

/** A failed request's message, or `undefined` when there was no failure. */
function messageFor(error: unknown): string | undefined {
  if (error === null || typeof error !== 'object') return undefined;
  const maybe = error as { message?: unknown };
  return typeof maybe.message === 'string' ? maybe.message : undefined;
}

/**
 * "My Learning" — the first real page in the app.
 *
 * It composes three independent sources rather than one combined endpoint,
 * because each has its own failure and its own lifetime: learner state is the
 * canonical record and must never be recomputed client-side; recent evidence is
 * a bounded feed where a failure costs nothing but the list; the next-action
 * decision is a *write* the user asks for, so it cannot be a query at all.
 *
 * Independent queries also mean independent failure. A dead evidence feed
 * degrades one card; only a dead state endpoint takes down the page, which is
 * the one thing here with no meaningful fallback.
 */
export function DashboardPage(): React.JSX.Element {
  const { t } = useI18n();
  const displayName = useAuthStore((state) => state.user?.display_name);
  const state = useLearnerStateQuery();
  const evidence = useRecentEvidenceQuery();
  const nextAction = useNextActionMutation();

  const stateError = messageFor(state.error);
  const evidenceError = messageFor(evidence.error);
  const domains = Object.values(state.data?.state.domains ?? {});

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-400">
      {/* Page header with ambient gradient */}
      <header className="relative flex flex-col gap-2">
        <div className="absolute -top-24 -end-24 size-48 rounded-full bg-gradient-to-br from-accent/5 to-transparent blur-[100px] pointer-events-none" aria-hidden="true" />
        <div className="relative flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-accent/20 to-amber-600/10 border border-accent/20">
              <SparkleIcon size={22} weight="fill" className="text-accent" aria-hidden="true" />
            </div>
            <div>
              <h1 className="font-heading text-h1 text-foreground">{t('dashboard.title')}</h1>
              {displayName !== undefined && (
                <p className="mt-0.5 font-body text-body text-muted-foreground">{t('dashboard.welcome', { name: displayName })}</p>
              )}
            </div>
          </div>
        </div>
      </header>

      {stateError !== undefined ? (
        <ErrorBanner message={stateError} onRetry={() => void state.refetch()} className="animate-in fade-in slide-in-from-top-2 duration-300" />
      ) : state.isPending ? (
        <div className="flex items-center justify-center gap-3 py-12 animate-in fade-in duration-300">
          <Spinner size="lg" label={t('dashboard.loadingState')} />
        </div>
      ) : domains.length === 0 ? (
        /* `EmptyState` already renders a glass `Card` of its own, so wrapping it
           in another one nested two surfaces — two borders and two blurs — for no
           gain, and the approved plan renders this state bare. There is also no
           padding step to widen: MASTER.md's scale tops out at `--spacing-8`
           (64px, already `Card`'s `lg`), so an `xl` would either repeat `lg` or
           reach past the system onto Tailwind's defaults. The entrance animation
           rides on `EmptyState`'s own `className` instead. */
        <EmptyState
          className="animate-in fade-in slide-in-from-bottom-4 duration-500"
          icon={<BookOpenIcon weight="regular" className="size-4" />}
          title={t('dashboard.empty.title')}
          description={t('dashboard.empty.description')}
        />
      ) : (
        <>
          {/* Stats Row */}
          <section className="animate-in fade-in slide-in-from-top-4 duration-400" style={{ animationDelay: '50ms' }}>
            <StatsRow domains={domains} evidenceCount={(evidence.data?.evidence ?? []).length} />
          </section>

          {/* Mastery Chart */}
          <section aria-labelledby="chart-heading" className="animate-in fade-in slide-in-from-top-4 duration-400" style={{ animationDelay: '100ms' }}>
            <h2 id="chart-heading" className="sr-only">
              {t('dashboard.chartHeading')}
            </h2>
            <Card variant="glass" padding="lg">
              <MasteryChart domains={domains} />
            </Card>
          </section>

          {/* Mastery Cards Grid */}
          <section aria-labelledby="mastery-heading" className="animate-in fade-in slide-in-from-top-4 duration-400" style={{ animationDelay: '150ms' }}>
            <h2 id="mastery-heading" className="sr-only">
              {t('dashboard.masteryHeading')}
            </h2>
            <div className="grid gap-5 sm:grid-cols-2">
              {domains.map((domain, index) => (
                <MasteryCard key={domain.domain_slug} domain={domain} className="animate-in fade-in slide-in-from-bottom-4 duration-400" style={{ animationDelay: `${200 + index * 50}ms` }} />
              ))}
            </div>
          </section>

          {/* Next Action Card */}
          <section className="animate-in fade-in slide-in-from-top-4 duration-400" style={{ animationDelay: '200ms' }}>
            <NextActionCard
              decision={nextAction.data?.decision}
              onRequest={() => nextAction.mutate()}
              isPending={nextAction.isPending}
              errorMessage={messageFor(nextAction.error)}
            />
          </section>
        </>
      )}

      {/* Evidence sits outside the `domains.length === 0` branch on purpose: a
          learner with no mastery can still have submitted evidence, and hiding
          their history would contradict the empty state above. */}
      <section aria-labelledby="evidence-heading" aria-busy={evidence.isPending} className="animate-in fade-in slide-in-from-top-4 duration-400" style={{ animationDelay: '250ms' }}>
        <div className="flex items-center justify-between mb-4">
          <h2 id="evidence-heading" className="font-heading text-h3 text-foreground">
            {t('dashboard.recent')}
          </h2>
        </div>
        {evidenceError !== undefined ? (
          <ErrorBanner message={evidenceError} onRetry={() => void evidence.refetch()} className="animate-in fade-in slide-in-from-top-2 duration-300" />
        ) : evidence.isPending ? (
          <div className="flex items-center justify-center gap-3 py-12 animate-in fade-in duration-300">
            <Spinner label={t('dashboard.loadingRecent')} />
          </div>
        ) : (
          <Card variant="glass" padding="none" className="overflow-hidden">
            <RecentEvidenceList evidence={evidence.data?.evidence ?? []} />
          </Card>
        )}
      </section>
    </div>
  );
}