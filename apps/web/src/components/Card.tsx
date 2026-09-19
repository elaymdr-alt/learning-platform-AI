import type { HTMLAttributes, ReactNode } from 'react';

/**
 * The "glassmorphism panel over dark background" recipe from MASTER.md's
 * "Surface treatment" section: the translucent `--color-card` wash (never a
 * flat dark gray) plus a 12px backdrop blur.
 *
 * MASTER.md: "Keep it to one blur intensity system-wide (12px); do not vary it
 * per-component." That rule is enforced by this being the only place the blur
 * is written — every glass surface in the app composes this constant.
 *
 * `backdrop-blur-[12px]` is an arbitrary value on purpose. Tailwind's own
 * `--blur-md` happens to be 12px today, so `backdrop-blur-md` would render
 * identically, but that is a Tailwind default we do not own; pinning the
 * literal keeps the value tied to MASTER.md instead. Task 3 deliberately did
 * not tokenize `backdrop-filter`, so this is not a missing design token.
 *
 * The border colour is left out so callers can choose it: `Card` uses the
 * neutral `border-border`, `ErrorBanner` swaps in `border-destructive`.
 */
export const GLASS_SURFACE_CLASSES = 'rounded-lg bg-card backdrop-blur-[12px]';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Inner padding. `none` exists for cards whose child owns its own edges
   * (a table, a full-bleed media block) — it is an explicit prop rather than a
   * `className` override because `p-0` and `p-5` are the same Tailwind utility
   * and their precedence would depend on stylesheet order, not class order.
   */
  readonly padding?: 'none' | 'sm' | 'md';
  readonly children: ReactNode;
}

/* Spacing here is MASTER.md's scale, not Tailwind's default: `p-4` is 16px and
   `p-5` is 24px. Density is 6/10 (dashboard-leaning), so 24px is the resting
   card padding and 16px is the compact one. */
const PADDING_CLASSES: Record<NonNullable<CardProps['padding']>, string> = {
  none: '',
  sm: 'p-4',
  md: 'p-5',
};

export function Card({ padding = 'md', className = '', children, ...rest }: CardProps): React.JSX.Element {
  return (
    <div
      {...rest}
      className={`${GLASS_SURFACE_CLASSES} border border-border ${PADDING_CLASSES[padding]} ${className}`}
    >
      {children}
    </div>
  );
}
