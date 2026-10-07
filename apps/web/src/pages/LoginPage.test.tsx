import type { ReactElement } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, type RenderResult } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useAuthStore } from '../lib/auth-store.js';
import { LoginPage } from './LoginPage.js';

const LOGIN_USER = {
  user_id: 'usr_1',
  email: 'learner@example.com',
  display_name: 'Learner',
  status: 'active',
  created_at: '2026-01-01T00:00:00.000Z',
} as const;

const PROFILE = { learner_id: 'lrn_1', timezone: 'UTC', status: 'active' } as const;

const LOGIN_BODY = {
  user: LOGIN_USER,
  session_token: 'ath_1',
  expires_at: '2026-02-01T00:00:00.000Z',
};

const fetchMock = vi.fn<typeof fetch>();

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

function renderWithQuery(ui: ReactElement): RenderResult {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

async function fillAndSubmit(user: ReturnType<typeof userEvent.setup>): Promise<void> {
  await user.type(screen.getByLabelText('Email'), 'learner@example.com');
  await user.type(screen.getByLabelText('Password'), 'correct horse');
  await user.click(screen.getByRole('button', { name: 'Log in' }));
}

describe('LoginPage', () => {
  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
    useAuthStore.getState().clearSession();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('stores a complete session — token and learner profiles — before reporting success', async () => {
    // Login returns a session but no learner profiles, and the dashboard's
    // queries are scoped to a learner_id. The /me round-trip is what closes
    // that gap, so this asserts the whole chain rather than just the token.
    fetchMock
      .mockResolvedValueOnce(jsonResponse(LOGIN_BODY))
      .mockResolvedValueOnce(jsonResponse({ user: LOGIN_USER, learner_profiles: [PROFILE] }));

    const onAuthenticated = vi.fn();
    renderWithQuery(<LoginPage onAuthenticated={onAuthenticated} />);
    const user = userEvent.setup();

    await fillAndSubmit(user);

    await waitFor(() => expect(onAuthenticated).toHaveBeenCalledTimes(1));

    expect(fetchMock.mock.calls[0]?.[0]).toContain('/v1/auth/login');
    expect(fetchMock.mock.calls[1]?.[0]).toContain('/v1/auth/me');

    const state = useAuthStore.getState();
    expect(state.token).toBe('ath_1');
    expect(state.user?.email).toBe('learner@example.com');
    expect(state.learnerProfiles.map((profile) => profile.learner_id)).toEqual(['lrn_1']);
  });

  it('sends the session token as a bearer header on the /me request', async () => {
    // /me is the first authenticated request the app makes, so it only works if
    // the token is committed to the store before that call is issued.
    fetchMock
      .mockResolvedValueOnce(jsonResponse(LOGIN_BODY))
      .mockResolvedValueOnce(jsonResponse({ user: LOGIN_USER, learner_profiles: [PROFILE] }));

    renderWithQuery(<LoginPage onAuthenticated={vi.fn()} />);
    const user = userEvent.setup();

    await fillAndSubmit(user);

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(fetchMock.mock.calls[1]?.[1]?.headers).toMatchObject({
      authorization: 'Bearer ath_1',
    });
  });

  it('rejects an invalid email without calling the network', async () => {
    const onAuthenticated = vi.fn();
    renderWithQuery(<LoginPage onAuthenticated={onAuthenticated} />);
    const user = userEvent.setup();

    await user.type(screen.getByLabelText('Email'), 'not-an-email');
    await user.type(screen.getByLabelText('Password'), 'correct horse');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByText('Enter a valid email address')).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(onAuthenticated).not.toHaveBeenCalled();
  });

  it("surfaces the server's 401 message and leaves the store empty", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({ error: { code: 'UNAUTHORIZED', message: 'invalid email or password', retryable: false } }, 401),
    );

    const onAuthenticated = vi.fn();
    renderWithQuery(<LoginPage onAuthenticated={onAuthenticated} />);
    const user = userEvent.setup();

    await fillAndSubmit(user);

    expect(await screen.findByRole('alert')).toHaveTextContent(/invalid email or password/i);
    expect(onAuthenticated).not.toHaveBeenCalled();
    expect(useAuthStore.getState().token).toBeUndefined();
  });

  it('discards the half-built session when /me fails', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(LOGIN_BODY))
      .mockResolvedValueOnce(jsonResponse({ error: { code: 'INTERNAL', message: 'boom', retryable: true } }, 500));

    const onAuthenticated = vi.fn();
    renderWithQuery(<LoginPage onAuthenticated={onAuthenticated} />);
    const user = userEvent.setup();

    await fillAndSubmit(user);

    expect(await screen.findByRole('alert')).toHaveTextContent(/boom/i);
    expect(onAuthenticated).not.toHaveBeenCalled();
    expect(useAuthStore.getState().token).toBeUndefined();
    expect(useAuthStore.getState().learnerProfiles).toEqual([]);
  });
});