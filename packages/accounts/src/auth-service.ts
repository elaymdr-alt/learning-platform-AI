import { createHash } from 'node:crypto';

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

/**
 * Bearer-token at-rest rule (audit 4.1): the raw `ath_…` token exists only
 * in the login response — the store keeps `ath_` + SHA-256(raw token). A
 * leaked `auth_session` row is therefore useless for replay, and every
 * lookup (`resolveSession`, `logout`) re-derives the stored id from the
 * presented token.
 */
function storedSessionId(token: string): string {
  return `ath_${createHash('sha256').update(token, 'utf8').digest('hex')}`;
}

/**
 * Task 4.4 (email normalization): `Ada@x.com` and `ada@x.com` are one account.
 * Both adapters key on the exact string (`Map.get` in memory, `WHERE email =
 * $1` in postgres), so raw input is normalized here — `signup` and `login` are
 * the only production paths that write or look up by email, so this applies
 * identically to both adapters. Same trim+lowercase as the `.transform` on
 * `UserAccountSchema.email` in @lpa/contracts. Deliberately no validation:
 * input that previously passed through unchanged still does, only normalized.
 */
function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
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
  /**
   * The session as handed to the client: `session_id` here is the raw
   * bearer token — the server persists only its SHA-256 (see `login`).
   */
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
    const email = normalizeEmail(input.email);
    const existing = await this.deps.store.users.getByEmail(email);
    if (existing !== undefined) {
      // KNOWN, ACCEPTED RISK (Task 4.2): this message is an oracle — anyone can
      // POST /v1/auth/signup and learn whether an email has an account. The
      // non-leaking alternative ("if this email weren't registered, a
      // confirmation email would have been sent") requires actually sending
      // email, and there is no email provider anywhere in this codebase; that
      // is a separate infrastructure/financial decision. Returning a generic
      // success *without* sending anything would silently swallow legitimate
      // duplicates, so the leak is kept and documented instead. Documented as
      // accepted in docs/operations/runbook.md → "Known operational gaps".
      // Closing it: add transactional email first, then answer every signup
      // with the same generic response.
      return { ok: false, error: lpaError('CONFLICT', `email already registered: ${email}`) };
    }

    const now = this.deps.clock.now().toISOString();
    const user: UserAccount = {
      user_id: this.deps.idGenerator('usr'),
      email,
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
    // Task 4.4: same normalization as `signup` — a login typed with different
    // casing must hit the stored (normalized) key.
    const found = await this.deps.store.users.getByEmail(normalizeEmail(input.email));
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
    const token = this.deps.idGenerator('ath'); // 256-bit bearer secret (shared-kernel newId)
    const session: AuthSession = {
      session_id: token,
      user_id: activeUser.user_id,
      issued_at: now.toISOString(),
      expires_at: new Date(now.getTime() + SESSION_TTL_MS).toISOString(),
      revoked_at: null,
    };
    // Persist only the hash; the raw token leaves the server once, in this
    // login response, and is never stored (audit 4.1).
    await this.deps.store.sessions.create({ ...session, session_id: storedSessionId(token) });

    return ok({ user: activeUser, session });
  }

  /** `token` is the raw bearer token from the client, not the stored row id. */
  public async logout(token: string): Promise<void> {
    await this.deps.store.sessions.revoke(storedSessionId(token), this.deps.clock.now().toISOString());
  }

  public async me(token: string): Promise<Result<MeResult>> {
    const session = await this.resolveSession(token);
    if (!session.ok) return session;

    const user = await this.deps.store.users.getById(session.value.user_id);
    if (user === undefined) {
      // Report the stored (hashed) session id — never the raw bearer token.
      return { ok: false, error: lpaError('NOT_FOUND', `user not found for session: ${session.value.session_id}`) };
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

  /**
   * Used by apps/api's authorize() (Task 8) to resolve a bearer token.
   * `token` is the raw `Authorization: Bearer …` value; the stored row id is
   * `ath_` + SHA-256(token) — see `storedSessionId` (audit 4.1).
   */
  public async resolveSession(token: string): Promise<Result<AuthSession>> {
    const session = await this.deps.store.sessions.getById(storedSessionId(token));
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
