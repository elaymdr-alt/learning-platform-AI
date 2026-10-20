import { Badge } from '../components/Badge.js';
import { Card } from '../components/Card.js';
import { ErrorBanner } from '../components/ErrorBanner.js';
import { Spinner } from '../components/Spinner.js';
import { useI18n, type MessageKey } from '../lib/i18n/index.js';
import { useAcademyReportQuery, type ReportCourse, type ReportSkillLine } from '../lib/queries.js';

const VERDICT: Record<ReportCourse['verdict'], MessageKey> = {
  not_started: 'report.verdict.not_started',
  in_progress: 'report.verdict.in_progress',
  solid: 'report.verdict.solid',
  mastered: 'report.verdict.mastered',
};
const CAVEAT = {
  nothing_measured: 'report.caveat.nothing_measured',
  quiz_only_mastery: 'report.caveat.quiz_only_mastery',
  thin_evidence: 'report.caveat.thin_evidence',
  review_overdue: 'report.caveat.review_overdue',
} as const satisfies Record<string, MessageKey>;

const percent = (x: number | null): string => (x === null ? '—' : `${Math.round(x * 100)}%`);

function SkillList({ title, lines }: { readonly title: string; readonly lines: readonly ReportSkillLine[] }): React.JSX.Element {
  const { t } = useI18n();
  return (
    <Card padding="md" className="flex flex-col gap-2">
      <h2 className="font-heading text-h3 text-foreground">{title}</h2>
      {lines.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t('report.noneYet')}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {lines.map((s) => (
            <li key={s.skill_id} className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-foreground">{s.title}</span>
              <Badge variant="outline">{percent(s.effective)}</Badge>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

/** The evidence report: counts, strengths, gaps, course verdicts, and the limits of all of it. */
export function ReportPage(): React.JSX.Element {
  const { t } = useI18n();
  const query = useAcademyReportQuery();
  if (query.isError) return <ErrorBanner message={t('academy.error')} retryable onRetry={() => void query.refetch()} />;
  if (query.data === undefined) return <Spinner label={t('learn.loading')} />;
  const { overall, courses, strengths, gaps, caveats } = query.data;

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <header>
        <h1 className="font-heading text-h1 text-foreground">{t('report.title')}</h1>
        <p className="mt-1 text-muted-foreground">{t('report.subtitle')}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Badge>{t('report.measured', { n: String(overall.measured), total: String(overall.skills) })}</Badge>
          <Badge variant="primary">{t('report.mastered', { n: String(overall.mastered) })}</Badge>
          <Badge variant="destructive">{t('report.weak', { n: String(overall.weak) })}</Badge>
          <Badge variant="outline">{t('report.reviewDue', { n: String(overall.review_due) })}</Badge>
          <Badge variant="outline">{t('report.evidence', { n: String(overall.evidence_items) })}</Badge>
        </div>
      </header>

      {caveats.length === 0 ? null : (
        <Card padding="md" className="flex flex-col gap-2">
          <h2 className="font-heading text-h3 text-foreground">{t('report.caveats')}</h2>
          <ul className="flex flex-col gap-1">
            {caveats.map((c) => (
              <li key={c} className="text-sm leading-relaxed text-foreground">
                {t(CAVEAT[c])}
              </li>
            ))}
          </ul>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <SkillList title={t('report.strengths')} lines={strengths} />
        <SkillList title={t('report.gaps')} lines={gaps} />
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="font-heading text-h2 text-foreground">{t('report.courses')}</h2>
        <ul className="flex flex-col gap-3">
          {courses.map((c) => (
            <li key={c.course_id}>
              <Card padding="md" className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-heading text-h3 text-foreground">{c.title}</p>
                  <Badge variant={c.verdict === 'mastered' || c.verdict === 'solid' ? 'primary' : 'outline'}>{t(VERDICT[c.verdict])}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">{t('report.courseLine', { done: String(c.done), skills: String(c.skills) })}</p>
                {c.mean_effective === null ? null : (
                  <p className="text-sm text-muted-foreground">
                    {percent(c.mean_effective)} · {t('report.courseEvidence', { quiz: String(c.evidence.quiz), lab: String(c.evidence.lab), explain: String(c.evidence.explain) })}
                  </p>
                )}
                {c.lab_coverage.with_labs === 0 ? null : (
                  <p className="text-sm text-muted-foreground">{t('report.labCoverage', { a: String(c.lab_coverage.with_lab_evidence), b: String(c.lab_coverage.with_labs) })}</p>
                )}
                {c.quiz_only_mastery === 0 ? null : <p className="text-sm text-foreground">{t('report.quizOnly', { n: String(c.quiz_only_mastery) })}</p>}
              </Card>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
