import { Link } from 'react-router-dom';

import { Badge } from '../components/Badge.js';
import { Card } from '../components/Card.js';
import { ErrorBanner } from '../components/ErrorBanner.js';
import { Spinner } from '../components/Spinner.js';
import { useI18n } from '../lib/i18n/index.js';
import { useExercisesQuery, type ExerciseSummary } from '../lib/queries.js';

const TRACKS = [
  { id: 'core', key: 'practice.track.core' },
  { id: 'finance', key: 'practice.track.finance' },
  { id: 'lab', key: 'practice.track.lab' },
] as const;

/** The exercise bank by track, easiest first, with what is already solved. */
export function PracticePage(): React.JSX.Element {
  const { t } = useI18n();
  const query = useExercisesQuery();

  if (query.isError) return <ErrorBanner message={t('practice.error')} retryable onRetry={() => void query.refetch()} />;
  if (query.data === undefined) return <Spinner label={t('learn.loading')} />;

  const byTrack = (track: string): ExerciseSummary[] =>
    query.data.exercises.filter((e) => e.track === track).sort((a, b) => a.level - b.level);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      <header>
        <h1 className="font-heading text-h1 text-foreground">{t('practice.title')}</h1>
        <p className="mt-1 text-muted-foreground">{t('practice.subtitle')}</p>
      </header>
      {TRACKS.map((track) => (
        <section key={track.id} className="flex flex-col gap-3">
          <h2 className="font-heading text-h2 text-foreground">{t(track.key)}</h2>
          <ul className="flex flex-col gap-2">
            {byTrack(track.id).map((exercise) => (
              <li key={exercise.id}>
                <Link to={`/app/practice/${exercise.id}`} className="block rounded-xl focus-visible:outline-2 focus-visible:outline-accent">
                  <Card padding="sm" className="transition-colors duration-200 hover:bg-muted">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-foreground">{exercise.title}</span>
                      <span className="flex shrink-0 gap-2">
                        <Badge variant="outline">{t('practice.level', { level: exercise.level })}</Badge>
                        {exercise.solved ? <Badge variant="primary">{t('practice.solved')}</Badge> : null}
                      </span>
                    </div>
                  </Card>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
