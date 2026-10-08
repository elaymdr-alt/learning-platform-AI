import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';

import { PricingPage } from './PricingPage.js';

/**
 * The page needs no props and no data source — deliberately, because there is no
 * plan or entitlement model in the contracts and no billing route in the API.
 * That constraint is the main thing worth locking down here: if someone later
 * adds a `fetch`, a test below has to notice.
 *
 * `MemoryRouter` is only there for the two closing `<Link>`s; `PricingPage`
 * itself renders the same with or without one.
 */
function renderPage(): void {
  render(
    <MemoryRouter>
      <PricingPage />
    </MemoryRouter>,
  );
}

describe('PricingPage', () => {
  it('leads with what the plans are for, not with a price', () => {
    renderPage();
    expect(screen.getByRole('heading', { level: 1, name: 'What each plan is for' })).toBeInTheDocument();
  });

  it('shows a card per plan', () => {
    renderPage();
    for (const name of ['Free', 'Gold', 'Lifetime']) {
      expect(screen.getByRole('heading', { level: 3, name })).toBeInTheDocument();
    }
  });

  it('marks exactly one plan as recommended', () => {
    renderPage();
    expect(screen.getByText('Recommended')).toBeInTheDocument();
    expect(screen.getAllByText('Recommended')).toHaveLength(1);
  });

  it('states plainly that nothing can be bought, instead of quoting a figure', () => {
    renderPage();

    // The honest version of a price page with no price source: say so on the
    // page, rather than leaving a bare number for a reader to trust.
    expect(screen.getByText(/no amount has been set/i)).toBeInTheDocument();
    expect(screen.getAllByText('Not announced')).toHaveLength(2);
    expect(screen.getByText('£0')).toBeInTheDocument();
  });

  it('disables every call to action — none of them can go anywhere yet', () => {
    renderPage();

    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(3);
    for (const button of buttons) {
      expect(button).toBeDisabled();
    }
  });

  it('compares the plans in a table that names what is included', () => {
    renderPage();

    const table = screen.getByRole('table', { name: /what each novalearn plan includes/i });
    expect(within(table).getByRole('rowheader', { name: 'AI tutor sessions' })).toBeInTheDocument();
    expect(within(table).getByRole('columnheader', { name: 'Lifetime' })).toBeInTheDocument();
  });

  it('marks an absent feature with a dash rather than an empty cell', () => {
    renderPage();

    // "Evidence export as CSV" is in Gold and Lifetime but not Free, so the Free
    // cell must read as absence rather than being left blank.
    const row = screen.getByRole('rowheader', { name: 'Evidence export as CSV' }).closest('tr');
    expect(row).not.toBeNull();
    const cells = within(row as HTMLElement).getAllByRole('cell');
    expect(cells.map((cell) => cell.textContent)).toEqual(['—', 'Included', 'Included']);
  });

  it('sends the reader to the pages that do work', () => {
    renderPage();
    expect(screen.getByRole('link', { name: 'Account settings' })).toHaveAttribute('href', '/app/settings');
    expect(screen.getByRole('link', { name: 'Your profile' })).toHaveAttribute('href', '/app/profile');
  });
});