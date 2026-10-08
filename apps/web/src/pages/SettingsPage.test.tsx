import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { SettingsPage } from './SettingsPage.js';
import { useAuthStore } from '../lib/auth-store.js';
import { THEME_STORAGE_KEY } from '../lib/theme.js';

const SESSION = {
  token: 'ath_1',
  user: {
    user_id: 'usr_1',
    email: 'ada@novalearn.test',
    display_name: 'Ada Lovelace',
    status: 'active' as const,
    created_at: '2026-01-01T00:00:00.000Z',
  },
  learnerProfiles: [{ learner_id: 'lrn_1', timezone: 'Europe/London', status: 'active' as const }],
};

/**
 * A `/login` route exists purely so the sign-out navigation has somewhere real to
 * land: without it `useNavigate` succeeds but the assertion has nothing to read,
 * and "did it actually redirect?" would go untested.
 */
function renderPage(): void {
  render(
    <MemoryRouter initialEntries={['/app/settings']}>
      <Routes>
        <Route path="/app/settings" element={<SettingsPage />} />
        <Route path="/login" element={<p>Sign in again</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('SettingsPage', () => {
  beforeEach(() => {
    window.localStorage.clear();
    delete document.documentElement.dataset.theme;
    useAuthStore.getState().setSession(SESSION);
  });

  afterEach(() => {
    window.localStorage.clear();
    delete document.documentElement.dataset.theme;
    useAuthStore.getState().clearSession();
  });

  it('opens on Appearance and keeps the other panels out of the tab order', () => {
    renderPage();

    expect(screen.getByRole('tab', { name: 'Appearance' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveAccessibleName('Appearance');
    expect(screen.queryByRole('button', { name: 'Sign out' })).not.toBeInTheDocument();
  });

  it('applies the light theme and remembers it when the switch is turned on', async () => {
    renderPage();

    await userEvent.setup().click(screen.getByRole('switch', { name: /light theme/i }));

    // Both writes matter, and in this order: the attribute is what the
    // stylesheet reads now, the key is what survives the reload.
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
  });

  it('starts the switch where the stored preference left the document', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'light');

    renderPage();

    expect(screen.getByRole('switch', { name: /light theme/i })).toHaveAttribute('aria-checked', 'true');
  });

  it('offers no system option, because the stylesheet has no prefers-color-scheme branch', () => {
    renderPage();

    expect(screen.queryByRole('radio', { name: /system/i })).not.toBeInTheDocument();
    expect(screen.getByText(/no.*system option|there is no/i)).toBeInTheDocument();
  });

  it('shows the account record on the Account tab', async () => {
    renderPage();

    await userEvent.setup().click(screen.getByRole('tab', { name: 'Account' }));

    expect(screen.getByRole('tabpanel')).toHaveAccessibleName('Account');
    expect(screen.getByText('ada@novalearn.test')).toBeInTheDocument();
    expect(screen.getByText('lrn_1 · Europe/London')).toBeInTheDocument();
  });

  it('names the real storage keys it writes on the Data & privacy tab', async () => {
    renderPage();

    await userEvent.setup().click(screen.getByRole('tab', { name: /data & privacy/i }));

    expect(screen.getByText('novalearn-auth')).toBeInTheDocument();
    // The theme key is interpolated from the module, so this fails if the panel
    // ever drifts from what `lib/theme.ts` actually writes.
    expect(screen.getByText(THEME_STORAGE_KEY)).toBeInTheDocument();
  });

  it('signs out, clearing the session and keeping the display preference', async () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'light');
    renderPage();

    await userEvent.setup().click(screen.getByRole('tab', { name: 'Account' }));
    await userEvent.setup().click(screen.getByRole('button', { name: 'Sign out' }));

    expect(screen.getByText('Sign in again')).toBeInTheDocument();
    expect(useAuthStore.getState().token).toBeUndefined();
    expect(useAuthStore.getState().user).toBeUndefined();
    // A theme is not part of your identity, so signing out must not reset it.
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
  });
});