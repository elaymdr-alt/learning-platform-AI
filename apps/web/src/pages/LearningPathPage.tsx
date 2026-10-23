import { Link } from 'react-router-dom';

import { Badge } from '../components/Badge.js';
import { Card } from '../components/Card.js';
import { ErrorBanner } from '../components/ErrorBanner.js';
import { Spinner } from '../components/Spinner.js';
import { useI18n } from '../lib/i18n/index.js';
import { useAcademyCoursesQuery, useLearningPathQuery, type AcademyCourseSummary, type LearningPathStage } from '../lib/queries.js';

/** A stage is finished when every core course in it that exists is read to the end. Optional courses never hold it back. */
function stageDone(stage: LearningPathStage, courses: ReadonlyMap<string, AcademyCourseSummary>): boolean {
  const core = stage.courses.filter((c) => c.role === 'core').map((c) => courses.get(c.id)).filter((c): c is AcademyCourseSummary => c !== undefined && c.ready);
  return core.length > 0 && core.every((c) => c.lessons > 0 && c.completed >= c.lessons);
}

/**
 * The recommended way through the academy: stages from the first program to building agents, each with its courses,
 * why each one is there, and how far the learner is. The stage to work on now is marked.
 */
export function LearningPathPage(): React.JSX.Element {
  const { t } = useI18n();
  const path = useLearningPathQuery();
  const courseQuery = useAcademyCoursesQuery();

  if (path.isError || courseQuery.isError) {
    return <ErrorBanner message={t('academy.error')} retryable onRetry={() => void Promise.all([path.refetch(), courseQuery.refetch()])} />;
  }
  if (path.data === undefined || courseQuery.data === undefined) return <Spinner label={t('learn.loading')} />;

  const courses = new Map(courseQuery.data.courses.map((c) => [c.id, c] as const));
  const stages = path.data.stages;
  const finished = stages.map((stage) => stageDone(stage, courses));
  // The first stage that has a core course to read and is not finished; a stage of optional courses only is never "here".
  const current = stages.findIndex(
    (stage, index) => !finished[index] && stage.courses.some((c) => c.role === 'core' && courses.get(c.id)?.ready === true),
  );

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <header>
        <h1 className="font-heading text-h1 text-foreground">{t('path.title')}</h1>
        <p className="mt-1 text-muted-foreground">{t('path.subtitle')}</p>
        <p className="mt-2 text-xs text-muted-foreground">{t('path.legend')}</p>
      </header>

      <ol className="flex flex-col gap-4">
        {stages.map((stage, index) => (
          <li key={stage.id}>
            <Card padding="md" variant={index === current ? 'bordered' : undefined} aria-current={index === current ? 'step' : undefined}>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={index === current ? 'primary' : 'outline'}>{t('path.stage', { n: String(index + 1) })}</Badge>
                {index === current ? <Badge variant="primary">{t('path.here')}</Badge> : null}
                {finished[index] ? <Badge variant="secondary">{t('path.done')}</Badge> : null}
              </div>
              <h2 className="mt-2 font-heading text-h3 text-foreground">{stage.title}</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{stage.goal}</p>
              {stage.skip_if === undefined ? null : <p className="mt-1 text-xs text-muted-foreground">{t('path.skip', { text: stage.skip_if })}</p>}

              <ul className="mt-3 flex flex-col gap-3">
                {stage.courses.map((entry) => {
                  const course = courses.get(entry.id);
                  const ready = course?.ready === true;
                  const percent = course === undefined || course.lessons === 0 ? 0 : Math.round((course.completed / course.lessons) * 100);
                  return (
                    <li key={entry.id} className={`rounded-xl border border-border/50 p-3 ${ready ? '' : 'opacity-60'}`}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        {ready ? (
                          <Link to={`/app/courses/${encodeURIComponent(entry.id)}`} className="font-medium text-foreground hover:text-accent" aria-label={`${t('path.open')}: ${course?.title ?? entry.id}`}>
                            {course?.title ?? entry.id}
                          </Link>
                        ) : (
                          <span className="font-medium text-foreground">{course?.title ?? entry.id}</span>
                        )}
                        <span className="flex items-center gap-2">
                          {ready ? null : <Badge variant="outline">{t('path.soon')}</Badge>}
                          <Badge variant={entry.role === 'core' ? 'secondary' : 'outline'}>{entry.role === 'core' ? t('path.core') : t('path.optional')}</Badge>
                        </span>
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{entry.why}</p>
                      {ready && course !== undefined ? (
                        <>
                          <div role="progressbar" aria-label={course.title} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                            <div className="h-full rounded-full bg-accent" style={{ width: `${percent}%` }} />
                          </div>
                          <p className="mt-1 text-xs text-muted-foreground">{t('path.progress', { done: String(course.completed), total: String(course.lessons) })}</p>
                        </>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </Card>
          </li>
        ))}
      </ol>
    </div>
  );
}
