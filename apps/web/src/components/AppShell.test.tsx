import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';

import { AppShell } from './AppShell.js';

const NAV_LABELS = ['Courses', 'Today', 'Practice', 'AI Tutor', 'Assessor', 'My Learning', 'Explore', 'Progress'] as const;

describe('AppShell', () => {
  it('renders every nav item from the reference structure', () => {
    render(
      <MemoryRouter>
        <AppShell>content</AppShell>
      </MemoryRouter>,
    );

    for (const label of NAV_LABELS) {
      expect(screen.getByRole('link', { name: new RegExp(label) })).toBeInTheDocument();
    }
  });

  it('renders the routed page as children', () => {
    render(
      <MemoryRouter>
        <AppShell>
          <p>page body</p>
        </AppShell>
      </MemoryRouter>,
    );

    expect(screen.getByText('page body')).toBeInTheDocument();
  });

  it('marks only the current section as active', () => {
    render(
      <MemoryRouter initialEntries={['/app/progress']}>
        <AppShell>content</AppShell>
      </MemoryRouter>,
    );

    // `NavLink` sets `aria-current="page"` on the matched link; the rest must
    // not claim it, or assistive tech announces five current sections at once.
    expect(screen.getByRole('link', { name: /Progress/ })).toHaveAttribute('aria-current', 'page');
    for (const label of ['Explore', 'AI Tutor']) {
      expect(screen.getByRole('link', { name: new RegExp(label) })).not.toHaveAttribute('aria-current');
    }
  });
});