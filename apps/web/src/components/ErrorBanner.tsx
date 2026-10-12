import { WarningCircleIcon } from '@phosphor-icons/react/WarningCircle';

import { useI18n } from '../lib/i18n/index.js';
import { Button } from './Button.js';
import { GLASS_SURFACE_CLASSES } from './Card.js';

interface ErrorBannerProps {
  readonly message: string;
  /**
   * Whether the underlying failure is worth retrying — maps directly onto
   * `ApiError.retryable` from `lib/api-client.ts`. Omitted means "yes": a
   * caller that bothered to pass `onRetry` has already decided retrying makes
   * sense. Pass `false` to show the message with no retry affordance.
   */
  readonly retryable?: boolean;
  readonly onRetry?: () => void;
  readonly className?: string;
}

/**
 * A failure message the user must notice.
 *
 * Surface treatment is the same glass panel as `Card`, with the neutral border
 * swapped for `border-destructive`. That is deliberate restraint: MASTER.md is
 * a luxury/premium system, so the error reads as a red hairline on glass rather
 * than a filled red block.
 *
 * The message body is `text-foreground` (≈17.9:1 on the dark background), not
 * `text-destructive`. `--color-destructive` (#DC2626) measures ≈4.1:1 on
 * `--color-background` (#0A0908) — over the 3:1 floor for icons and UI
 * components, but under the 4.5:1 floor MASTER.md's accessibility gate sets for
 * body text. So red carries the border and the icon; the words stay readable.
 */
export function ErrorBanner({ message, retryable, onRetry, className = '' }: ErrorBannerProps): React.JSX.Element {
  const { t } = useI18n();
  const canRetry = onRetry !== undefined && retryable !== false;

  return (
    <div
      role="alert"
      className={`${GLASS_SURFACE_CLASSES} flex flex-wrap items-center gap-4 border border-destructive p-5 ${className}`}
    >
      {/* Icon and message are one group so the icon aligns to the message's
          first line (`items-start`) while the group as a whole stays centred
          against the taller 44px button (`items-center` on the row). */}
      <div className="flex min-w-0 flex-1 items-start gap-3">
        {/* Decorative: the message beside it already says everything. */}
        <WarningCircleIcon aria-hidden="true" weight="regular" className="size-5 shrink-0 text-destructive" />
        <p className="min-w-0 font-body text-body text-foreground">{message}</p>
      </div>
      {canRetry && (
        <Button type="button" variant="secondary" onClick={onRetry}>
          {t('common.tryAgain')}
        </Button>
      )}
    </div>
  );
}
