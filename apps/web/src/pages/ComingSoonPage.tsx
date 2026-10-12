import { EmptyState } from '../components/EmptyState.js';
import { useI18n } from '../lib/i18n/index.js';

interface ComingSoonPageProps {
  /** Already in the interface language; the caller owns the translation. */
  readonly title: string;
}

/**
 * The placeholder for a route the spec defers to a later phase.
 *
 * Spec §4.2 marks Explore, AI Tutor, Progress and Community as phase 2 / E5, but
 * the top navigation has to link to them from day one — a nav item that goes
 * nowhere reads as a bug. Each one therefore routes to a real URL that says
 * plainly what it is, rather than a 404 or a dead link.
 *
 * It delegates to `EmptyState` so the "nothing here yet" panel keeps its one
 * implementation; `headingLevel` stays at its default because a routed page
 * owns the document outline and this page does not render its own heading.
 */
export function ComingSoonPage({ title }: ComingSoonPageProps): React.JSX.Element {
  const { t } = useI18n();

  return (
    <EmptyState
      title={t('comingSoon.title', { title })}
      description={t('comingSoon.description')}
    />
  );
}