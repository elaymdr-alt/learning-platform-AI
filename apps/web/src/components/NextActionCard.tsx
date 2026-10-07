import { SparkleIcon } from '@phosphor-icons/react/Sparkle';

import { Button } from './Button.js';
import { Card } from './Card.js';
import { Spinner } from './Spinner.js';
import type { LearningDecision } from '../lib/queries.js';

function humanize(slug: string): string {
  const spaced = slug.replace(/[-_]/g, ' ');
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

/**
 * The "what should I do next" panel, plus the reasons behind the choice.
 *
 * `rationale` is a list of *typed reasons*, each with a machine `code`, a signed
 * `contribution` and a human `detail` — so this renders one row per reason and
 * keeps the contribution visible. Showing only `detail` would present the engine
 * as an oracle; showing only `code` would be unreadable. The contribution sign
 * is the point: a `+0.31` against a `−0.12` is what makes a recommendation
 * arguable.
 */
export function NextActionCard({
  decision,
  onRequest,
  isPending,
  errorMessage,
}: {
  readonly decision: LearningDecision | undefined;
  readonly onRequest: () => void;
  readonly isPending: boolean;
  readonly errorMessage: string | undefined;
}): React.JSX.Element {
  return (
    <Card className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-heading text-h3 text-foreground">What&apos;s next</h3>
        {isPending && <Spinner size="sm" label="Asking for a recommendation…" />}
      </div>

      {errorMessage !== undefined && (
        <p role="alert" className="mt-4 text-sm text-foreground">
          {errorMessage}
        </p>
      )}

      {decision === undefined ? (
        <p className="mt-3 text-sm text-muted-foreground">
          No recommendation yet. Ask for one and the reasoning behind it will appear here.
        </p>
      ) : (
        <div className="mt-3 flex flex-1 flex-col">
          <p className="font-body text-body text-foreground">
            <span className="font-medium">{humanize(decision.action_type)}</span> in{' '}
            {humanize(decision.target_domain)}
            {decision.target_skill_id === null ? '' : ` · ${decision.target_skill_id}`}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Confidence {Math.round(decision.confidence * 100)}%
          </p>

          <ul className="mt-4 divide-y divide-border border-t border-border">
            {decision.rationale.map((reason) => (
              <li key={reason.code} className="py-2 text-sm">
                <div className="flex items-baseline justify-between gap-3">
                  <code className="font-body text-xs uppercase tracking-wide text-muted-foreground">{reason.code}</code>
                  <span
                    className={`shrink-0 font-body tabular-nums ${
                      reason.contribution >= 0 ? 'text-foreground' : 'text-destructive'
                    }`}
                  >
                    {reason.contribution >= 0 ? '+' : ''}
                    {reason.contribution.toFixed(2)}
                  </span>
                </div>
                <p className="mt-1 font-body text-foreground">{reason.detail}</p>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-border pt-4">
        <Button type="button" onClick={onRequest} isLoading={isPending}>
          <span className="inline-flex items-center gap-2">
            <SparkleIcon aria-hidden="true" weight="fill" className="size-4" />
            {decision === undefined ? 'Recommend something' : 'Recommend again'}
          </span>
        </Button>
      </div>
    </Card>
  );
}