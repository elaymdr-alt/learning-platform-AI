import { BookOpenIcon } from '@phosphor-icons/react/BookOpen';

import { EmptyState } from '../components/EmptyState.js';
import { ErrorBanner } from '../components/ErrorBanner.js';
import { MasteryCard } from '../components/MasteryCard.js';
import { NextActionCard } from '../components/NextActionCard.js';
import { RecentEvidenceList } from '../components/RecentEvidenceList.js';
import { Spinner } from '../components/Spinner.js';
import { useAuthStore } from '../lib/auth-store.js';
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
  const displayName = useAuthStore((state) => state.user?.display_name);
  const state = useLearnerStateQuery();
  const evidence = useRecentEvidenceQuery();
  const nextAction = useNextActionMutation();

  const stateError = messageFor(state.error);
  const evidenceError = messageFor(evidence.error);
  const domains = Object.values(state.data?.state.domains ?? {});

  return (
    <div className="flex flex-col gap-5">
      <header>
        <h1 className="font-heading text-h1 text-foreground">My Learning</h1>
        {displayName !== undefined && (
          <p className="mt-1 font-body text-body text-muted-foreground">Welcome back, {displayName}.</p>
        )}
      </header>

      {stateError !== undefined ? (
        <ErrorBanner message={stateError} onRetry={() => void state.refetch()} />
      ) : state.isPending ? (
        <div className="flex items-center gap-3 py-6">
          <Spinner size="lg" label="Loading your learner state…" />
        </div>
      ) : domains.length === 0 ? (
        <EmptyState
          icon={<BookOpenIcon weight="regular" className="size-4" />}
          title="No domains yet"
          description="Mastery appears here once you enrol in a domain and start submitting evidence. Nothing is tracked until then."
        />
      ) : (
        <>
          <section aria-labelledby="mastery-heading">
            <h2 id="mastery-heading" className="sr-only">
              Mastery by domain
            </h2>
            <div className="grid gap-5 sm:grid-cols-2">
              {domains.map((domain) => (
                <MasteryCard key={domain.domain_slug} domain={domain} />
              ))}
            </div>
          </section>

          <NextActionCard
            decision={nextAction.data?.decision}
            onRequest={() => nextAction.mutate()}
            isPending={nextAction.isPending}
            errorMessage={messageFor(nextAction.error)}
          />
        </>
      )}

      {/* Evidence sits outside the `domains.length === 0` branch on purpose: a
          learner with no mastery can still have submitted evidence, and hiding
          their history would contradict the empty state above. */}
      <section aria-labelledby="evidence-heading" aria-busy={evidence.isPending}>
        <h2 id="evidence-heading" className="sr-only">
          Recent activity
        </h2>
        {evidenceError !== undefined ? (
          <ErrorBanner message={evidenceError} onRetry={() => void evidence.refetch()} />
        ) : evidence.isPending ? (
          <div className="flex items-center gap-3 py-6">
            <Spinner label="Loading recent activity…" />
          </div>
        ) : (
          <RecentEvidenceList evidence={evidence.data?.evidence ?? []} />
        )}
      </section>
    </div>
  );
}