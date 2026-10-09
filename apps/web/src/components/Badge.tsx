import type { ReactNode } from 'react'

/**
 * Manual NovaLearn-token Badge — a pill-shaped status/label component.
 *
 * Follows MASTER.md: one saturated accent element per view. Variant colours
 * are drawn from the shared `tokens.css` palette (accent / primary /
 * secondary / destructive / muted). No `@base-ui/react`, no `class-variance-authority`.
 *
 * Usage: <Badge variant="outline">Active</Badge>
 */
export type BadgeVariant = 'default' | 'primary' | 'secondary' | 'destructive' | 'outline' | 'ghost'

interface BadgeProps {
  readonly variant?: BadgeVariant
  readonly children: ReactNode
  readonly className?: string
}

export function Badge({ variant = 'default', children, className = '' }: BadgeProps): React.JSX.Element {
  const VARIANT_CLASSES: Record<BadgeVariant, string> = {
    default: 'inline-flex items-center justify-center rounded-full px-2.5 py-0.5 text-xs font-medium',
    primary: 'inline-flex items-center justify-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-gradient-to-r from-accent to-amber-600 text-on-accent',
    secondary: 'inline-flex items-center justify-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-card text-foreground border border-border/50 hover:bg-muted hover:border-border',
    destructive: 'inline-flex items-center justify-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-destructive/10 text-destructive border border-destructive/20',
    outline: 'inline-flex items-center justify-center rounded-full px-2.5 py-0.5 text-xs font-medium border border-border/50 bg-transparent hover:bg-muted hover:border-border',
    ghost: 'inline-flex items-center justify-center rounded-full px-2.5 py-0.5 text-xs font-medium hover:bg-muted hover:text-muted-foreground',
  }

  return (
    <span className={`${VARIANT_CLASSES[variant]} ${className}`}>{children}</span>
  )
}