import { Card } from './Card.js';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table.js';
import type { LearningEvidence } from '../lib/queries.js';

function humanize(slug: string): string {
  const spaced = slug.replace(/[-_]/g, ' ');
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

/** `2026-02-01T10:30:00Z` → `1 Feb 2026`, in the viewer's own locale/timezone. */
function formatDate(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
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
  return (
    <Card>
      <h3 className="font-heading text-h3 text-foreground">Recent activity</h3>

      {evidence.length === 0 ? (
        <p className="mt-3 font-body text-small text-muted-foreground">Nothing recorded yet.</p>
      ) : (
        <div className="mt-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Activity</TableHead>
                <TableHead>Observations</TableHead>
                <TableHead className="text-right">Observed</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {evidence.map((record) => (
                <TableRow key={record.evidence_id}>
                  <TableCell className="whitespace-normal">
                    {humanize(record.evidence_type)} · {humanize(record.target.domain_slug)}
                  </TableCell>
                  <TableCell className="whitespace-normal text-muted-foreground">
                    {record.observations.length === 0
                      ? '—'
                      : record.observations
                          .map((observation) => `${observation.outcome} · ${observation.aspect}`)
                          .join(' — ')}
                  </TableCell>
                  <TableCell className="text-right whitespace-nowrap">
                    <time dateTime={record.observed_at} className="text-muted-foreground">
                      {formatDate(record.observed_at)}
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
