import { createHash } from 'node:crypto';

import { describe, expect, it } from 'vitest';

import { InMemoryAccountStore } from '@lpa/persistence';
import { newId, systemClock } from '@lpa/shared-kernel';

import { AuthService } from './auth-service.js';

function service() {
  return new AuthService({
    store: new InMemoryAccountStore(),
    clock: systemClock,
    idGenerator: newId,
  });
}

/** Same as `service()` but exposes the store so tests can inspect it at rest. */
function serviceWithStore() {
  const store = new InMemoryAccountStore();
  const auth = new AuthService({ store, clock: systemClock, idGenerator: newId });
  return { auth, store };
}

describe('AuthService', () => {
  it('signup creates a user, a credential and one learner profile', async () => {
    const auth = service();
    const result = await auth.signup({ email: 'ada@example.com', password: 'a-strong-password', displayName: 'Ada' });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.user.email).toBe('ada@example.com');
    expect(result.value.learnerProfile.user_id).toBe(result.value.user.user_id);
  });

  it('signup rejects a duplicate email', async () => {
    const auth = service();
    await auth.signup({ email: 'ada@example.com', password: 'a-strong-password', displayName: 'Ada' });
    const second = await auth.signup({ email: 'ada@example.com', password: 'another-password', displayName: 'Ada2' });
    expect(second.ok).toBe(false);
  });

  it('treats Ada@x.com and ada@x.com as one account (Task 4.4: emails are normalized)', async () => {
    const { auth, store } = serviceWithStore();

    const first = await auth.signup({ email: 'Ada@x.com', password: 'a-strong-password', displayName: 'Ada' });
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    // Stored row carries the normalized email, not the casing the user typed.
    expect(first.value.user.email).toBe('ada@x.com');

    // A second signup with different casing hits the same account (CONFLICT),
    // it does not create a second one.
    const duplicate = await auth.signup({ email: 'ada@x.com', password: 'another-password', displayName: 'Ada2' });
    expect(duplicate.ok).toBe(false);
    if (duplicate.ok) return;
    expect(duplicate.error).toMatchObject({ code: 'CONFLICT' });

    // Login with yet another casing still resolves the stored account.
    const login = await auth.login({ email: 'Ada@X.com', password: 'a-strong-password' });
    expect(login.ok).toBe(true);

    // At rest there is exactly one row, keyed by the normalized email.
    expect((await store.users.getByEmail('ada@x.com'))?.user_id).toBe(first.value.user.user_id);
  });

  it('login issues a session for correct credentials and fails for wrong ones', async () => {
    const auth = service();
    await auth.signup({ email: 'ada@example.com', password: 'a-strong-password', displayName: 'Ada' });

    const good = await auth.login({ email: 'ada@example.com', password: 'a-strong-password' });
    expect(good.ok).toBe(true);
    if (good.ok) expect(good.value.session.user_id).toBe(good.value.user.user_id);

    const bad = await auth.login({ email: 'ada@example.com', password: 'wrong' });
    expect(bad.ok).toBe(false);
  });

  it('login fails for an email that was never registered', async () => {
    const auth = service();
    const result = await auth.login({ email: 'nobody@example.com', password: 'anything' });
    expect(result.ok).toBe(false);
  });

  it('login returns an identical error for a wrong password and for an unregistered email (no user-enumeration signal in the response body)', async () => {
    const auth = service();
    await auth.signup({ email: 'ada@example.com', password: 'a-strong-password', displayName: 'Ada' });

    const wrongPassword = await auth.login({ email: 'ada@example.com', password: 'wrong' });
    const unknownEmail = await auth.login({ email: 'nobody@example.com', password: 'anything' });

    expect(wrongPassword.ok).toBe(false);
    expect(unknownEmail.ok).toBe(false);
    if (wrongPassword.ok || unknownEmail.ok) return;
    expect(wrongPassword.error).toEqual(unknownEmail.error);
  });

  it('me resolves the account and its learner profiles from a valid session', async () => {
    const auth = service();
    await auth.signup({ email: 'ada@example.com', password: 'a-strong-password', displayName: 'Ada' });
    const login = await auth.login({ email: 'ada@example.com', password: 'a-strong-password' });
    if (!login.ok) throw new Error('login failed');

    const me = await auth.me(login.value.session.session_id);
    expect(me.ok).toBe(true);
    if (me.ok) {
      expect(me.value.user.email).toBe('ada@example.com');
      expect(me.value.learnerProfiles).toHaveLength(1);
    }
  });

  it('logout revokes the session; me then fails', async () => {
    const auth = service();
    await auth.signup({ email: 'ada@example.com', password: 'a-strong-password', displayName: 'Ada' });
    const login = await auth.login({ email: 'ada@example.com', password: 'a-strong-password' });
    if (!login.ok) throw new Error('login failed');

    await auth.logout(login.value.session.session_id);
    const me = await auth.me(login.value.session.session_id);
    expect(me.ok).toBe(false);
  });

  it('me fails for an unknown session id', async () => {
    const auth = service();
    const me = await auth.me('ath_doesnotexist0001');
    expect(me.ok).toBe(false);
  });

  it('provisionLearner adds a second learner profile to an existing account', async () => {
    const auth = service();
    const signup = await auth.signup({ email: 'ada@example.com', password: 'a-strong-password', displayName: 'Ada' });
    if (!signup.ok) throw new Error('signup failed');

    const second = await auth.provisionLearner(signup.value.user.user_id);
    expect(second.ok).toBe(true);

    const profiles = await auth.listLearnerProfiles(signup.value.user.user_id);
    expect(profiles).toHaveLength(2);
  });
});

describe('AuthService session tokens (audit 4.1)', () => {
  const credentials = { email: 'ada@example.com', password: 'a-strong-password', displayName: 'Ada' };

  /** The stored row id for a raw token: `ath_` + SHA-256(token). */
  function storedId(token: string): string {
    return `ath_${createHash('sha256').update(token, 'utf8').digest('hex')}`;
  }

  it('issues a 256-bit bearer token: ath_ followed by 64 hex characters', async () => {
    const { auth } = serviceWithStore();
    await auth.signup(credentials);
    const login = await auth.login({ email: credentials.email, password: credentials.password });

    expect(login.ok).toBe(true);
    if (!login.ok) return;
    expect(login.value.session.session_id).toMatch(/^ath_[0-9a-f]{64}$/);
  });

  it('stores only SHA-256(token): the raw token is not a valid row id, but still resolves for the client', async () => {
    const { auth, store } = serviceWithStore();
    await auth.signup(credentials);
    const login = await auth.login({ email: credentials.email, password: credentials.password });
    if (!login.ok) throw new Error('login failed');
    const token = login.value.session.session_id;

    expect(await store.sessions.getById(storedId(token))).toBeDefined();
    expect(await store.sessions.getById(token)).toBeUndefined();

    const me = await auth.me(token);
    expect(me.ok).toBe(true);
  });

  it('logout presented with the raw token revokes the stored row', async () => {
    const { auth, store } = serviceWithStore();
    await auth.signup(credentials);
    const login = await auth.login({ email: credentials.email, password: credentials.password });
    if (!login.ok) throw new Error('login failed');
    const token = login.value.session.session_id;

    await auth.logout(token);

    expect((await store.sessions.getById(storedId(token)))?.revoked_at).not.toBeNull();
    expect((await auth.me(token)).ok).toBe(false);
  });
});
