import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { EmptyState } from './EmptyState.js';

describe('EmptyState', () => {
  it('renders the title as an h2 by default, with its description', () => {
    render(<EmptyState title="Nothing yet" description="Start a lesson to see progress." />);

    expect(screen.getByRole('heading', { level: 2, name: 'Nothing yet' })).toBeInTheDocument();
    expect(screen.getByText('Start a lesson to see progress.')).toBeInTheDocument();
  });

  it('lets the host choose an h3 outline level', () => {
    render(<EmptyState title="Nothing yet" description="d" headingLevel={3} />);

    expect(screen.getByRole('heading', { level: 3, name: 'Nothing yet' })).toBeInTheDocument();
  });

  it('hides a decorative icon from assistive tech', () => {
    render(<EmptyState title="t" description="d" icon={<svg data-testid="icon" />} />);

    expect(screen.getByTestId('icon').parentElement).toHaveAttribute('aria-hidden', 'true');
  });

  it('omits the icon plate and action when none are given', () => {
    const { container } = render(<EmptyState title="t" description="d" />);

    expect(container.querySelector('[aria-hidden="true"]')).toBeNull();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('renders the single call to action', () => {
    render(<EmptyState title="t" description="d" action={<button type="button">Begin</button>} />);

    expect(screen.getByRole('button', { name: 'Begin' })).toBeInTheDocument();
  });
});
