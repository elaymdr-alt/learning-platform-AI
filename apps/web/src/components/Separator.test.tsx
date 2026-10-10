import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Separator } from './Separator.js';

describe('Separator', () => {
  it('is a separator landmark, not a decorative div', () => {
    render(<Separator />);
    expect(screen.getByRole('separator')).toBeInTheDocument();
  });

  it('is horizontal by default and says so', () => {
    render(<Separator />);

    const separator = screen.getByRole('separator');
    // `aria-orientation` defaults to horizontal in the spec, so leaving it off
    // would still be correct — but stating it means a regression that flips the
    // default fails here instead of reading as intended.
    expect(separator).toHaveAttribute('aria-orientation', 'horizontal');
    expect(separator).toHaveClass('h-px');
  });

  it('draws a vertical rule when asked, and says so', () => {
    render(<Separator orientation="vertical" />);

    const separator = screen.getByRole('separator');
    expect(separator).toHaveAttribute('aria-orientation', 'vertical');
    expect(separator).toHaveClass('w-px');
    expect(separator).not.toHaveClass('h-px');
  });

  it('keeps a caller className alongside the orientation rule', () => {
    render(<Separator className="my-4" />);

    const separator = screen.getByRole('separator');
    expect(separator).toHaveClass('my-4');
    expect(separator).toHaveClass('bg-border');
  });

  it('forwards unknown props to the element', () => {
    // `Separator` is a bare `div` wrapper, so anything a consumer passes must
    // survive — used here for test hooks and for `aria-hidden` on layout-only rules.
    render(<Separator data-testid="divider" aria-hidden="true" />);
    expect(screen.getByTestId('divider')).toBeInTheDocument();
  });
});
