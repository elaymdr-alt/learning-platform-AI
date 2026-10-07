import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { apiFetch, ApiError } from './api-client.js';
import { useAuthStore } from './auth-store.js';

describe('apiFetch', () => {
  beforeEach(() => {
    useAuthStore.getState().clearSession();
    vi.stubGlobal('fetch', vi.fn());
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('sends no Authorization header when no session is set', async () => {
    (fetch as ReturnType<typeof vi.fn>).mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), { status: 200 }),
    );
    await apiFetch('/v1/domains');
    const [, init] = (fetch as ReturnType<typeof vi.fn>).mock.calls[0] as [string, RequestInit];
    expect((init.headers as Record<string, string>)['authorization']).toBeUndefined();
  });

  it('sends Authorization: Bearer <token> when a session is set', async () => {
    useAuthStore.getState().setSession({
      token: 'ath_test',
      user: { user_id: 'usr_test', email: 'a@example.com', display_name: 'A', status: 'active', created_at: '2026-01-01T00:00:00.000Z' },
      learnerProfiles: [],
    });
    (fetch as ReturnType<typeof vi.fn>).mockResolvedValue(new Response('{}', { status: 200 }));
    await apiFetch('/v1/auth/me');
    const [, init] = (fetch as ReturnType<typeof vi.fn>).mock.calls[0] as [string, RequestInit];
    expect((init.headers as Record<string, string>)['authorization']).toBe('Bearer ath_test');
  });

  it('throws ApiError with the backend error shape on a non-2xx response', async () => {
    // A fresh Response per call: Response.json() consumes the body stream,
    // so a single shared Response instance (mockResolvedValue) cannot serve
    // both assertions below, each of which triggers its own apiFetch call.
    (fetch as ReturnType<typeof vi.fn>).mockImplementation(
      async () =>
        new Response(JSON.stringify({ error: { code: 'UNAUTHORIZED', message: 'nope', retryable: false } }), { status: 401 }),
    );
    await expect(apiFetch('/v1/auth/me')).rejects.toThrow(ApiError);
    await expect(apiFetch('/v1/auth/me')).rejects.toMatchObject({ code: 'UNAUTHORIZED', status: 401 });
  });

  it('resolves with the parsed JSON body on success', async () => {
    (fetch as ReturnType<typeof vi.fn>).mockResolvedValue(
      new Response(JSON.stringify({ domains: [] }), { status: 200 }),
    );
    await expect(apiFetch('/v1/domains')).resolves.toEqual({ domains: [] });
  });
});
