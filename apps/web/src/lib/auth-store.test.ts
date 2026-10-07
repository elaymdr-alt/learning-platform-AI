import { beforeEach, describe, expect, it } from 'vitest';

import { useAuthStore } from './auth-store.js';

describe('useAuthStore', () => {
  beforeEach(() => {
    useAuthStore.getState().clearSession();
  });

  it('starts with no session', () => {
    expect(useAuthStore.getState().token).toBeUndefined();
  });

  it('setSession populates token, user and learnerProfiles', () => {
    useAuthStore.getState().setSession({
      token: 'ath_x',
      user: { user_id: 'usr_x', email: 'x@example.com', display_name: 'X', status: 'active', created_at: '2026-01-01T00:00:00.000Z' },
      learnerProfiles: [{ learner_id: 'lrn_x', timezone: 'UTC', status: 'active' }],
    });
    const state = useAuthStore.getState();
    expect(state.token).toBe('ath_x');
    expect(state.learnerProfiles).toHaveLength(1);
  });

  it('clearSession resets everything', () => {
    useAuthStore.getState().setSession({
      token: 'ath_x',
      user: { user_id: 'usr_x', email: 'x@example.com', display_name: 'X', status: 'active', created_at: '2026-01-01T00:00:00.000Z' },
      learnerProfiles: [],
    });
    useAuthStore.getState().clearSession();
    expect(useAuthStore.getState().token).toBeUndefined();
  });
});
