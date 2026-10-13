import { useState } from 'react';

import { Card } from '../components/Card.js';
import { DomainCard } from '../components/DomainCard.js';
import { EmptyState } from '../components/EmptyState.js';
import { ErrorBanner } from '../components/ErrorBanner.js';
import { Spinner } from '../components/Spinner.js';
import { TextField } from '../components/TextField.js';
import { useEnrollMutation, useDomainsQuery, useLearnerStateQuery } from '../lib/queries.js';
import { useI18n } from '../lib/i18n/index.js';

/**
 * The open catalogue, in the viewer's language: every domain is listed with its
 * translated name, the learner can search that name, and each result is a
 * `DomainCard` whose enrol button becomes a "Continue" link once the learner is
 * enrolled. Loading, error, empty and enrolment states are all handled here.
 */
export function ExplorePage(): React.JSX.Element {
  const { t, label } = useI18n();
  const domainsQuery = useDomainsQuery();
  const learnerState = useLearnerStateQuery();

  const [search, setSearch] = useState('');

  const enrolledSlugs = Object.keys(learnerState.data?.state.domains ?? {});

  const enroll = useEnrollMutation();

  const filteredDomains = domainsQuery.isSuccess && domainsQuery.data?.domains
    ? domainsQuery.data.domains.filter((domain) =>
        label('domain', domain.slug).toLowerCase().includes(search.trim().toLowerCase()),
      )
    : [];

  const [submittingSlug, setSubmittingSlug] = useState<string | null>(null);

  const handleEnroll = async (slug: string): Promise<void> => {
    setSubmittingSlug(slug);
    try {
      await enroll.mutateAsync({ domain_slug: slug });
    } finally {
      setSubmittingSlug(null);
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8">
      <Card>
        <div className="p-5">
          <h1 className="font-heading text-h1 text-foreground">{t('explore.title')}</h1>
          <p className="mt-1 font-body text-body text-muted-foreground">{t('explore.subtitle')}</p>

          <div className="mt-5">
            <TextField
              label={t('explore.search')}
              value={search}
              onChange={(event: React.ChangeEvent<HTMLInputElement>) => setSearch(event.target.value)}
            />
          </div>

          <p className="mt-3 font-body text-body text-muted-foreground">
            {t('explore.countShown', {
              shown: filteredDomains.length,
              total: domainsQuery.data?.domains?.length ?? 0,
            })}
          </p>

          {domainsQuery.isPending ? (
            <Spinner label={t('common.loading')} />
          ) : domainsQuery.isError ? (
            <ErrorBanner
              message={t('explore.error')}
              onRetry={() => void domainsQuery.refetch()}
            />
          ) : filteredDomains.length === 0 ? (
            <EmptyState
              title={t('explore.empty')}
              description={t('explore.emptyDescription')}
            />
          ) : (
            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredDomains.map((domain) => (
                <DomainCard
                  key={domain.slug}
                  slug={domain.slug}
                  enrolled={enrolledSlugs.includes(domain.slug)}
                  isPending={submittingSlug === domain.slug}
                  onEnroll={() => handleEnroll(domain.slug)}
                  learnHref={`/app/learn/${domain.slug}`}
                />
              ))}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
