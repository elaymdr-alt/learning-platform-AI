import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useAuthStore } from './auth-store.js';
import { signIn, signUp } from './session.js';

const USER = {
  user_id: 'usr_1',
  email: 'learner@example.com',
  display_name: 'Learner',
  status: 'active',
  created_at: '2026-01-01T00:00:00.000Z',
} as const;

const PROFILE = { learner_id: 'lrn_1', timezone: 'UTC', status: 'active' } as const;

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
}

/** The body `POST /v1/auth/login` returns: a user and a token, but no profiles. */
const LOGIN_BODY = { user: USER, session_token: 'ath_1', expires_at: '2026-02-01T00:00:00.000Z' };
const ME_BODY = { user: USER, learner_profiles: [PROFILE] };

/** Paths of every request `fetch` received, in order. */
function paths(mock: { mock: { calls: unknown[][] } }): string[] {
  return mock.mock.calls.map((call) => String(call[0]));
}

describe('signIn', () => {
  beforeEach(() => useAuthStore.getState().clearSession());
  afterEach(() => {
    vi.unstubAllGlobals();
    useAuthStore.getState().clearSession();
  });

  it('follows login with /me so the store learns the learner id', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValueOnce(json(LOGIN_BODY)).mockResolvedValueOnce(json(ME_BODY));
    vi.stubGlobal('fetch', fetchMock);

    await signIn('learner@example.com', 'correct horse');

    // Neither response alone carries a learner id, and every dashboard query is
    // scoped by one — so the second call is load-bearing, not a nicety.
    expect(paths(fetchMock)).toEqual([
      expect.stringContaining('/v1/auth/login'),
      expect.stringContaining('/v1/auth/me'),
    ]);
    expect(useAuthStore.getState().learnerProfiles).toEqual([PROFILE]);
    expect(useAuthStore.getState().token).toBe('ath_1');
  });

  it('authorizes the /me call with the token it just received', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValueOnce(json(LOGIN_BODY)).mockResolvedValueOnce(json(ME_BODY));
    vi.stubGlobal('fetch', fetchMock);

    await signIn('learner@example.com', 'correct horse');

    const meCall = fetchMock.mock.calls[1] as [string, RequestInit];
    expect((meCall[1].headers as Record<string, string>)['authorization']).toBe('Bearer ath_1');
  });

  it('clears the session when /me fails, so a half-login never outlives the error', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn<typeof fetch>()
        .mockResolvedValueOnce(json(LOGIN_BODY))
        .mockResolvedValueOnce(json({ error: { code: 'INTERNAL', message: 'profile lookup failed' } }, 500)),
    );

    await expect(signIn('learner@example.com', 'correct horse')).rejects.toThrow('profile lookup failed');
    expect(useAuthStore.getState().token).toBeUndefined();
    expect(useAuthStore.getState().learnerProfiles).toEqual([]);
  });

  it('propagates a failed login without touching the store', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>().mockResolvedValueOnce(json({ error: { code: 'UNAUTHORIZED', message: 'invalid credentials' } }, 401)),
    );

    await expect(signIn('learner@example.com', 'wrong')).rejects.toThrow('invalid credentials');
    expect(useAuthStore.getState().token).toBeUndefined();
  });
});

describe('signUp', () => {
  beforeEach(() => useAuthStore.getState().clearSession());
  afterEach(() => {
    vi.unstubAllGlobals();
    useAuthStore.getState().clearSession();
  });

  it('creates the account, then signs in — signup issues no session', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(json({ user: USER, learner_profile: PROFILE }, 201))
      .mockResolvedValueOnce(json(LOGIN_BODY))
      .mockResolvedValueOnce(json(ME_BODY));
    vi.stubGlobal('fetch', fetchMock);

    await signUp('Learner', 'learner@example.com', 'correct horse');

    expect(paths(fetchMock)).toEqual([
      expect.stringContaining('/v1/auth/signup'),
      expect.stringContaining('/v1/auth/login'),
      expect.stringContaining('/v1/auth/me'),
    ]);
    expect(useAuthStore.getState().token).toBe('ath_1');
  });

  it('sends display_name, not a camelCase field the API would reject', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(json({ user: USER, learner_profile: PROFILE }, 201))
      .mockResolvedValueOnce(json(LOGIN_BODY))
      .mockResolvedValueOnce(json(ME_BODY));
    vi.stubGlobal('fetch', fetchMock);

    await signUp('Learner', 'learner@example.com', 'correct horse');

    const signupCall = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(JSON.parse(String(signupCall[1].body))).toEqual({
      email: 'learner@example.com',
      password: 'correct horse',
      display_name: 'Learner',
    });
  });

  it('does not log in when account creation fails', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(json({ error: { code: 'CONFLICT', message: 'email already registered' } }, 409));
    vi.stubGlobal('fetch', fetchMock);

    await expect(signUp('Learner', 'taken@example.com', 'correct horse')).rejects.toThrow('email already registered');
    expect(fetchMock).toHaveBeenCalledOnce();
    expect(useAuthStore.getState().token).toBeUndefined();
  });
});