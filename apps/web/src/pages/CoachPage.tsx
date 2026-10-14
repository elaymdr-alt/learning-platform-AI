import { Badge } from '../components/Badge.js';
import { Card } from '../components/Card.js';
import { ErrorBanner } from '../components/ErrorBanner.js';
import { Spinner } from '../components/Spinner.js';
import { useI18n } from '../lib/i18n/index.js';
import { useCoachReportQuery } from '../lib/queries.js';

const pct = (value: number): number => Math.round(Math.min(Math.max(value, 0), 1) * 100);

function Section({ title, children }: { readonly title: string; readonly children: React.ReactNode }): React.JSX.Element {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="font-heading text-h2 text-foreground">{title}</h2>
      {children}
    </section>
  );
}

/**
 * The assessor agent's report. Every figure is computed on the server from recorded
 * evidence; this page only lays it out.
 */
export function CoachPage(): React.JSX.Element {
  const { t, dateLocale } = useI18n();
  const report = useCoachReportQuery();

  if (report.isError) return <ErrorBanner message={t('coach.error')} retryable onRetry={() => void report.refetch()} />;
  if (report.data === undefined) return <Spinner label={t('learn.loading')} />;
  const r = report.data;
  const peak = Math.max(...r.study.week.map((d) => d.minutes), 1);

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-h1 text-foreground">{t('coach.title')}</h1>
          <p className="mt-1 text-muted-foreground">{t('coach.subtitle')}</p>
        </div>
        {r.reviews_due > 0 ? <Badge variant="outline">{t('coach.reviewsDue', { count: r.reviews_due })}</Badge> : null}
      </header>

      <Section title={t('coach.recommendations')}>
        <Card padding="md">
          <ul className="flex list-disc flex-col gap-2 ps-5 leading-relaxed text-foreground">
            {r.recommendations.map((rec) => (
              <li key={rec}>{rec}</li>
            ))}
          </ul>
        </Card>
      </Section>

      <div className="grid gap-4 md:grid-cols-3">
        <Card padding="md">
          <p className="text-sm text-muted-foreground">{t('coach.week')}</p>
          <p className="mt-1 text-foreground">{t('coach.weekMinutes', { minutes: r.study.week_minutes, goal: r.study.goal_minutes_week })}</p>
          <div className="mt-3 flex h-16 items-end gap-1" aria-hidden="true">
            {r.study.week.map((day) => (
              <div
                key={day.date}
                title={`${new Date(day.date).toLocaleDateString(dateLocale)}: ${day.minutes}`}
                className="flex-1 rounded-t bg-accent"
                style={{ height: `${Math.max((day.minutes / peak) * 100, 4)}%`, opacity: day.minutes === 0 ? 0.25 : 1 }}
              />
            ))}
          </div>
        </Card>
        <Card padding="md">
          <p className="text-sm text-muted-foreground">{t('coach.practice')}</p>
          <p className="mt-1 text-foreground">
            {t('coach.practiceStats', { solved: r.practice.solved, total: r.practice.total, firstTry: r.practice.first_try })}
          </p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-muted-foreground">{t('coach.explain')}</p>
          <p className="mt-1 text-foreground">
            {r.explain.recent_average === null
              ? t('coach.explainNone')
              : t('coach.explainStats', { count: r.explain.count, avg: pct(r.explain.recent_average) })}
          </p>
        </Card>
      </div>

      <Section title={t('coach.levels')}>
        {r.domains.length === 0 ? (
          <p className="text-muted-foreground">{t('coach.levelsEmpty')}</p>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {r.domains.map((d) => (
              <li key={d.domain_slug}>
                <Card padding="sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-foreground">{d.name}</span>
                    <Badge>{d.level}</Badge>
                  </div>
                  <div
                    role="progressbar"
                    aria-label={d.name}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={pct(d.mastery)}
                    className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted"
                  >
                    <div className="h-full rounded-full bg-accent" style={{ width: `${pct(d.mastery)}%` }} />
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </Section>

      {r.weak_skills.length > 0 ? (
        <Section title={t('coach.weak')}>
          <ul className="flex flex-wrap gap-2">
            {r.weak_skills.map((s) => (
              <li key={s.skill_id}>
                <Badge variant="outline">
                  {s.label} · {pct(s.mastery)}%
                </Badge>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <Section title={t('coach.videos')}>
        <p className="text-sm text-muted-foreground">{t('coach.videosNote')}</p>
        <ul className="flex flex-col gap-2">
          {r.videos.map((v) => (
            <li key={v.url}>
              <a href={v.url} target="_blank" rel="noreferrer noopener" className="text-accent underline-offset-4 hover:underline">
                {v.title}
              </a>
              <span className="ms-2 text-sm text-muted-foreground">{v.reason}</span>
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
}
