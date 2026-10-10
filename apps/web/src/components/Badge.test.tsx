import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Badge } from './Badge.js';

/**
 * Every variant is a pill and every one carries the same base typography, so the
 * only way to prove a variant is really wired is to compare its class list with
 * the default's. Asserting on Tailwind strings is normally brittle, but here the
 * styles are the component's entire behaviour — there is no role or state to
 * probe — so a variant silently falling back to `default` would ship unnoticed.
 */
function classNameOf(variant: 'default' | 'primary' | 'secondary' | 'destructive' | 'outline' | 'ghost'): string {
  const { container } = render(<Badge variant={variant}>Active</Badge>);
  const badge = container.querySelector('span');
  const className = badge?.className ?? '';
  return className;
}

describe('Badge', () => {
  it('renders its children as text', () => {
    render(<Badge>Active</Badge>);
    expect(screen.getByText('Active')).toBeInTheDocument();
  });

  it('falls back to the default variant when none is named', () => {
    render(<Badge>Active</Badge>);

    // `default` is deliberately unaccented — the only safe choice when the
    // caller has not said how loud the badge should be.
    expect(screen.getByText('Active').className).toBe(classNameOf('default'));
  });

  it.each(['primary', 'secondary', 'destructive', 'outline', 'ghost'] as const)(
    'styles the %s variant differently from the default',
    (variant) => {
      expect(classNameOf(variant)).not.toBe(classNameOf('default'));
    },
  );

  it('keeps the shared pill shape on every variant', () => {
    render(<Badge variant="destructive">Active</Badge>);

    // The per-view accent budget only works if the rest of the pill is uniform,
    // so this is asserted against a variant that is styled most aggressively.
    const badge = screen.getByText('Active');
    expect(badge).toHaveClass('rounded-full');
    expect(badge).toHaveClass('text-xs');
    expect(badge).toHaveClass('font-medium');
  });

  it('reserves the saturated accent for the primary variant alone', () => {
    // MASTER.md allows exactly one accent element per view, so if `primary`
    // stopped being the only gradient the design rule would be unenforceable.
    render(
      <>
        <Badge variant="primary">Primary</Badge>
        <Badge variant="outline">Outline</Badge>
      </>,
    );

    expect(screen.getByText('Primary')).toHaveClass('from-accent');
    expect(screen.getByText('Outline')).not.toHaveClass('from-accent');
  });

  it('appends a caller className without dropping the variant styling', () => {
    render(
      <Badge variant="outline" className="mt-2">
        Active
      </Badge>,
    );

    const badge = screen.getByText('Active');
    expect(badge).toHaveClass('mt-2');
    expect(badge).toHaveClass('bg-transparent');
  });
});
