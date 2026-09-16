import type { AuthSession, LearnerProfile, UserAccount } from '@lpa/contracts';
import type { AccountStore } from '@lpa/persistence';
import { lpaError, ok, type Clock, type IdPrefix, type Result } from '@lpa/shared-kernel';

import { hashPassword, verifyPassword } from './hashing.js';

/**
 * Signup, login, session lifecycle, learner-profile provisioning.
 *
 * Signup and login never return a `UserCredential` — the return types below
 * are the only shapes this service hands back, and neither includes a
 * password hash (spec §3.1: credentials never leak through an account read
 * path).
 */

const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

/**
 * Lazily computed, memoized once per process. `login` hashes against this
 * when there's no real credential to check (unknown email, inactive user,
 * or a user row with no credential row) so that path pays the same scrypt
 * cost as a wrong-password check on a real account — otherwise the early
 * return before hashing is a timing oracle that lets a caller enumerate
 * registered emails by measuring response latency, even though the returned
 * error body is already identical in both cases.
 */
let dummyHashPromise: Promise<string> | undefined;
function dummyHash(): Promise<string> {
  dummyHashPromise ??= hashPassword('dummy-password-for-timing-safety');
  return dummyHashPromise;
}

export interface AuthServiceDependencies {
  readonly store: AccountStore;
  readonly clock: Clock;
  readonly idGenerator: (prefix: IdPrefix) => string;
}

export interface SignupInput {
  readonly email: string;
  readonly password: string;
  readonly displayName: string;
}

export interface SignupResult {
  readonly user: UserAccount;
  readonly learnerProfile: LearnerProfile;
}

export interface LoginInput {
  readonly email: string;
  readonly password: string;
}

export interface LoginResult {
  readonly user: UserAccount;
  readonly session: AuthSession;
}

export interface MeResult {
  readonly user: UserAccount;
  readonly learnerProfiles: readonly LearnerProfile[];
}

export class AuthService {
  private readonly deps: AuthServiceDependencies;

  public constructor(deps: AuthServiceDependencies) {
    this.deps = deps;
  }

  public async signup(input: SignupInput): Promise<Result<SignupResult>> {
    const existing = await this.deps.store.users.getByEmail(input.email);
    if (existing !== undefined) {
      return { ok: false, error: lpaError('CONFLICT', `email already registered: ${input.email}`) };
    }

    const now = this.deps.clock.now().toISOString();
    const user: UserAccount = {
      user_id: this.deps.idGenerator('usr'),
      email: input.email,
      display_name: input.displayName,
      status: 'active',
      created_at: now,
    };
    const passwordHash = await hashPassword(input.password);
    const learnerId = this.deps.idGenerator('lrn');

    const result = await this.deps.store.transaction(async (tx) => {
      await tx.users.create(user);
      await tx.credentials.set({ user_id: user.user_id, password_hash: passwordHash, password_updated_at: now });
      const learnerProfile: LearnerProfile = {
        learner_id: learnerId,
        user_id: user.user_id,
        timezone: 'UTC',
        preferences: {},
        status: 'active',
        created_at: now,
      };
      await tx.learnerProfiles.create(learnerProfile);
      return { user, learnerProfile };
    });

    return ok(result);
  }

  public async login(input: LoginInput): Promise<Result<LoginResult>> {
    const found = await this.deps.store.users.getByEmail(input.email);
    const activeUser = found !== undefined && found.status === 'active' ? found : undefined;
    const credential =
      activeUser !== undefined ? await this.deps.store.credentials.getByUserId(activeUser.user_id) : undefined;

    // Always run a full scrypt verification, against the real hash when one
    // exists and against a fixed dummy hash otherwise, so every failure
    // branch pays identical cost (see `dummyHash` above).
    const hashToVerify = credential?.password_hash ?? (await dummyHash());
    const passwordValid = await verifyPassword(input.password, hashToVerify);

    if (activeUser === undefined || credential === undefined || !passwordValid) {
      return { ok: false, error: lpaError('UNAUTHORIZED', 'invalid email or password', { retryable: false }) };
    }

    const now = this.deps.clock.now();
    const session: AuthSession = {
      session_id: this.deps.idGenerator('ath'),
      user_id: activeUser.user_id,
      issued_at: now.toISOString(),
      expires_at: new Date(now.getTime() + SESSION_TTL_MS).toISOString(),
      revoked_at: null,
    };
    await this.deps.store.sessions.create(session);

    return ok({ user: activeUser, session });
  }

  public async logout(sessionId: string): Promise<void> {
    await this.deps.store.sessions.revoke(sessionId, this.deps.clock.now().toISOString());
  }

  public async me(sessionId: string): Promise<Result<MeResult>> {
    const session = await this.resolveSession(sessionId);
    if (!session.ok) return session;

    const user = await this.deps.store.users.getById(session.value.user_id);
    if (user === undefined) {
      return { ok: false, error: lpaError('NOT_FOUND', `user not found for session: ${sessionId}`) };
    }

    const learnerProfiles = await this.deps.store.learnerProfiles.listByUser(user.user_id);
    return ok({ user, learnerProfiles });
  }

  public async provisionLearner(userId: string): Promise<Result<LearnerProfile>> {
    const user = await this.deps.store.users.getById(userId);
    if (user === undefined) {
      return { ok: false, error: lpaError('NOT_FOUND', `user not found: ${userId}`) };
    }

    const profile: LearnerProfile = {
      learner_id: this.deps.idGenerator('lrn'),
      user_id: userId,
      timezone: 'UTC',
      preferences: {},
      status: 'active',
      created_at: this.deps.clock.now().toISOString(),
    };
    return ok(await this.deps.store.learnerProfiles.create(profile));
  }

  public async listLearnerProfiles(userId: string): Promise<readonly LearnerProfile[]> {
    return this.deps.store.learnerProfiles.listByUser(userId);
  }

  /** Used by apps/api's authorize() (Task 8) to resolve a bearer token. */
  public async resolveSession(sessionId: string): Promise<Result<AuthSession>> {
    const session = await this.deps.store.sessions.getById(sessionId);
    if (session === undefined) {
      return { ok: false, error: lpaError('UNAUTHORIZED', 'invalid session', { retryable: false }) };
    }
    if (session.revoked_at !== null) {
      return { ok: false, error: lpaError('UNAUTHORIZED', 'session revoked', { retryable: false }) };
    }
    if (new Date(session.expires_at).getTime() <= this.deps.clock.now().getTime()) {
      return { ok: false, error: lpaError('UNAUTHORIZED', 'session expired', { retryable: false }) };
    }
    return ok(session);
  }
}
