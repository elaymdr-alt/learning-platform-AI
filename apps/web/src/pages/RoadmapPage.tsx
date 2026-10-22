import { Link } from 'react-router-dom';

import { Badge } from '../components/Badge.js';
import { buttonClasses } from '../components/Button.js';
import { Card } from '../components/Card.js';
import { ErrorBanner } from '../components/ErrorBanner.js';
import { JourneyMap } from '../components/JourneyMap.js';
import { Spinner } from '../components/Spinner.js';
import { useI18n, type MessageKey } from '../lib/i18n/index.js';
import { useAcademyCoursesQuery, useAcademyPlanQuery, useJourneyQuery, useSaveProfileMutation, type TrackName } from '../lib/queries.js';

const TRACKS: readonly { readonly id: TrackName; readonly label: MessageKey }[] = [
  { id: 'foundations', label: 'roadmap.track.foundations' },
  { id: 'frontend', label: 'roadmap.track.frontend' },
  { id: 'backend', label: 'roadmap.track.backend' },
  { id: 'ai', label: 'roadmap.track.ai' },
  { id: 'mobile', label: 'roadmap.track.mobile' },
];
const PACES = [30, 60, 90, 120, 180] as const;

/** The road ahead: courses in the order that fits the goal, what is left, and the goal and pace controls. */
export function RoadmapPage(): React.JSX.Element {
  const { t } = useI18n();
  const query = useAcademyPlanQuery();
  const courses = useAcademyCoursesQuery();
  const journey = useJourneyQuery();
  const save = useSaveProfileMutation();

  if (query.isError) return <ErrorBanner message={t('academy.error')} retryable onRetry={() => void query.refetch()} />;
  if (query.data === undefined) return <Spinner label={t('learn.loading')} />;
  const { profile, roadmap } = query.data;
  const titles = new Map((courses.data?.courses ?? []).map((c) => [c.id, c.title] as const));

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <header>
        <h1 className="font-heading text-h1 text-foreground">{t('roadmap.title')}</h1>
        <p className="mt-1 text-muted-foreground">{t('roadmap.subtitle')}</p>
        <p className="mt-2 text-foreground">
          {roadmap.days_left === null ? t('roadmap.allDone') : t('roadmap.daysLeft', { n: String(roadmap.days_left), m: String(profile.minutes_per_day) })}
        </p>
        <Link to="/app/report" className={`${buttonClasses('outline', 'sm')} mt-3 inline-flex`}>
          {t('report.open')}
        </Link>
      </header>

      {journey.data === undefined || !Array.isArray(journey.data.nodes) ? null : (
        <section aria-labelledby="journey-title" className="flex flex-col gap-3">
          <div>
            <h2 id="journey-title" className="font-heading text-h2 text-foreground">{t('journey.title')}</h2>
            <p className="text-sm text-muted-foreground">{t('journey.subtitle')}</p>
          </div>
          <JourneyMap nodes={journey.data.nodes} />
        </section>
      )}

      <Card padding="md" className="flex flex-col gap-4">
        <h2 className="font-heading text-h3 text-foreground">{t('roadmap.profile')}</h2>
        <div>
          <p className="mb-2 text-sm text-muted-foreground">{t('roadmap.tracks')}</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label={t('roadmap.tracks')}>
            {TRACKS.map((track) => {
              const on = profile.track_weights[track.id] > 0;
              return (
                <button
                  key={track.id}
                  type="button"
                  aria-pressed={on}
                  disabled={save.isPending}
                  onClick={() => save.mutate({ track_weights: { [track.id]: on ? 0 : 1 } })}
                  className={`min-h-11 rounded-xl border px-4 py-2 transition-colors duration-200 ${on ? 'border-accent bg-muted text-foreground' : 'border-border/50 text-muted-foreground hover:bg-muted'}`}
                >
                  {t(track.label)}
                </button>
              );
            })}
          </div>
        </div>
        <div>
          <p className="mb-2 text-sm text-muted-foreground">{t('roadmap.minutesPerDay')}</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label={t('roadmap.minutesPerDay')}>
            {PACES.map((minutes) => (
              <button
                key={minutes}
                type="button"
                aria-pressed={profile.minutes_per_day === minutes}
                disabled={save.isPending}
                onClick={() => save.mutate({ minutes_per_day: minutes })}
                className={`min-h-11 min-w-14 rounded-xl border px-3 py-2 transition-colors duration-200 ${profile.minutes_per_day === minutes ? 'border-accent bg-muted text-foreground' : 'border-border/50 text-muted-foreground hover:bg-muted'}`}
              >
                {minutes}
              </button>
            ))}
          </div>
        </div>
        {save.isSuccess ? (
          <p role="status" className="text-sm text-accent">
            {t('roadmap.saved')}
          </p>
        ) : null}
        {save.isError ? <ErrorBanner message={t('academy.error')} /> : null}
      </Card>

      <ol className="flex flex-col gap-3">
        {roadmap.courses.map((course, index) => {
          const percent = course.skills === 0 ? 0 : Math.round((course.done / course.skills) * 100);
          return (
            <li key={course.course_id}>
              <Card padding="md">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-heading text-h3 text-foreground">
                      {index + 1}. {titles.get(course.course_id) ?? course.course_id}
                    </p>
                    <p className="text-sm text-muted-foreground">{t('roadmap.chapters', { done: String(course.done), total: String(course.skills) })}</p>
                    <div
                      role="progressbar"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={percent}
                      aria-label={course.course_id}
                      className="mt-2 h-2 overflow-hidden rounded-full bg-muted"
                    >
                      <div className="h-full rounded-full bg-accent transition-all duration-500" style={{ width: `${percent}%` }} />
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {course.done === course.skills ? <Badge variant="primary">✓</Badge> : null}
                    <Link to={`/app/placement/${encodeURIComponent(course.course_id)}`} className={buttonClasses('outline', 'sm')}>
                      {t('roadmap.placement')}
                    </Link>
                    <Link to={`/app/courses/${encodeURIComponent(course.course_id)}`} className={buttonClasses('ghost', 'sm')}>
                      {t('roadmap.openCourse')}
                    </Link>
                  </div>
                </div>
              </Card>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
