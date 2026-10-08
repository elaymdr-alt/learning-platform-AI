import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { ProfilePage } from './ProfilePage.js';
import { useAuthStore } from '../lib/auth-store.js';

const USER = {
  user_id: 'usr_1',
  email: 'ada@novalearn.test',
  display_name: 'Ada Lovelace',
  status: 'active' as const,
  created_at: '2026-01-01T00:00:00.000Z',
};

const PROFILE = { learner_id: 'lrn_1', timezone: 'Europe/London', status: 'active' as const };

/** `MemoryRouter` is only for the two closing links. */
function renderPage(): void {
  render(
    <MemoryRouter>
      <ProfilePage />
    </MemoryRouter>,
  );
}

describe('ProfilePage', () => {
  beforeEach(() => {
    useAuthStore.getState().setSession({ token: 'ath_1', user: USER, learnerProfiles: [PROFILE] });
  });

  afterEach(() => {
    useAuthStore.getState().clearSession();
  });

  it('names the signed-in user as the page heading', () => {
    renderPage();
    expect(screen.getByRole('heading', { level: 1, name: 'Ada Lovelace' })).toBeInTheDocument();
  });

  it('shows initials, not an avatar image that would never load', () => {
    renderPage();
    expect(screen.getByText('AL')).toBeInTheDocument();
    expect(document.querySelector('img')).toBeNull();
  });

  it('humanises the server status and formats the signup date', () => {
    renderPage();
    expect(screen.getByText('Active')).toBeInTheDocument();
    expect(screen.getByText(/January 1, 2026/)).toBeInTheDocument();
  });

  it('pairs every account field with a term, not just a paragraph of text', () => {
    renderPage();
    // The details are a record, so they are a description list — a reader using a
    // screen reader gets "Email address: ada@novalearn.test" from the semantics.
    for (const term of ['Display name', 'Email address', 'Account status', 'Member since', 'User ID']) {
      expect(screen.getByRole('term', { name: term })).toBeInTheDocument();
    }
  });

  it('says the record is read-only rather than offering a Save with nowhere to go', () => {
    renderPage();
    expect(screen.getByRole('button')).toBeUndefined();
    expect(screen.getByRole('textbox')).toBeUndefined();
    expect(screen.getByText(/nothing to save to today/i)).toBeInTheDocument();
  });

  it('lists each learner profile with its id and timezone', () => {
    renderPage();
    expect(screen.getByText('Profile 1')).toBeInTheDocument();
    expect(screen.getByText('lrn_1')).toBeInTheDocument();
    expect(screen.getByText('Europe/London')).toBeInTheDocument();
  });

  it('numbers profiles in order, so a second one is not also called "Profile 1"', () => {
    useAuthStore.getState().setSession({
      token: 'ath_1',
      user: USER,
      learnerProfiles: [PROFILE, { ...PROFILE, learner_id: 'lrn_2', timezone: 'Asia/Tokyo' }],
    });

    renderPage();

    expect(screen.getByText('Profile 1')).toBeInTheDocument();
    expect(screen.getByText('Profile 2')).toBeInTheDocument();
    expect(screen.getByText('lrn_2')).toBeInTheDocument();
  });

  it('explains an account with no learner profile instead of rendering an empty list', () => {
    useAuthStore.getState().setSession({ token: 'ath_1', user: USER, learnerProfiles: [] });

    renderPage();

    expect(screen.getByRole('heading', { name: 'No learner profile yet' })).toBeInTheDocument();
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
  });

  it('degrades to a headed page rather than crashing when the session has no user', () => {
    // `ProtectedRoute` only proves a token exists, so this is reachable state —
    // an empty heading beats a blank page.
    useAuthStore.setState({ token: 'ath_1', user: undefined, learnerProfiles: [] });

    renderPage();

    expect(screen.getByRole('heading', { level: 1, name: 'Your account' })).toBeInTheDocument();
    expect(screen.getByText('Not signed in')).toBeInTheDocument();
  });

  it('links onward to settings and pricing', () => {
    renderPage();
    expect(screen.getByRole('link', { name: 'Settings' })).toHaveAttribute('href', '/app/settings');
    expect(screen.getByRole('link', { name: /plans & pricing/i })).toHaveAttribute('href', '/app/pricing');
  });
});