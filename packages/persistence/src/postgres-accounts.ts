import type { AuthSession, LearnerProfile, UserAccount, UserCredential } from '@lpa/contracts';
import { assertTechnologyApproved, validateApprovalRegister } from '@lpa/platform';
import { isErr, ok, type Result } from '@lpa/shared-kernel';

import type {
  AccountStore,
  CredentialRepository,
  LearnerProfileRepository,
  SessionRepository,
  UserRepository,
} from './accounts-repositories.js';
import { isUniqueViolation, json, POSTGRES_DECISION_ID, present, SqlTable, text, textOpt, timestamp, timestampOpt, type PostgresAdapterOptions, type SqlClient } from './postgres.js';

const USER_COLUMNS = ['user_id', 'email', 'display_name', 'status', 'created_at', 'updated_at'];

class PostgresUserRepository extends SqlTable<UserAccount> implements UserRepository {
  public constructor(client: SqlClient) {
    super(client, {
      table: 'app_user',
      idColumn: 'user_id',
      columns: USER_COLUMNS,
      conflict: 'error',
      encode: (user) => ({
        user_id: user.user_id,
        email: user.email,
        display_name: user.display_name,
        status: user.status,
        created_at: user.created_at,
        updated_at: user.updated_at ?? null,
      }),
      decode: (row) => ({
        user_id: text(row['user_id']),
        email: text(row['email']),
        display_name: text(row['display_name']),
        status: text(row['status']) as UserAccount['status'],
        created_at: timestamp(row['created_at']),
        ...present('updated_at', timestampOpt(row['updated_at'])),
      }),
    });
  }

  public async create(user: UserAccount): Promise<UserAccount> {
    try {
      return await this.save(user);
    } catch (cause) {
      if (isUniqueViolation(cause)) throw new Error(`email already registered: ${user.email}`);
      throw cause;
    }
  }

  public async getById(userId: string): Promise<UserAccount | undefined> {
    return this.load(userId);
  }

  public async getByEmail(email: string): Promise<UserAccount | undefined> {
    const rows = await this.find(`SELECT * FROM app_user WHERE email = $1`, [email]);
    return rows[0];
  }

  public async updateStatus(userId: string, status: UserAccount['status']): Promise<void> {
    await this.client.query(`UPDATE app_user SET status = $2, updated_at = now() WHERE user_id = $1`, [
      userId,
      status,
    ]);
  }

  public async purgeByUser(userId: string): Promise<void> {
    await this.client.query(`DELETE FROM app_user WHERE user_id = $1`, [userId]);
  }
}

const CREDENTIAL_COLUMNS = ['user_id', 'password_hash', 'password_updated_at'];

class PostgresCredentialRepository extends SqlTable<UserCredential> implements CredentialRepository {
  public constructor(client: SqlClient) {
    super(client, {
      table: 'user_credential',
      idColumn: 'user_id',
      columns: CREDENTIAL_COLUMNS,
      conflict: 'update',
      encode: (credential) => ({
        user_id: credential.user_id,
        password_hash: credential.password_hash,
        password_updated_at: credential.password_updated_at,
      }),
      decode: (row) => ({
        user_id: text(row['user_id']),
        password_hash: text(row['password_hash']),
        password_updated_at: timestamp(row['password_updated_at']),
      }),
    });
  }

  public async set(credential: UserCredential): Promise<UserCredential> {
    return this.save(credential);
  }

  public async getByUserId(userId: string): Promise<UserCredential | undefined> {
    return this.load(userId);
  }

  public async purgeByUser(userId: string): Promise<void> {
    await this.client.query(`DELETE FROM user_credential WHERE user_id = $1`, [userId]);
  }
}

const SESSION_COLUMNS = ['session_id', 'user_id', 'issued_at', 'expires_at', 'revoked_at'];

class PostgresSessionRepository extends SqlTable<AuthSession> implements SessionRepository {
  public constructor(client: SqlClient) {
    super(client, {
      table: 'auth_session',
      idColumn: 'session_id',
      columns: SESSION_COLUMNS,
      conflict: 'error',
      encode: (session) => ({
        session_id: session.session_id,
        user_id: session.user_id,
        issued_at: session.issued_at,
        expires_at: session.expires_at,
        revoked_at: session.revoked_at,
      }),
      decode: (row) => ({
        session_id: text(row['session_id']),
        user_id: text(row['user_id']),
        issued_at: timestamp(row['issued_at']),
        expires_at: timestamp(row['expires_at']),
        revoked_at: textOpt(row['revoked_at']) ?? null,
      }),
    });
  }

  public async create(session: AuthSession): Promise<AuthSession> {
    return this.save(session);
  }

  public async getById(sessionId: string): Promise<AuthSession | undefined> {
    return this.load(sessionId);
  }

  public async revoke(sessionId: string, revokedAt: string): Promise<void> {
    await this.client.query(`UPDATE auth_session SET revoked_at = $2 WHERE session_id = $1`, [
      sessionId,
      revokedAt,
    ]);
  }

  public async purgeByUser(userId: string): Promise<void> {
    await this.client.query(`DELETE FROM auth_session WHERE user_id = $1`, [userId]);
  }
}

const LEARNER_PROFILE_COLUMNS = ['learner_id', 'user_id', 'timezone', 'preferences', 'status', 'created_at', 'updated_at'];

class PostgresLearnerProfileRepository extends SqlTable<LearnerProfile> implements LearnerProfileRepository {
  public constructor(client: SqlClient) {
    super(client, {
      table: 'learner_profile',
      idColumn: 'learner_id',
      columns: LEARNER_PROFILE_COLUMNS,
      conflict: 'error',
      encode: (profile) => ({
        learner_id: profile.learner_id,
        user_id: profile.user_id,
        timezone: profile.timezone,
        preferences: profile.preferences,
        status: profile.status,
        created_at: profile.created_at,
        updated_at: profile.updated_at ?? null,
      }),
      decode: (row) => ({
        learner_id: text(row['learner_id']),
        user_id: text(row['user_id']),
        timezone: text(row['timezone']),
        preferences: json<LearnerProfile['preferences']>(row['preferences']),
        status: text(row['status']) as LearnerProfile['status'],
        created_at: timestamp(row['created_at']),
        ...present('updated_at', timestampOpt(row['updated_at'])),
      }),
    });
  }

  public async create(profile: LearnerProfile): Promise<LearnerProfile> {
    return this.save(profile);
  }

  public async getById(learnerId: string): Promise<LearnerProfile | undefined> {
    return this.load(learnerId);
  }

  public async purgeByLearner(learnerId: string): Promise<void> {
    await this.client.query(`DELETE FROM learner_profile WHERE learner_id = $1`, [learnerId]);
  }

  public async listByUser(userId: string): Promise<readonly LearnerProfile[]> {
    return this.find(`SELECT * FROM learner_profile WHERE user_id = $1`, [userId]);
  }
}

class PostgresAccountStore implements AccountStore {
  public readonly users: UserRepository;
  public readonly credentials: CredentialRepository;
  public readonly sessions: SessionRepository;
  public readonly learnerProfiles: LearnerProfileRepository;
  private readonly supportsTransaction: boolean;

  public constructor(
    private readonly client: SqlClient,
    supportsTransaction: boolean = client.transaction !== undefined,
  ) {
    this.supportsTransaction = supportsTransaction;
    this.users = new PostgresUserRepository(client);
    this.credentials = new PostgresCredentialRepository(client);
    this.sessions = new PostgresSessionRepository(client);
    this.learnerProfiles = new PostgresLearnerProfileRepository(client);
  }

  public async purgeLearner(learnerId: string): Promise<void> {
    // Resolve the owning account through `learner_profile`: signup provisions
    // `usr_…` for the account and `lrn_…` for the learner, so the two IDs are
    // never equal. (The previous implementation deleted on
    // `user_id = <learnerId>` and silently erased nothing.)
    const profile = await this.learnerProfiles.getById(learnerId);
    if (profile === undefined) return; // no identity record references this learner
    await this.learnerProfiles.purgeByLearner(learnerId);
    const siblings = await this.learnerProfiles.listByUser(profile.user_id);
    if (siblings.length > 0) return; // the account still owns other learners
    // Last profile of the account: erase the account too — children before the
    // parent (FKs). The design decision itself is documented on
    // `AccountStore.purgeLearner`; see the contract.
    await this.sessions.purgeByUser(profile.user_id);
    await this.credentials.purgeByUser(profile.user_id);
    await this.users.purgeByUser(profile.user_id);
  }

  public async transaction<R>(work: (store: AccountStore) => Promise<R>): Promise<R> {
    if (!this.supportsTransaction) return work(this);
    if (this.client.transaction === undefined) return work(this);
    return this.client.transaction((txClient) =>
      work(new PostgresAccountStore(txClient, true)),
    );
  }
}

/**
 * Constructs the accounts adapter, refused without a recorded ADR-0006
 * approval artefact (Task 4.5).
 *
 * The gate is deliberately the same as `createPostgresDataStore`'s, in the
 * same order: validate the register first (a malformed artefact is a
 * VALIDATION_FAILED, never mistaken for "not approved yet"), then require the
 * recorded postgres approval. Accounts and data are both persistence — a
 * composition root must never be able to obtain one while the other refuses,
 * and an unapproved registry must never become a live accounts store.
 *
 * Returns a `Result` instead of throwing so the composition roots
 * (`apps/api`, `apps/worker`) can surface the refusal as a boot error
 * alongside the data store's.
 */
export async function createPostgresAccountStore(
  options: PostgresAdapterOptions,
): Promise<Result<AccountStore>> {
  const register = validateApprovalRegister(options.approvals ?? []);
  if (isErr(register)) return register;
  const approved = assertTechnologyApproved(POSTGRES_DECISION_ID, register.value);
  if (isErr(approved)) return approved;
  return ok(new PostgresAccountStore(options.client));
}
