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
export const GLASS_SURFACE_CLASSES = 'rounded-2xl bg-card backdrop-blur-[12px]';

/**
 * Premium card variants for different visual hierarchy levels.
 */
export type CardVariant = 'default' | 'elevated' | 'glass' | 'bordered' | 'gradient';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Inner padding. `none` exists for cards whose child owns its own edges
   * (a table, a full-bleed media block) — it is an explicit prop rather than a
   * `className` override because `p-0` and `p-5` are the same Tailwind utility
   * and their precedence would depend on stylesheet order, not class order.
   */
  readonly padding?: 'none' | 'sm' | 'md' | 'lg';
  readonly variant?: CardVariant;
  readonly children: ReactNode;
}

/* Spacing here is MASTER.md's scale, not Tailwind's default: `p-4` is 16px and
   `p-5` is 24px. Density is 6/10 (dashboard-leaning), so 24px is the resting
   card padding and 16px is the compact one. */
const PADDING_CLASSES: Record<NonNullable<CardProps['padding']>, string> = {
  none: '',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
};

const VARIANT_CLASSES: Record<CardVariant, string> = {
  default: 'border border-border/50 shadow-xl shadow-black/20',
  elevated: 'border border-border/30 shadow-2xl shadow-black/30 hover:shadow-amber-500/10 transition-all duration-300',
  glass: 'border border-white/10 shadow-2xl shadow-black/30 hover:border-white/20 hover:bg-white/5 transition-all duration-300',
  bordered: 'border-2 border-border/50 hover:border-accent/50 transition-all duration-300',
  gradient: 'border border-transparent bg-gradient-to-br from-white/5 via-white/3 to-white/10 hover:from-white/10 hover:via-white/5 hover:to-white/20 transition-all duration-300',
};

export function Card({ 
  padding = 'md', 
  variant = 'default', 
  className = '', 
  children, 
  ...rest 
}: CardProps): React.JSX.Element {
  return (
    <div
      {...rest}
      className={`${GLASS_SURFACE_CLASSES} ${VARIANT_CLASSES[variant]} ${PADDING_CLASSES[padding]} ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Card composition components for consistent structure.
 */
export function CardHeader({ className = '', children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div {...rest} className={`flex flex-col gap-2 ${className}`}>
      {children}
    </div>
  );
}

export function CardTitle({ className = '', children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <h3 {...rest} className={`font-heading text-h3 text-foreground ${className}`}>
      {children}
    </h3>
  );
}

export function CardDescription({ className = '', children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <p {...rest} className={`font-body text-body text-muted-foreground ${className}`}>
      {children}
    </p>
  );
}

export function CardContent({ className = '', children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div {...rest} className={`flex-1 ${className}`}>
      {children}
    </div>
  );
}

export function CardFooter({ className = '', children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div 
      {...rest} 
      className={`flex items-center gap-4 pt-4 border-t border-border/50 ${className}`}
    >
      {children}
    </div>
  );
}
