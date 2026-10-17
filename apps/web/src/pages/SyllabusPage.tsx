import { Link, useParams } from 'react-router-dom';

import { buttonClasses } from '../components/Button.js';
import { Card } from '../components/Card.js';
import { ErrorBanner } from '../components/ErrorBanner.js';
import { Spinner } from '../components/Spinner.js';
import { useI18n } from '../lib/i18n/index.js';
import { useSyllabusQuery } from '../lib/queries.js';

/** A course's full table of contents: chapters, lessons, minutes and what is already read. */
export function SyllabusPage(): React.JSX.Element {
  const { t } = useI18n();
  const { id } = useParams<{ id: string }>();
  const query = useSyllabusQuery(id);

  if (query.isError) return <ErrorBanner message={t('academy.error')} retryable onRetry={() => void query.refetch()} />;
  if (query.data === undefined) return <Spinner label={t('learn.loading')} />;
  const course = query.data;
  const lessons = course.chapters.flatMap((c) => c.lessons);
  const next = lessons.find((l) => !l.completed) ?? lessons[0];
  const done = lessons.filter((l) => l.completed).length;

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <Link to="/app/courses" className="text-sm text-muted-foreground hover:text-foreground">
        {t('academy.allCourses')}
      </Link>
      <header className="flex flex-col gap-2">
        <h1 className="font-heading text-h1 text-foreground">{course.title}</h1>
        <p className="leading-relaxed text-muted-foreground">{course.summary}</p>
        <p className="text-sm text-foreground">{t('academy.progress', { done, total: lessons.length })}</p>
        {next === undefined ? null : (
          <div>
            <Link to={`/app/lesson/${encodeURIComponent(next.id)}`} className={buttonClasses('primary')}>
              {done === 0 ? t('academy.start') : t('academy.continue')}
            </Link>
          </div>
        )}
      </header>

      {course.labs !== undefined && course.labs.length > 0 ? (
        <Card padding="md" variant="bordered">
          <h2 className="font-heading text-h3 text-foreground">{t('academy.lab')}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{t('academy.labBody')}</p>
          <ul className="mt-3 flex flex-col gap-2">
            {course.labs.map((lab) => (
              <li key={lab.id}>
                <Link to={`/app/practice/${lab.id}`} className={buttonClasses(lab.solved ? 'secondary' : 'primary')}>
                  {lab.solved ? '✓ ' : ''}
                  {lab.title}
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      <ol className="flex flex-col gap-4">
        {course.chapters.map((chapter, ci) => (
          <li key={chapter.id}>
            <Card padding="md">
              <h2 className="font-heading text-h3 text-foreground">
                {t('academy.chapter', { n: ci + 1 })}: {chapter.title}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">{chapter.summary}</p>
              <ol className="mt-3 flex flex-col divide-y divide-border">
                {chapter.lessons.map((lesson, li) => (
                  <li key={lesson.id}>
                    <Link
                      to={`/app/lesson/${encodeURIComponent(lesson.id)}`}
                      className="flex items-center justify-between gap-3 py-3 text-foreground hover:text-accent"
                    >
                      <span className="flex items-center gap-3">
                        <span aria-hidden="true" className={lesson.completed ? 'text-accent' : 'text-muted-foreground'}>
                          {lesson.completed ? '✓' : `${ci + 1}.${li + 1}`}
                        </span>
                        <span>{lesson.title}</span>
                      </span>
                      <span className="shrink-0 text-xs text-muted-foreground">{t('today.minutes', { minutes: lesson.minutes })}</span>
                    </Link>
                  </li>
                ))}
              </ol>
            </Card>
          </li>
        ))}
      </ol>
    </div>
  );
}
