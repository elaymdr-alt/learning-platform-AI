import { useI18n } from '../lib/i18n/index.js';

interface SpinnerProps {
  readonly size?: 'sm' | 'md' | 'lg';
  /**
   * The text screen readers announce. It is always rendered (visually hidden),
   * never dropped, so a spinner is never a silent loading state — MASTER.md's
   * accessibility gate: "submit always shows a loading state ... never a silent
   * click."
   */
  readonly label?: string;
  readonly className?: string;
}

/* `size-*` reads MASTER.md's spacing scale, so these are 16px / 24px / 32px —
   not Tailwind's default 16/20/24. */
const SIZE_CLASSES: Record<NonNullable<SpinnerProps['size']>, string> = {
  sm: 'size-4',
  md: 'size-5',
  lg: 'size-6',
};

/**
 * Indeterminate loading indicator.
 *
 * Built as a ring rather than a bare arc on purpose: `tokens.css` honours
 * `prefers-reduced-motion: reduce` globally by collapsing every animation to a
 * single 0.01ms iteration, which freezes this element. A frozen ring with a
 * gold top edge still reads as a deliberate indicator; a frozen bare arc would
 * read as a rendering bug. The `role="status"` label carries the actual meaning
 * either way.
 *
 * Gold (`border-t-accent`) is MASTER.md's single saturated accent — one gold
 * element per view, so do not render several spinners competing in one region.
 */
export function Spinner({ size = 'md', label, className = '' }: SpinnerProps): React.JSX.Element {
  const { t } = useI18n();
  const text = label ?? t('common.loading');

  return (
    <span role="status" className={`inline-flex items-center justify-center ${className}`}>
      <span
        aria-hidden="true"
        className={`${SIZE_CLASSES[size]} animate-spin rounded-full border-2 border-border border-t-accent`}
      />
      <span className="sr-only">{text}</span>
    </span>
  );
}
