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
