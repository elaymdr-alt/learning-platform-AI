import type { AuthSession, LearnerProfile, UserAccount, UserCredential } from '@lpa/contracts';

/**
 * Identity persistence contracts — separate from `DataStore` (learning-domain
 * data) on purpose: accounts are a different plane (master §10). Implemented
 * by both `InMemoryAccountStore` (dev/test) and `PostgresAccountStore`
 * (production, once `prv_persistence-postgres` is approved — it now is).
 */

export interface UserRepository {
  create(user: UserAccount): Promise<UserAccount>;
  getById(userId: string): Promise<UserAccount | undefined>;
  getByEmail(email: string): Promise<UserAccount | undefined>;
  updateStatus(userId: string, status: UserAccount['status']): Promise<void>;
  purgeByLearner(learnerId: string): Promise<void>;
}

export interface CredentialRepository {
  /** Upsert: signup creates one, a future "change password" replaces it. */
  set(credential: UserCredential): Promise<UserCredential>;
  getByUserId(userId: string): Promise<UserCredential | undefined>;
  purgeByLearner(learnerId: string): Promise<void>;
}

export interface SessionRepository {
  create(session: AuthSession): Promise<AuthSession>;
  getById(sessionId: string): Promise<AuthSession | undefined>;
  revoke(sessionId: string, revokedAt: string): Promise<void>;
  purgeByLearner(learnerId: string): Promise<void>;
}

export interface LearnerProfileRepository {
  create(profile: LearnerProfile): Promise<LearnerProfile>;
  getById(learnerId: string): Promise<LearnerProfile | undefined>;
  listByUser(userId: string): Promise<readonly LearnerProfile[]>;
  purgeByLearner(learnerId: string): Promise<void>;
}

export interface AccountStore {
  readonly users: UserRepository;
  readonly credentials: CredentialRepository;
  readonly sessions: SessionRepository;
  readonly learnerProfiles: LearnerProfileRepository;
  /**
   * Identity-plane erasure (phase 07 §17): deletes every identity record owned
   * by the given learner ID. The identity plane is keyed by `user_id`, and a
   * learner's account is always stored with `user_id === learner_id`, so the
   * caller passes the learner ID and this method deletes from
   * `app_user`, `user_credential` and `auth_session` on that key. Child rows
   * are removed by FK `ON DELETE CASCADE` in PostgreSQL. The order here
   * (`auth_session` -> `user_credential` -> `app_user`) is required for the
   * cascade, and `learner_profile` is removed separately by the same call
   * target as `user_id` in the worker (see `apps/worker`).
   */
  purgeLearner(learnerId: string): Promise<void>;
  /**
   * Runs `work` with atomicity when the underlying store supports it
   * (PostgreSQL: a real transaction; in-memory: no isolation, matching the
   * documented behavior of `InMemoryDataStore`). Used by signup, which must
   * never leave a `UserAccount` with no matching `UserCredential`.
   */
  transaction<R>(work: (store: AccountStore) => Promise<R>): Promise<R>;
}

export interface AccountStoreFactory {
  readonly adapter: 'memory' | 'postgres';
  connect(): Promise<AccountStore>;
  close(): Promise<void>;
}
