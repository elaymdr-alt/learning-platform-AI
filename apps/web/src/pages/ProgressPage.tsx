import { ErrorBanner } from '../components/ErrorBanner.js';
import { JournalTimeline } from '../components/JournalTimeline.js';
import { MasteryCard } from '../components/MasteryCard.js';
import { Spinner } from '../components/Spinner.js';
import { useI18n } from '../lib/i18n/index.js';
import { useJournalQuery, useLearnerStateQuery } from '../lib/queries.js';

/** Mastery per domain plus the decision journal, both read straight from the server. */
export function ProgressPage(): React.JSX.Element {
  const { t } = useI18n();
  const state = useLearnerStateQuery();
  const journal = useJournalQuery();

  const domains = Object.values(state.data?.state.domains ?? {});

  return (
    <div className="flex flex-col gap-8">
      <header>
        <h1 className="font-heading text-h1 text-foreground">{t('progress.title')}</h1>
        <p className="mt-1 text-muted-foreground">{t('progress.subtitle')}</p>
      </header>

      {state.isError || journal.isError ? (
        <ErrorBanner
          message={t('progress.error')}
          retryable
          onRetry={() => {
            void state.refetch();
            void journal.refetch();
          }}
        />
      ) : state.isPending || journal.isPending ? (
        <Spinner label={t('learn.loading')} />
      ) : (
        <>
          <section className="flex flex-col gap-3">
            <h2 className="font-heading text-h2 text-foreground">{t('progress.mastery')}</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {domains.map((domain) => (
                <MasteryCard key={domain.domain_slug} domain={domain} />
              ))}
            </div>
          </section>
          <section className="flex flex-col gap-3">
            <h2 className="font-heading text-h2 text-foreground">{t('progress.journal')}</h2>
            <JournalTimeline decisions={journal.data.decisions} />
          </section>
        </>
      )}
    </div>
  );
}
