import { describe, expect, it } from 'vitest';

import { InMemoryAccountStore } from './in-memory-accounts.js';

function user(overrides: Partial<Parameters<InMemoryAccountStore['users']['create']>[0]> = {}) {
  return {
    user_id: 'usr_test0001',
    email: 'ada@example.com',
    display_name: 'Ada',
    status: 'active' as const,
    created_at: '2026-09-17T00:00:00.000Z',
    ...overrides,
  };
}

describe('InMemoryAccountStore', () => {
  it('creates and reads a user by id and by email', async () => {
    const store = new InMemoryAccountStore();
    await store.users.create(user());

    expect((await store.users.getById('usr_test0001'))?.email).toBe('ada@example.com');
    expect((await store.users.getByEmail('ada@example.com'))?.user_id).toBe('usr_test0001');
    expect(await store.users.getByEmail('nobody@example.com')).toBeUndefined();
  });

  it('rejects a duplicate email', async () => {
    const store = new InMemoryAccountStore();
    await store.users.create(user());
    await expect(store.users.create(user({ user_id: 'usr_test0002' }))).rejects.toThrow(/email/i);
  });

  it('updates status', async () => {
    const store = new InMemoryAccountStore();
    await store.users.create(user());
    await store.users.updateStatus('usr_test0001', 'suspended');
    expect((await store.users.getById('usr_test0001'))?.status).toBe('suspended');
  });

  it('sets and reads a credential, keyed by user id', async () => {
    const store = new InMemoryAccountStore();
    await store.credentials.set({
      user_id: 'usr_test0001',
      password_hash: 'hash',
      password_updated_at: '2026-09-17T00:00:00.000Z',
    });
    expect((await store.credentials.getByUserId('usr_test0001'))?.password_hash).toBe('hash');
  });

  it('creates, reads and revokes a session', async () => {
    const store = new InMemoryAccountStore();
    await store.sessions.create({
      session_id: 'ath_test0001',
      user_id: 'usr_test0001',
      issued_at: '2026-09-17T00:00:00.000Z',
      expires_at: '2026-10-17T00:00:00.000Z',
      revoked_at: null,
    });
    expect((await store.sessions.getById('ath_test0001'))?.revoked_at).toBeNull();

    await store.sessions.revoke('ath_test0001', '2026-09-18T00:00:00.000Z');
    expect((await store.sessions.getById('ath_test0001'))?.revoked_at).toBe('2026-09-18T00:00:00.000Z');
  });

  it('creates a learner profile and lists profiles by user', async () => {
    const store = new InMemoryAccountStore();
    await store.learnerProfiles.create({
      learner_id: 'lrn_test0001',
      user_id: 'usr_test0001',
      timezone: 'UTC',
      preferences: {},
      status: 'active',
      created_at: '2026-09-17T00:00:00.000Z',
    });
    expect((await store.learnerProfiles.getById('lrn_test0001'))?.user_id).toBe('usr_test0001');
    expect(await store.learnerProfiles.listByUser('usr_test0001')).toHaveLength(1);
  });

  it('transaction runs work against the same store (no real isolation, documented)', async () => {
    const store = new InMemoryAccountStore();
    const result = await store.transaction(async (tx) => {
      await tx.users.create(user());
      return 'done';
    });
    expect(result).toBe('done');
    expect(await store.users.getById('usr_test0001')).toBeDefined();
  });
});

describe('InMemoryAccountStore.purgeLearner (identity erasure, lrn_ vs usr_)', () => {
  // Regression guard for the identity-purge bug: signup provisions a `usr_…`
  // account and a `lrn_…` learner profile as different IDs, so erasure must
  // resolve the owning account through `learner_profile` — deleting on
  // `user_id = <learnerId>` used to silently remove nothing.
  function erasureFixture() {
    const account = {
      user_id: 'usr_erasure1',
      email: 'erasure@example.com',
      display_name: 'Erasure',
      status: 'active' as const,
      created_at: '2026-09-17T00:00:00.000Z',
    };
    const seed = async (store: InMemoryAccountStore) => {
      await store.users.create(account);
      await store.credentials.set({
        user_id: account.user_id,
        password_hash: 'hash',
        password_updated_at: '2026-09-17T00:00:00.000Z',
      });
      await store.sessions.create({
        session_id: 'ath_erasure1',
        user_id: account.user_id,
        issued_at: '2026-09-17T00:00:00.000Z',
        expires_at: '2026-10-17T00:00:00.000Z',
        revoked_at: null,
      });
      await store.learnerProfiles.create({
        learner_id: 'lrn_erasure1',
        user_id: account.user_id,
        timezone: 'UTC',
        preferences: {},
        status: 'active',
        created_at: '2026-09-17T00:00:00.000Z',
      });
    };
    return { account, seed };
  }

  it('erases the owning account when the learner was its only profile', async () => {
    const store = new InMemoryAccountStore();
    const { account, seed } = erasureFixture();
    await seed(store);

    await store.purgeLearner('lrn_erasure1');

    expect(await store.learnerProfiles.getById('lrn_erasure1')).toBeUndefined();
    expect(await store.users.getById(account.user_id)).toBeUndefined();
    // The email index must be cleared too, or re-signup would collide.
    expect(await store.users.getByEmail('erasure@example.com')).toBeUndefined();
    expect(await store.credentials.getByUserId(account.user_id)).toBeUndefined();
    expect(await store.sessions.getById('ath_erasure1')).toBeUndefined();
  });

  it('keeps the account when another learner profile still owns it', async () => {
    const store = new InMemoryAccountStore();
    const { account, seed } = erasureFixture();
    await seed(store);
    await store.learnerProfiles.create({
      learner_id: 'lrn_erasure2',
      user_id: account.user_id,
      timezone: 'UTC',
      preferences: {},
      status: 'active',
      created_at: '2026-09-17T00:00:00.000Z',
    });

    await store.purgeLearner('lrn_erasure1');

    expect(await store.learnerProfiles.getById('lrn_erasure1')).toBeUndefined();
    expect(await store.learnerProfiles.getById('lrn_erasure2')).toBeDefined();
    expect(await store.users.getById(account.user_id)).toBeDefined();
    expect(await store.users.getByEmail('erasure@example.com')).toBeDefined();
    expect(await store.credentials.getByUserId(account.user_id)).toBeDefined();
    expect(await store.sessions.getById('ath_erasure1')).toBeDefined();
  });

  it('is a no-op for an unknown learner ID and stays usable', async () => {
    const store = new InMemoryAccountStore();
    await store.purgeLearner('lrn_missing001');
    await store.users.create(user());
    expect(await store.users.getById('usr_test0001')).toBeDefined();
  });
});
