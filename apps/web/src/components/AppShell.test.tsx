import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';

import { AppShell } from './AppShell.js';

const NAV_LABELS = ['Today', 'Courses', 'Practice', 'Progress', 'Teacher'] as const;

describe('AppShell', () => {
  it('renders exactly the five main sections', () => {
    render(
      <MemoryRouter>
        <AppShell>content</AppShell>
      </MemoryRouter>,
    );

    for (const label of NAV_LABELS) {
      expect(screen.getByRole('link', { name: new RegExp(label) })).toBeInTheDocument();
    }
    // The dead and duplicate entries are gone, not merely hidden.
    for (const gone of ['Explore', 'My Learning', 'Assessor']) {
      expect(screen.queryByRole('link', { name: new RegExp(gone) })).not.toBeInTheDocument();
    }
  });

  it('offers the teacher from every page', () => {
    render(
      <MemoryRouter>
        <AppShell>content</AppShell>
      </MemoryRouter>,
    );

    expect(screen.getByRole('button', { name: 'Ask the teacher' })).toBeInTheDocument();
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
    for (const label of ['Today', 'Teacher']) {
      expect(screen.getByRole('link', { name: new RegExp(label) })).not.toHaveAttribute('aria-current');
    }
  });
});