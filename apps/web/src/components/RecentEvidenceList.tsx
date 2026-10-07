import { Card } from './Card.js';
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
 * The learner's recent observations, newest first.
 *
 * Shows the record type and what it measured rather than a bare timestamp —
 * `2026-02-01` alone does not tell a learner whether anything happened. The
 * `observed_at` is formatted in the browser rather than pre-formatted server
 * side, so it lands in the learner's own timezone and locale.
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
        <p className="mt-3 text-sm text-muted-foreground">Nothing recorded yet.</p>
      ) : (
        <ul className="mt-4 divide-y divide-border border-t border-border">
          {evidence.map((record) => (
            <li key={record.evidence_id} className="py-3">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <span className="font-body text-foreground">
                  {humanize(record.evidence_type)} · {humanize(record.target.domain_slug)}
                </span>
                <time dateTime={record.observed_at} className="shrink-0 text-sm text-muted-foreground">
                  {formatDate(record.observed_at)}
                </time>
              </div>
              {record.observations.length > 0 && (
                <p className="mt-1 text-sm text-muted-foreground">
                  {record.observations.map((observation) => `${observation.outcome} · ${observation.aspect}`).join(' — ')}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}