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
  /** Deletes account rows keyed by **`user_id`** — never a learner ID. */
  purgeByUser(userId: string): Promise<void>;
}

export interface CredentialRepository {
  /** Upsert: signup creates one, a future "change password" replaces it. */
  set(credential: UserCredential): Promise<UserCredential>;
  getByUserId(userId: string): Promise<UserCredential | undefined>;
  /** Deletes the credential row keyed by **`user_id`** — never a learner ID. */
  purgeByUser(userId: string): Promise<void>;
}

export interface SessionRepository {
  create(session: AuthSession): Promise<AuthSession>;
  getById(sessionId: string): Promise<AuthSession | undefined>;
  revoke(sessionId: string, revokedAt: string): Promise<void>;
  /** Deletes every session row keyed by **`user_id`** — never a learner ID. */
  purgeByUser(userId: string): Promise<void>;
}

export interface LearnerProfileRepository {
  create(profile: LearnerProfile): Promise<LearnerProfile>;
  getById(learnerId: string): Promise<LearnerProfile | undefined>;
  listByUser(userId: string): Promise<readonly LearnerProfile[]>;
  /** Deletes profile rows keyed by **`learner_id`** — the learner's own row only, never a sibling profile of the same account. */
  purgeByLearner(learnerId: string): Promise<void>;
}

export interface AccountStore {
  readonly users: UserRepository;
  readonly credentials: CredentialRepository;
  readonly sessions: SessionRepository;
  readonly learnerProfiles: LearnerProfileRepository;
  /**
   * Identity-plane erasure (phase 07 §17 / ADR-0009), keyed by **`learner_id`**.
   *
   * Signup provisions a `usr_…` account and a `lrn_…` learner profile
   * separately — the two IDs are never equal — so this method resolves the
   * owning account through `learner_profile` instead of deleting on the
   * learner key. (An earlier implementation deleted `WHERE user_id =
   * <learnerId>` and silently erased nothing; that is the gap this contract
   * now closes.)
   *
   * Design decision (explicit, per REMAINING-TASKS-2026-10-08 subtask 3.1):
   * purging a learner **does** purge the account that owns it, but only when
   * the account exists for no one else:
   * 1. the learner's `learner_profile` row is always deleted (learner-scoped
   *    erasure, ADR-0009);
   * 2. if it was the account's last profile, `user_credential`,
   *    `auth_session` and `app_user` are deleted as well — signup provisions
   *    exactly one profile per account today, so in practice the account goes
   *    with its only learner, and keeping it would let the erased learner's
   *    email, password hash and live sessions survive;
   * 3. if the account still owns other profiles, only step 1 runs: erasure
   *    stays learner-scoped and sibling learners keep their account.
   * Rows are removed child-first (`auth_session`, `user_credential` and
   * `learner_profile` before `app_user`) so PostgreSQL FKs are satisfied.
   * Both adapters implement this identically; `DataStore.purgeLearner`
   * (learning plane) deliberately never touches identity tables.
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
