import type { HTMLAttributes } from 'react'

/**
 * Manual NovaLearn-token Separator — a simple visual divider.
 *
 * Used to separate content sections in forms and tabs. Thin line with
 * `--color-border` (default) that can be horizontal or vertical per the
 * underlying Tailwind utility. No `@base-ui/react` or extra dependencies.
 */
export interface SeparatorProps extends HTMLAttributes<HTMLDivElement> {
  readonly orientation?: 'horizontal' | 'vertical'
}

export function Separator({ 
  className = '', 
  orientation = 'horizontal', 
  ...props 
}: SeparatorProps): React.JSX.Element {
  const orientationClass = orientation === 'vertical' 
    ? 'w-px h-full bg-border' 
    : 'h-px w-full bg-border'

  return (
    <div
      role="separator"
      aria-orientation={orientation}
      className={`${orientationClass} ${className}`}
      {...props}
    />
  )
}