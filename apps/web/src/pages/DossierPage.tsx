import { useState } from 'react';
import { Link } from 'react-router-dom';

import { Badge } from '../components/Badge.js';
import { Button, buttonClasses } from '../components/Button.js';
import { Card } from '../components/Card.js';
import { DontKnowOption, DontKnowVerdict } from '../components/DontKnowOption.js';
import { ErrorBanner } from '../components/ErrorBanner.js';
import { Spinner } from '../components/Spinner.js';
import { useI18n, type MessageKey } from '../lib/i18n/index.js';
import {
  useDossierQuery,
  useMemoryReviewMutation,
  type DossierChapter,
  type DossierData,
  type DossierMemoryItem,
  type KnowledgeLevel,
} from '../lib/queries.js';

const LEVEL_KEY: Record<KnowledgeLevel, MessageKey> = {
  beginner: 'diag.level.beginner',
  foundation: 'diag.level.foundation',
  intermediate: 'diag.level.intermediate',
  advanced: 'diag.level.advanced',
};

const STATUS_KEY: Record<DossierChapter['status'], MessageKey> = {
  unknown: 'dossier.status.unknown',
  weak: 'dossier.status.weak',
  learning: 'dossier.status.learning',
  review_due: 'dossier.status.review_due',
  mastered: 'dossier.status.mastered',
};

const STATUS_VARIANT: Record<DossierChapter['status'], 'default' | 'primary' | 'destructive' | 'outline'> = {
  unknown: 'default',
  weak: 'destructive',
  learning: 'outline',
  review_due: 'outline',
  mastered: 'primary',
};

const pct = (value: number): number => Math.round(Math.min(Math.max(value, 0), 1) * 100);

/** One memory card: question, four options, then the verdict and the next gap. */
function MemoryQuestion({ item, onNext }: { readonly item: DossierMemoryItem; readonly onNext: () => void }): React.JSX.Element {
  const { t } = useI18n();
  const review = useMemoryReviewMutation();
  const [choice, setChoice] = useState<number | null>(null);
  const result = review.data;

  return (
    <Card padding="md" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm text-muted-foreground">{item.skill_title}</span>
        <Badge variant="outline">{t('dossier.memoryMeta', { course: item.course_title, days: item.interval_days, pct: pct(item.retention) })}</Badge>
      </div>
      <p className="leading-relaxed text-foreground">{item.prompt}</p>
      <ul className="flex flex-col gap-2">
        {item.options.map((option, optionIndex) => {
          const answered = result !== undefined;
          const state = !answered
            ? choice === optionIndex
              ? 'border-accent bg-muted'
              : 'border-border/50 hover:bg-muted'
            : optionIndex === result.answer_index
              ? 'border-accent bg-muted'
              : 'border-border/50 opacity-60';
          return (
            <li key={optionIndex}>
              <button
                type="button"
                disabled={answered || review.isPending}
                aria-pressed={choice === optionIndex}
                onClick={() => setChoice(optionIndex)}
                className={`min-h-11 w-full rounded-xl border px-4 py-2 text-start text-foreground transition-colors duration-200 ${state}`}
              >
                {option}
              </button>
            </li>
          );
        })}
        {/* Fifth option. A card answered "I don't know" is a lapse and goes back on tomorrow's queue. */}
        <li>
          <DontKnowOption
            selected={choice === item.options.length}
            disabled={result !== undefined || review.isPending}
            onSelect={() => setChoice(item.options.length)}
          />
        </li>
      </ul>
      {result === undefined ? (
        <div>
          <Button
            onClick={() => {
              if (choice === null) return;
              review.mutate({ skill_id: item.skill_id, item_id: item.item_id, choice, sure: true });
            }}
            disabled={choice === null || review.isPending}
          >
            {t('dossier.review')}
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {result.dont_know ? <DontKnowVerdict /> : null}
          <p role="status" className="leading-relaxed text-foreground">
            <span className={result.correct ? 'font-medium text-accent' : 'font-medium'}>{result.correct ? t('dossier.correct') : t('dossier.wrong')}</span> {result.why}
          </p>
          <p className="text-sm text-muted-foreground">{t('dossier.nextReview', { days: result.interval_days })}</p>
          <div>
            <Button variant="outline" size="sm" onClick={onNext}>
              {t('dossier.next')}
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
}

function CourseCard({ course }: { readonly course: DossierData['courses'][number] }): React.JSX.Element {
  const { t } = useI18n();
  const next = course.chapters.find((chapter) => !chapter.done) ?? course.chapters[0];
  return (
    <Card padding="md" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-heading text-h3 text-foreground">{course.title}</span>
        <Badge variant="outline">{t('dossier.courseProgress', { done: course.done, total: course.total })}</Badge>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label={course.title} aria-valuemin={0} aria-valuemax={course.total} aria-valuenow={course.done}>
        <div className="h-full rounded-full bg-accent" style={{ width: `${course.total === 0 ? 0 : (course.done / course.total) * 100}%` }} />
      </div>
      {next === undefined ? null : (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted-foreground">{next.title}</span>
          {next.blocked_by.length === 0 ? (
            <Link to={`/app/lesson/${encodeURIComponent(next.lesson_id)}`} className={buttonClasses('outline', 'sm')}>
              {t('dossier.openLesson')}
            </Link>
          ) : (
            <span className="text-xs text-muted-foreground">{t('dossier.blocked', { title: next.blocked_by[0]?.title ?? '' })}</span>
          )}
        </div>
      )}
      <details>
        <summary className="cursor-pointer text-sm text-muted-foreground">{t('dossier.chapters')}</summary>
        <ul className="mt-2 flex flex-col gap-1">
          {course.chapters.map((chapter) => (
            <li key={chapter.skill_id} className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm text-foreground">
                {chapter.title}
                {chapter.done ? <span className="ms-2 text-xs text-muted-foreground">· {t('dossier.done')}</span> : null}
              </span>
              <span className="flex items-center gap-2">
                <Badge variant={STATUS_VARIANT[chapter.status]}>{t(STATUS_KEY[chapter.status])}</Badge>
                {chapter.blocked_by.length === 0 ? (
                  <Link to={`/app/lesson/${encodeURIComponent(chapter.lesson_id)}`} className="text-sm text-accent underline-offset-4 hover:underline">
                    {t('dossier.openLesson')}
                  </Link>
                ) : (
                  <span className="text-xs text-muted-foreground">{t('dossier.blocked', { title: chapter.blocked_by[0]?.title ?? '' })}</span>
                )}
              </span>
            </li>
          ))}
        </ul>
      </details>
    </Card>
  );
}

/**
 * The educational file: the one page that holds the diagnostic, today's plan, the roadmap across
 * every course, the review queue and the periodic report.
 *
 * The roadmap is a file, not a lock-step course: every chapter is linked, every chapter shows what
 * blocks it, and nothing forces the learner to finish one course before touching another.
 */
export function DossierPage(): React.JSX.Element {
  const { t } = useI18n();
  const dossier = useDossierQuery();

  if (dossier.isError) return <ErrorBanner message={t('dossier.error')} retryable onRetry={() => void dossier.refetch()} />;
  if (dossier.data === undefined) return <Spinner label={t('common.loading')} />;
  const data = dossier.data;
  const report = data.report;

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="font-heading text-h1 text-foreground">{t('dossier.title')}</h1>
        <p className="text-muted-foreground">{t('dossier.subtitle')}</p>
        {data.diagnostic === null ? (
          <p className="text-sm text-muted-foreground">{t('dossier.noDiagnostic')}</p>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="primary">{t(LEVEL_KEY[data.diagnostic.level])}</Badge>
            <span className="text-muted-foreground">{t('dossier.accuracy', { pct: pct(data.diagnostic.accuracy), asked: data.diagnostic.asked })}</span>
          </div>
        )}
        {data.diagnostic === null ? (
          <div>
            <Link to="/app/diagnostic" className={buttonClasses('primary')}>
              {t('dossier.takeDiagnostic')}
            </Link>
          </div>
        ) : null}
      </header>

      <section className="flex flex-col gap-3">
        <h2 className="font-heading text-h2 text-foreground">{t('dossier.today')}</h2>
        {data.today.actions.length === 0 ? (
          <p className="text-muted-foreground">{t('dossier.todayEmpty')}</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {data.today.actions.map((action) => (
              <li key={`${action.kind}-${action.href}`}>
                <Card padding="sm" className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-foreground">{action.title}</span>
                  <span className="flex items-center gap-2 text-sm text-muted-foreground">
                    {t('dossier.minutes', { minutes: action.minutes })}
                    <Link to={action.href} className={buttonClasses('outline', 'sm')}>
                      {t('dossier.openLesson')}
                    </Link>
                  </span>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-heading text-h2 text-foreground">{t('dossier.memory')}</h2>
          <Badge variant="outline">{t('dossier.metric.reviews')}: {data.memory.due}</Badge>
        </div>
        {data.memory.items.length === 0 ? (
          <p className="text-muted-foreground">{t('dossier.memoryEmpty')}</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {data.memory.items.map((item) => (
              <li key={item.item_id}>
                <MemoryQuestion item={item} onNext={() => void dossier.refetch()} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-heading text-h2 text-foreground">{t('dossier.roadmap')}</h2>
        <ul className="flex flex-col gap-3">
          {data.courses.map((course) => (
            <li key={course.course_id}>
              <CourseCard course={course} />
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-heading text-h2 text-foreground">{t('dossier.report', { days: report.window.days })}</h2>
        <div className="grid gap-3 md:grid-cols-4">
          <Card padding="sm">
            <p className="text-xs text-muted-foreground">{t('dossier.metric.study')}</p>
            <p className="text-foreground">{t('dossier.minutes', { minutes: report.metrics.study_minutes })}</p>
          </Card>
          <Card padding="sm">
            <p className="text-xs text-muted-foreground">{t('dossier.metric.active')}</p>
            <p className="text-foreground">{report.metrics.active_days}</p>
          </Card>
          <Card padding="sm">
            <p className="text-xs text-muted-foreground">{t('dossier.metric.quiz')}</p>
            <p className="text-foreground">{pct(report.metrics.quiz_accuracy)}%</p>
          </Card>
          <Card padding="sm">
            <p className="text-xs text-muted-foreground">{t('dossier.metric.reviews')}</p>
            <p className="text-foreground">
              {report.metrics.reviews_correct}/{report.metrics.reviews}
            </p>
          </Card>
        </div>
        {report.advice.length === 0 ? (
          <p className="text-muted-foreground">{t('dossier.reportEmpty')}</p>
        ) : (
          <ul className="flex list-disc flex-col gap-2 ps-5 leading-relaxed text-foreground">
            {report.advice.map((advice) => (
              <li key={advice.code}>{t(`dossier.advice.${advice.code}` as MessageKey, advice.params)}</li>
            ))}
          </ul>
        )}
        <p className="text-xs text-muted-foreground">
          {t('dossier.activity')}: {t('dossier.activity.lessons')} {data.activity.lessons_read} · {t('dossier.activity.quizzes')} {data.activity.quizzes} · {t('dossier.activity.labs')}{' '}
          {data.activity.labs_passed} · {t('dossier.activity.diagnostics')} {data.activity.diagnostic_sittings}
        </p>
      </section>
    </div>
  );
}
