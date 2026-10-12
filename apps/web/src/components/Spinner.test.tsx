import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Spinner } from './Spinner.js';

describe('Spinner', () => {
  it('is a status region with a default accessible label', () => {
    render(<Spinner />);

    expect(screen.getByRole('status')).toHaveTextContent('Loading…');
  });

  it('announces a custom label instead of going silent', () => {
    render(<Spinner label="Saving profile" />);

    expect(screen.getByRole('status')).toHaveTextContent('Saving profile');
    expect(screen.getByText('Saving profile')).toHaveClass('sr-only');
  });

  it('hides the ring from assistive tech', () => {
    const { container } = render(<Spinner />);

    expect(container.querySelector('[aria-hidden="true"]')).toHaveClass('animate-spin');
  });

  it.each([
    ['sm', 'size-4'],
    ['md', 'size-5'],
    ['lg', 'size-6'],
  ] as const)('sizes %s with %s', (size, cls) => {
    const { container } = render(<Spinner size={size} />);

    expect(container.querySelector('[aria-hidden="true"]')).toHaveClass(cls);
  });
});
