import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { App } from './App.js';
import { useAuthStore } from './lib/auth-store.js';

const USER = {
  user_id: 'usr_1',
  email: 'learner@example.com',
  display_name: 'Learner',
  status: 'active',
  created_at: '2026-01-01T00:00:00.000Z',
} as const;

const PROFILE = { learner_id: 'lrn_1', timezone: 'UTC', status: 'active' } as const;

function signIn(): void {
  useAuthStore.getState().setSession({ token: 'ath_1', user: USER, learnerProfiles: [PROFILE] });
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

/**
 * A brand-new learner: enrolled in nothing, with no evidence. Every dashboard
 * request answers 200 with an empty shape rather than failing, so the routing
 * assertions below are about routing and never about data.
 *
 * `mockImplementation` rather than `mockResolvedValue` on purpose: the dashboard
 * fires more than one request, and a single `Response` object shared across them
 * can only be read once — the second request would come back with no body.
 */
function stubEmptyLearner(): void {
  const fetchMock = vi
    .fn<typeof fetch>()
    .mockImplementation(async () => jsonResponse({ state: { domains: {} }, evidence: [] }));
  vi.stubGlobal('fetch', fetchMock);
}

function renderApp(path: string) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  window.history.pushState({}, '', path);
  return render(
    <QueryClientProvider client={client}>
      <App />
    </QueryClientProvider>,
  );
}

describe('App routing', () => {
  beforeEach(() => {
    useAuthStore.getState().clearSession();
    stubEmptyLearner();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    useAuthStore.getState().clearSession();
  });

  it('redirects an unauthenticated visitor at the root to /login', () => {
    renderApp('/');
    expect(screen.getByRole('heading', { name: /welcome back/i })).toBeInTheDocument();
  });

  it('sends an unauthenticated visitor away from a protected route', () => {
    renderApp('/app/dashboard');
    expect(screen.getByRole('heading', { name: /welcome back/i })).toBeInTheDocument();
  });

  it('lands an authenticated visitor at the dashboard inside the app shell', async () => {
    signIn();
    renderApp('/');
    expect(await screen.findByRole('heading', { name: /my learning/i }, { timeout: 5000 })).toBeInTheDocument();
    // The shell is what makes this the app rather than a bare page.
    expect(screen.getByRole('navigation', { name: 'Primary' })).toBeInTheDocument();
  });

  it('redirects /app/learning to the dashboard, since My Learning *is* the dashboard', async () => {
    signIn();
    renderApp('/app/learning');
    expect(await screen.findByRole('heading', { name: /my learning/i }, { timeout: 5000 })).toBeInTheDocument();
  });

  it('sends an unknown URL inside /app back to the dashboard', async () => {
    signIn();
    renderApp('/app/nonsense');
    expect(await screen.findByRole('heading', { name: /my learning/i }, { timeout: 5000 })).toBeInTheDocument();
  });

  it('shows the Explore catalogue for the explore route', async () => {
    signIn();
    renderApp('/app/explore');
    expect(await screen.findByRole('heading', { level: 1, name: 'Explore' })).toBeInTheDocument();
  });

  it('navigates from the login form into the dashboard', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(jsonResponse({ user: USER, session_token: 'ath_1', expires_at: '2026-02-01T00:00:00.000Z' }))
      .mockResolvedValueOnce(jsonResponse({ user: USER, learner_profiles: [PROFILE] }))
      .mockImplementation(async () => jsonResponse({ state: { domains: {} }, evidence: [] }));
    vi.stubGlobal('fetch', fetchMock);

    renderApp('/login');
    const user = userEvent.setup();

    await user.type(screen.getByLabelText('Email'), 'learner@example.com');
    await user.type(screen.getByLabelText('Password'), 'correct horse');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByRole('heading', { name: /my learning/i }, { timeout: 5000 })).toBeInTheDocument();
  });

  it('returns to /login after logging out, without leaving a stale shell', async () => {
    signIn();
    renderApp('/app/dashboard');
    await screen.findByRole('heading', { name: /my learning/i }, { timeout: 5000 });

    await userEvent.setup().click(screen.getByRole('button', { name: 'Log out' }));

    await waitFor(() => expect(screen.getByRole('heading', { name: /welcome back/i })).toBeInTheDocument());
    expect(screen.queryByRole('navigation', { name: 'Primary' })).not.toBeInTheDocument();
    expect(useAuthStore.getState().token).toBeUndefined();
  });
});
