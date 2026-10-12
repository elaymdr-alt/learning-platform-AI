import { useI18n } from '../lib/i18n/index.js';
import { Card } from './Card.js';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './Table.js';
import type { LearningEvidence } from '../lib/queries.js';

/**
 * `2026-02-01T10:30:00Z` → `1 Feb 2026`, in the viewer's own timezone and the interface
 * language's locale (`undefined` = the browser's, for English).
 */
function formatDate(iso: string, locale: string | undefined): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' });
}

/**
 * The learner's recent observations, newest first, as a data table.
 *
 * Columns follow what a learner scans for: *what happened* (type and domain in
 * one cell, because they are one fact — "a problem attempt in problem-solving"
 * — and splitting them across columns would force the eye to reassemble it),
 * *what it measured*, and *when*. The `observed_at` is formatted in the browser
 * rather than server side, so it lands in the learner's own timezone and
 * locale; the raw ISO survives in `datetime` for machine readers.
 *
 * The empty state stays prose rather than a lone table frame: a table with no
 * rows reads as "broken", while "Nothing recorded yet." reads as "not yet".
 */
export function RecentEvidenceList({
  evidence,
}: {
  readonly evidence: readonly LearningEvidence[];
}): React.JSX.Element {
  const { t, label, dateLocale } = useI18n();

  return (
    <Card>
      <h3 className="font-heading text-h3 text-foreground">{t('evidence.title')}</h3>

      {evidence.length === 0 ? (
        <p className="mt-3 font-body text-small text-muted-foreground">{t('evidence.empty')}</p>
      ) : (
        <div className="mt-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('evidence.activity')}</TableHead>
                <TableHead>{t('evidence.observations')}</TableHead>
                <TableHead className="text-end">{t('evidence.observed')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {evidence.map((record) => (
                <TableRow key={record.evidence_id}>
                  <TableCell className="whitespace-normal">
                    {label('evidence', record.evidence_type)} · {label('domain', record.target.domain_slug)}
                  </TableCell>
                  <TableCell className="whitespace-normal text-muted-foreground">
                    {record.observations.length === 0
                      ? '—'
                      : record.observations
                          .map((observation) => `${label('outcome', observation.outcome)} · ${label('aspect', observation.aspect)}`)
                          .join(' — ')}
                  </TableCell>
                  <TableCell className="text-end whitespace-nowrap">
                    <time dateTime={record.observed_at} className="text-muted-foreground">
                      {formatDate(record.observed_at, dateLocale)}
                    </time>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </Card>
  );
}
