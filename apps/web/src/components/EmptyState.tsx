import type { ReactNode } from 'react';

import { Card } from './Card.js';

interface EmptyStateProps {
  /**
   * A Phosphor icon element. Rendered inside an `aria-hidden` plate, so pass
   * the icon alone — this component owns the "decorative icons beside visible
   * text get aria-hidden" rule from MASTER.md so callers cannot forget it.
   */
  readonly icon?: ReactNode;
  readonly title: string;
  readonly description: string;
  /** Usually a single `<Button>` — the one thing to do from here. */
  readonly action?: ReactNode;
  /**
   * Document-outline level only; the title always renders at `text-h2` size.
   * An empty state sits inside whatever section hosts it, so the caller — not
   * this component — knows whether that is an `h2` or an `h3`.
   */
  readonly headingLevel?: 2 | 3;
  readonly className?: string;
}

/**
 * The "nothing here yet" panel: a glass `Card` with a centred icon, a serif
 * title and one optional action.
 *
 * Spacing is MASTER.md's scale: 48px block padding / 24px inline (`py-7 px-5`),
 * 16px between the icon, the text block and the action (`gap-4`), 8px between
 * title and description (`gap-2`), and a further 8px above the action (`pt-2`)
 * so the call to action separates from the prose it follows.
 */
export function EmptyState({ icon, title, description, action, headingLevel = 2, className = '' }: EmptyStateProps): React.JSX.Element {
  const Heading = headingLevel === 3 ? 'h3' : 'h2';

  return (
    <Card padding="none" className={`flex flex-col items-center gap-4 px-5 py-7 text-center ${className}`}>
      {icon !== undefined && (
        <span
          aria-hidden="true"
          className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground"
        >
          {icon}
        </span>
      )}
      {/* `max-w-prose` caps the whole text block, not just the paragraph, so a
          long title wraps on the same measure the description does. */}
      <div className="flex max-w-prose flex-col gap-2">
        <Heading className="font-heading text-h2 text-foreground">{title}</Heading>
        <p className="font-body text-body text-muted-foreground">{description}</p>
      </div>
      {action !== undefined && <div className="flex flex-wrap items-center justify-center gap-3 pt-2">{action}</div>}
    </Card>
  );
}
