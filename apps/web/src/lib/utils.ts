/**
 * The class-name merger every shadcn/ui component imports.
 *
 * `cn` (published by the shadcn team) is a compiled drop-in for
 * clsx + tailwind-merge, so conditional Tailwind classes merge instead of
 * fighting each other — e.g. `cn('p-2', className)` with `className = 'p-4'`
 * yields `p-4`, not both.
 */
export { cn } from 'cn';
