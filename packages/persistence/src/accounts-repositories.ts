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
}

export interface CredentialRepository {
  /** Upsert: signup creates one, a future "change password" replaces it. */
  set(credential: UserCredential): Promise<UserCredential>;
  getByUserId(userId: string): Promise<UserCredential | undefined>;
}

export interface SessionRepository {
  create(session: AuthSession): Promise<AuthSession>;
  getById(sessionId: string): Promise<AuthSession | undefined>;
  revoke(sessionId: string, revokedAt: string): Promise<void>;
}

export interface LearnerProfileRepository {
  create(profile: LearnerProfile): Promise<LearnerProfile>;
  getById(learnerId: string): Promise<LearnerProfile | undefined>;
  listByUser(userId: string): Promise<readonly LearnerProfile[]>;
}

export interface AccountStore {
  readonly users: UserRepository;
  readonly credentials: CredentialRepository;
  readonly sessions: SessionRepository;
  readonly learnerProfiles: LearnerProfileRepository;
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
