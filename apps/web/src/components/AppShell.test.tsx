import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';

import { useAuthStore } from '../lib/auth-store.js';
import { AppShell } from './AppShell.js';

const NAV_LABELS = ['Explore', 'My Learning', 'AI Tutor', 'Progress', 'Community'] as const;

function signIn(): void {
  useAuthStore.getState().setSession({
    token: 'ath_x',
    user: {
      user_id: 'usr_x',
      email: 'x@example.com',
      display_name: 'Ada Lovelace',
      status: 'active',
      created_at: '2026-01-01T00:00:00.000Z',
    },
    learnerProfiles: [],
  });
}

describe('AppShell', () => {
  beforeEach(() => {
    useAuthStore.getState().clearSession();
  });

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

  it("shows the logged-in user's display name", () => {
    signIn();
    render(
      <MemoryRouter>
        <AppShell>content</AppShell>
      </MemoryRouter>,
    );

    expect(screen.getByText('Ada Lovelace')).toBeInTheDocument();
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
    for (const label of ['Explore', 'AI Tutor', 'Community']) {
      expect(screen.getByRole('link', { name: new RegExp(label) })).not.toHaveAttribute('aria-current');
    }
  });

  it('clears the session and returns to the login page on logout', async () => {
    const user = userEvent.setup();
    signIn();
    render(
      <MemoryRouter initialEntries={['/app/dashboard']}>
        <Routes>
          <Route
            path="/app/dashboard"
            element={
              <AppShell>
                <p>dashboard</p>
              </AppShell>
            }
          />
          <Route path="/login" element={<p>sign in here</p>} />
        </Routes>
      </MemoryRouter>,
    );

    await user.click(screen.getByRole('button', { name: 'Log out' }));

    expect(useAuthStore.getState().token).toBeUndefined();
    expect(useAuthStore.getState().user).toBeUndefined();
    expect(screen.getByText('sign in here')).toBeInTheDocument();
  });
});