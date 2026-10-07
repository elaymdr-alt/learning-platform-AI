import type { ReactElement } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, type RenderResult } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useAuthStore } from '../lib/auth-store.js';
import { SignupPage } from './SignupPage.js';

const USER = {
  user_id: 'usr_1',
  email: 'learner@example.com',
  display_name: 'Learner',
  status: 'active',
  created_at: '2026-01-01T00:00:00.000Z',
} as const;

const PROFILE = { learner_id: 'lrn_1', timezone: 'UTC', status: 'active' } as const;

const SIGNUP_BODY = { user: USER, learner_profile: PROFILE };
const LOGIN_BODY = { user: USER, session_token: 'ath_1', expires_at: '2026-02-01T00:00:00.000Z' };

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
  await user.type(screen.getByLabelText('Your name'), 'Learner');
  await user.type(screen.getByLabelText('Email'), 'learner@example.com');
  await user.type(screen.getByLabelText('Password'), 'correct horse');
  await user.click(screen.getByRole('button', { name: 'Create account' }));
}

describe('SignupPage', () => {
  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
    useAuthStore.getState().clearSession();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('rejects an empty form without calling the network', async () => {
    const onAuthenticated = vi.fn();
    renderWithQuery(<SignupPage onAuthenticated={onAuthenticated} />);
    const user = userEvent.setup();

    await user.click(screen.getByRole('button', { name: 'Create account' }));

    expect(await screen.findByText('Enter your name')).toBeInTheDocument();
    expect(screen.getByText('Enter a valid email address')).toBeInTheDocument();
    expect(screen.getByText('Password must be at least 8 characters')).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(onAuthenticated).not.toHaveBeenCalled();
  });

  it('signs the new account in and lands with a usable session', async () => {
    // Signup is a 201 with no session, so the page follows it with a login and
    // a /me read; three calls is the honest shape of this backend.
    fetchMock
      .mockResolvedValueOnce(jsonResponse(SIGNUP_BODY, 201))
      .mockResolvedValueOnce(jsonResponse(LOGIN_BODY))
      .mockResolvedValueOnce(jsonResponse({ user: USER, learner_profiles: [PROFILE] }));

    const onAuthenticated = vi.fn();
    renderWithQuery(<SignupPage onAuthenticated={onAuthenticated} />);
    const user = userEvent.setup();

    await fillAndSubmit(user);

    await waitFor(() => expect(onAuthenticated).toHaveBeenCalledTimes(1));

    expect(fetchMock.mock.calls[0]?.[0]).toContain('/v1/auth/signup');
    expect(fetchMock.mock.calls[1]?.[0]).toContain('/v1/auth/login');
    expect(fetchMock.mock.calls[2]?.[0]).toContain('/v1/auth/me');

    const state = useAuthStore.getState();
    expect(state.token).toBe('ath_1');
    expect(state.learnerProfiles.map((profile) => profile.learner_id)).toEqual(['lrn_1']);
  });

  it('sends display_name in the snake_case the API requires', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(SIGNUP_BODY, 201))
      .mockResolvedValueOnce(jsonResponse(LOGIN_BODY))
      .mockResolvedValueOnce(jsonResponse({ user: USER, learner_profiles: [PROFILE] }));

    renderWithQuery(<SignupPage onAuthenticated={vi.fn()} />);
    const user = userEvent.setup();

    await fillAndSubmit(user);

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(3));
    expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body))).toEqual({
      email: 'learner@example.com',
      password: 'correct horse',
      display_name: 'Learner',
    });
  });

  it('shows a taken email inline on the field and creates no session', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(
        { error: { code: 'CONFLICT', message: 'email already registered: learner@example.com', retryable: false } },
        409,
      ),
    );

    const onAuthenticated = vi.fn();
    renderWithQuery(<SignupPage onAuthenticated={onAuthenticated} />);
    const user = userEvent.setup();

    await fillAndSubmit(user);

    const email = await screen.findByLabelText('Email');
    expect(await screen.findByText(/email already registered/i)).toBeInTheDocument();
    expect(email).toHaveAttribute('aria-invalid', 'true');

    // One call only — the flow stops at the conflict rather than trying to log in.
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(onAuthenticated).not.toHaveBeenCalled();
    expect(useAuthStore.getState().token).toBeUndefined();
  });
});