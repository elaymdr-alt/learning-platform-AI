import { Link } from 'react-router-dom';

import { Badge } from '../components/Badge.js';
import { buttonClasses } from '../components/Button.js';
import { Card } from '../components/Card.js';
import { ErrorBanner } from '../components/ErrorBanner.js';
import { Spinner } from '../components/Spinner.js';
import { useI18n } from '../lib/i18n/index.js';
import { useAcademyCoursesQuery } from '../lib/queries.js';

/** The academy home: every course with its size and your progress, plus "continue where you left off". */
export function CoursesPage(): React.JSX.Element {
  const { t } = useI18n();
  const query = useAcademyCoursesQuery();

  if (query.isError) return <ErrorBanner message={t('academy.error')} retryable onRetry={() => void query.refetch()} />;
  if (query.data === undefined) return <Spinner label={t('learn.loading')} />;
  const { courses, resume } = query.data;

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8">
      <header>
        <h1 className="font-heading text-h1 text-foreground">{t('academy.title')}</h1>
        <p className="mt-1 text-muted-foreground">{t('academy.subtitle')}</p>
      </header>

      {resume === null ? null : (
        <Card padding="md" variant="bordered">
          <p className="text-sm text-muted-foreground">{t('academy.resume')}</p>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
            <p className="font-heading text-h3 text-foreground">{resume.title}</p>
            <Link to={`/app/lesson/${encodeURIComponent(resume.lesson_id)}`} className={buttonClasses('primary')}>
              {t('academy.continue')}
            </Link>
          </div>
        </Card>
      )}

      <ul className="grid gap-4 md:grid-cols-2">
        {courses.map((course) => {
          const percent = course.lessons === 0 ? 0 : Math.round((course.completed / course.lessons) * 100);
          const body = (
            <Card padding="md" className={`h-full ${course.ready ? 'transition-colors duration-200 hover:bg-muted' : 'opacity-60'}`}>
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-heading text-h3 text-foreground">{course.title}</h2>
                {course.ready ? null : <Badge variant="outline">{t('academy.soon')}</Badge>}
              </div>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{course.summary}</p>
              {course.ready ? (
                <>
                  <p className="mt-3 text-xs text-muted-foreground">
                    {t('academy.stats', { chapters: course.chapters, lessons: course.lessons, hours: Math.max(1, Math.round(course.minutes / 60)) })}
                  </p>
                  <div role="progressbar" aria-label={course.title} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-accent" style={{ width: `${percent}%` }} />
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {t('academy.progress', { done: course.completed, total: course.lessons })}
                    {course.labs === 0 ? null : ` · ${t('academy.labsProgress', { solved: course.labs_solved, total: course.labs })}`}
                  </p>
                </>
              ) : null}
            </Card>
          );
          return (
            <li key={course.id}>
              {course.ready ? (
                <Link to={`/app/courses/${course.id}`} className="block h-full rounded-xl focus-visible:outline-2 focus-visible:outline-accent">
                  {body}
                </Link>
              ) : (
                body
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
