# Accounts, Auth & PostgreSQL Activation — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give the platform a real account system (signup/login/session) backed
by a real, locally-running PostgreSQL database, resolving the confirmed gap
where `learner_profile`/`app_user` (the foreign-key parents of every
learner-scoped table) are never populated by any code today.

**Architecture:** A new `AccountStore` (parallel to the existing `DataStore`,
not folded into it — identity is a different plane from learning-domain data)
with in-memory and PostgreSQL implementations, a new `@lpa/accounts` package
owning signup/login/session logic and password hashing, new `/v1/auth/*`
routes, and a `SqlClient` implementation that actually talks to PostgreSQL
via the `pg` driver (closing the "driver binding" half of `prv_persistence-postgres`,
deferred since ADR-0006, now approved).

**Tech Stack:** TypeScript (strict), Zod, `pg` (already installed in
`@lpa/persistence`), Node's built-in `node:crypto` `scrypt` for password
hashing (see Global Constraints — a deliberate substitution for the spec's
"Argon2id").

**Spec:** `docs/superpowers/specs/2026-09-17-accounts-and-web-app-design.md`
(§3 "Backend: accounts & auth" is what this plan implements; §4 "Frontend" is
a separate, later plan).

## Global Constraints

- Password hashing uses `node:crypto`'s `scrypt` (N=16384, r=8, p=1, 64-byte
  key, random 16-byte salt per password), not the spec's originally-suggested
  Argon2id: it's OWASP-acceptable, ships in Node core (no native-binary
  install risk on Windows, no new dependency), and needs nothing this plan
  doesn't already have. Documented here so this is a visible, deliberate call,
  not a silent deviation from the spec.
- `authorize()` in `apps/api/src/app.ts` is **extended, not replaced**: it
  keeps accepting the existing `x-learner-id` header (so all 260+ existing
  tests keep passing unmodified) and additionally accepts
  `Authorization: Bearer <session-token>`, resolved through the new
  `AccountStore`. This is a scope-safety choice — the spec says "replaced by,"
  this plan implements the safer superset.
- Every new identifier follows the existing `<prefix>_<token>` convention
  (`packages/shared-kernel/src/ids.ts`). `usr_` and `lrn_` already exist and
  are reused as-is. New prefix: `ath_` for auth sessions (the existing `ses_`
  prefix is already owned by `InteractionSession` — a different aggregate,
  never reused for this).
- New tables (`user_credential`, `auth_session`) are added via migration
  `0005`, following the exact style of `0001`-`0004` (`BEGIN`/`COMMIT`,
  `IF NOT EXISTS`, a comment block explaining why).
- The real local PostgreSQL is already running: Docker container
  `lpa-postgres`, `postgres://lpa:lpa@localhost:5532/lpa`, migrations
  `0001`-`0004` already applied. Task 4 applies `0005` the same way (`docker
  exec -i lpa-postgres psql -U lpa -d lpa < <file>`).
- `npm run verify` (typecheck + `vitest run`) must pass after every task.
  Currently 266/266 tests, typecheck clean — that baseline must never
  regress.
- Two items the spec mentions (§3.3, §3.2) are **deliberately deferred out of
  this plan**, not silently dropped: (1) login rate limiting (exponential
  backoff per email) — real security hardening, but its own bounded task with
  its own test surface, better done as a fast follow-up once the core flow is
  proven; (2) `InMemoryAccountStore`/`InMemoryDataStore` cross-checking that a
  `learner_id` has a `LearnerProfile` before accepting a learner-scoped write
  — the *Postgres* adapter already enforces this for real via the FK
  constraint (the whole point of this plan), and teaching the in-memory
  adapter to replicate FK semantics generically is a larger, separate
  refactor of `InMemoryDataStore` untouched by this plan. Both are flagged
  here so they aren't forgotten, not because they don't matter.

---

### Task 1: Contracts — accounts, credentials, sessions, learner profiles

**Files:**
- Modify: `packages/shared-kernel/src/ids.ts:9-40` (add `'ath'` to `IdPrefix`)
- Modify: `packages/contracts/src/ids.ts` (add `AuthSessionIdSchema`)
- Create: `packages/contracts/src/accounts.ts`
- Modify: `packages/contracts/src/index.ts` (export it)
- Test: `packages/contracts/src/contracts.test.ts` (add cases)

**Interfaces:**
- Produces: `UserAccountSchema`/`UserAccount`, `UserCredentialSchema`/`UserCredential`,
  `AuthSessionSchema`/`AuthSession`, `LearnerProfileSchema`/`LearnerProfile`,
  `AuthSessionIdSchema`/`AuthSessionId` — every later task imports these from
  `@lpa/contracts`.

- [ ] **Step 1: Add the `ath` id prefix**

In `packages/shared-kernel/src/ids.ts`, add a line to the `IdPrefix` union
(after the `'ses'` line, keep alphabetical-by-comment grouping like the rest
of the file):

```ts
  | 'ses' // interaction session
  | 'ath' // auth session (distinct from 'ses' — that's an InteractionSession)
  | 'lca' // lifecycle action record
```

- [ ] **Step 2: Add `AuthSessionIdSchema` to contracts**

In `packages/contracts/src/ids.ts`, after the `SessionIdSchema` line:

```ts
export const SessionIdSchema = prefixed('ses');
export const AuthSessionIdSchema = prefixed('ath');
export const LifecycleActionIdSchema = prefixed('lca');
```

And after the `SessionId` type line:

```ts
export type SessionId = z.infer<typeof SessionIdSchema>;
export type AuthSessionId = z.infer<typeof AuthSessionIdSchema>;
```

- [ ] **Step 3: Write the failing test**

Add to `packages/contracts/src/contracts.test.ts` (follow the file's existing
`describe` style — check the top of the file for the `import` block and add
`UserAccountSchema, UserCredentialSchema, AuthSessionSchema, LearnerProfileSchema`
to the existing `from '../src/index.js'` or equivalent import):

```ts
describe('accounts (accounts.ts)', () => {
  it('accepts a well-formed user account and rejects a bad email', () => {
    const good = UserAccountSchema.safeParse({
      user_id: 'usr_abc123',
      email: 'learner@example.com',
      display_name: 'Ada',
      status: 'active',
      created_at: '2026-09-17T00:00:00.000Z',
    });
    expect(good.success).toBe(true);

    const bad = UserAccountSchema.safeParse({
      user_id: 'usr_abc123',
      email: 'not-an-email',
      display_name: 'Ada',
      status: 'active',
      created_at: '2026-09-17T00:00:00.000Z',
    });
    expect(bad.success).toBe(false);
  });

  it('rejects a credential with no password hash', () => {
    const parsed = UserCredentialSchema.safeParse({
      user_id: 'usr_abc123',
      password_hash: '',
      password_updated_at: '2026-09-17T00:00:00.000Z',
    });
    expect(parsed.success).toBe(false);
  });

  it('defaults a session revoked_at to null and requires the ath_ prefix', () => {
    const parsed = AuthSessionSchema.safeParse({
      session_id: 'ath_abc123',
      user_id: 'usr_abc123',
      issued_at: '2026-09-17T00:00:00.000Z',
      expires_at: '2026-10-17T00:00:00.000Z',
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.revoked_at).toBeNull();

    const wrongPrefix = AuthSessionSchema.safeParse({
      session_id: 'ses_abc123',
      user_id: 'usr_abc123',
      issued_at: '2026-09-17T00:00:00.000Z',
      expires_at: '2026-10-17T00:00:00.000Z',
    });
    expect(wrongPrefix.success).toBe(false);
  });

  it('defaults learner profile timezone and preferences', () => {
    const parsed = LearnerProfileSchema.safeParse({
      learner_id: 'lrn_abc123',
      user_id: 'usr_abc123',
      created_at: '2026-09-17T00:00:00.000Z',
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.timezone).toBe('UTC');
      expect(parsed.data.preferences).toEqual({});
      expect(parsed.data.status).toBe('active');
    }
  });
});
```

- [ ] **Step 4: Run the test to verify it fails**

Run: `npx vitest run packages/contracts/src/contracts.test.ts`
Expected: FAIL — `UserAccountSchema` is not defined (module doesn't exist yet).

- [ ] **Step 5: Write `packages/contracts/src/accounts.ts`**

```ts
import { z } from 'zod';

import { TimestampSchema } from './common.js';
import { AuthSessionIdSchema, LearnerIdSchema, UserIdSchema } from './ids.js';

/**
 * Accounts, credentials, sessions, learner profiles.
 *
 * Identity is a separate plane from learning-domain data (master §10):
 * `UserAccount` owns who can sign in; `LearnerProfile` is the existing
 * learner identity (`lrn_`, used everywhere else in the system) linked to
 * the account that owns it. `UserCredential` is deliberately its own type —
 * never returned by any read path that also returns `UserAccount`, so a
 * password hash can't leak through a response shape meant for account data.
 */

export const UserAccountStatusSchema = z.enum(['active', 'suspended', 'deleted']);
export type UserAccountStatus = z.infer<typeof UserAccountStatusSchema>;

export const UserAccountSchema = z.object({
  user_id: UserIdSchema,
  email: z.string().email(),
  display_name: z.string().min(1),
  status: UserAccountStatusSchema.default('active'),
  created_at: TimestampSchema,
  updated_at: TimestampSchema.optional(),
});
export type UserAccount = z.infer<typeof UserAccountSchema>;

export const UserCredentialSchema = z.object({
  user_id: UserIdSchema,
  password_hash: z.string().min(1),
  password_updated_at: TimestampSchema,
});
export type UserCredential = z.infer<typeof UserCredentialSchema>;

export const AuthSessionSchema = z.object({
  session_id: AuthSessionIdSchema,
  user_id: UserIdSchema,
  issued_at: TimestampSchema,
  expires_at: TimestampSchema,
  revoked_at: TimestampSchema.nullable().default(null),
});
export type AuthSession = z.infer<typeof AuthSessionSchema>;

export const LearnerProfileStatusSchema = z.enum(['active', 'archived']);
export type LearnerProfileStatus = z.infer<typeof LearnerProfileStatusSchema>;

export const LearnerProfileSchema = z.object({
  learner_id: LearnerIdSchema,
  user_id: UserIdSchema,
  timezone: z.string().min(1).default('UTC'),
  preferences: z.record(z.string(), z.unknown()).default({}),
  status: LearnerProfileStatusSchema.default('active'),
  created_at: TimestampSchema,
  updated_at: TimestampSchema.optional(),
});
export type LearnerProfile = z.infer<typeof LearnerProfileSchema>;
```

- [ ] **Step 6: Export it from the package index**

In `packages/contracts/src/index.ts`, add as the last line:

```ts
export * from './accounts.js';
```

- [ ] **Step 7: Run the test to verify it passes**

Run: `npx vitest run packages/contracts/src/contracts.test.ts`
Expected: PASS, all cases including the four new ones.

- [ ] **Step 8: Full verify and commit**

Run: `npm run verify`
Expected: typecheck clean, all tests pass (270 total: 266 + 4 new).

```bash
git add packages/shared-kernel/src/ids.ts packages/contracts/src/ids.ts packages/contracts/src/accounts.ts packages/contracts/src/index.ts packages/contracts/src/contracts.test.ts
git commit -m "accounts: add UserAccount, UserCredential, AuthSession, LearnerProfile contracts"
```

---

### Task 2: Persistence — export the SQL mapping helpers, define `AccountStore`

**Files:**
- Modify: `packages/persistence/src/postgres.ts` (export `SqlTable`, `text`,
  `textOpt`, `timestamp`, `timestampOpt`, `json`, `flag`, `present`,
  `isUniqueViolation`, `numeric` — all currently module-private, needed by
  Task 6)
- Create: `packages/persistence/src/accounts-repositories.ts`
- Modify: `packages/persistence/src/index.ts` (export the new file)

**Interfaces:**
- Consumes: `UserAccount`, `UserCredential`, `AuthSession`, `LearnerProfile`
  from `@lpa/contracts` (Task 1).
- Produces: `UserRepository`, `CredentialRepository`, `SessionRepository`,
  `LearnerProfileRepository`, `AccountStore` interface, `AccountStoreFactory`
  type — Tasks 3 and 6 implement `AccountStore`; Task 7 (`@lpa/accounts`)
  depends only on the `AccountStore` interface.

- [ ] **Step 1: Export the mapping helpers `postgres.ts` already has**

In `packages/persistence/src/postgres.ts`, these seven lines exist today as
module-private (around lines 107-135, 150). Add `export` to each — do not
change their bodies:

```ts
export const text = (value: unknown): string => (value instanceof Date ? value.toISOString() : String(value));

export const textOpt = (value: unknown): string | undefined =>
  value === null || value === undefined ? undefined : text(value);

export const timestamp = (value: unknown): string => (value instanceof Date ? value.toISOString() : String(value));

export const timestampOpt = (value: unknown): string | undefined =>
  value === null || value === undefined ? undefined : timestamp(value);

export const numeric = (value: unknown): number => (typeof value === 'number' ? value : Number(value));

export const flag = (value: unknown): boolean => value === true || value === 1 || value === 't' || value === 'true';

export const json = <T>(value: unknown): T => value as T;

export const isUniqueViolation = (cause: unknown): boolean =>
  cause instanceof Error && /duplicate key|unique/i.test(cause.message);

export function present(key: string, value: unknown): SqlRow {
  return value === null || value === undefined ? {} : { [key]: value };
}
```

And the class declaration (around line 150):

```ts
export class SqlTable<T> {
```

`SqlRow` and `SqlClient` are already exported (check the top of the file —
if either is not, add `export` to those too; they're used by `TableSpec<T>`
which `SqlTable` needs).

- [ ] **Step 2: Run the existing postgres tests to confirm nothing broke**

Run: `npx vitest run packages/persistence/src/postgres.test.ts`
Expected: PASS, all 13 cases — exporting previously-private symbols changes
nothing about behavior.

- [ ] **Step 3: Write `packages/persistence/src/accounts-repositories.ts`**

```ts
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
```

- [ ] **Step 4: Export it from the package**

In `packages/persistence/src/index.ts`, add:

```ts
export * from './accounts-repositories.js';
```

(Check the file first — it likely already does `export * from './repositories.js'`
and similar; add the new line alongside them, same style.)

- [ ] **Step 5: Full verify and commit**

Run: `npm run verify`
Expected: typecheck clean, 270/270 tests pass (no new tests this task — pure
interface + export additions, verified by the existing suite staying green).

```bash
git add packages/persistence/src/postgres.ts packages/persistence/src/accounts-repositories.ts packages/persistence/src/index.ts
git commit -m "persistence: export SQL mapping helpers, define AccountStore interfaces"
```

---

### Task 3: Persistence — `InMemoryAccountStore`

**Files:**
- Create: `packages/persistence/src/in-memory-accounts.ts`
- Test: `packages/persistence/src/in-memory-accounts.test.ts`
- Modify: `packages/persistence/src/index.ts` (export)

**Interfaces:**
- Consumes: `AccountStore`, `UserRepository`, `CredentialRepository`,
  `SessionRepository`, `LearnerProfileRepository` (Task 2).
- Produces: `InMemoryAccountStore` class, `inMemoryAccountStoreFactory()` —
  used by Task 7's tests and Task 9's wiring default.

- [ ] **Step 1: Write the failing test**

```ts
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run packages/persistence/src/in-memory-accounts.test.ts`
Expected: FAIL — `./in-memory-accounts.js` does not exist.

- [ ] **Step 3: Write `packages/persistence/src/in-memory-accounts.ts`**

```ts
import type { AuthSession, LearnerProfile, UserAccount, UserCredential } from '@lpa/contracts';

import type {
  AccountStore,
  AccountStoreFactory,
  CredentialRepository,
  LearnerProfileRepository,
  SessionRepository,
  UserRepository,
} from './accounts-repositories.js';

class InMemoryUserRepository implements UserRepository {
  private readonly byId = new Map<string, UserAccount>();
  private readonly byEmail = new Map<string, string>();

  public async create(user: UserAccount): Promise<UserAccount> {
    if (this.byEmail.has(user.email)) {
      throw new Error(`email already registered: ${user.email}`);
    }
    this.byId.set(user.user_id, user);
    this.byEmail.set(user.email, user.user_id);
    return user;
  }

  public async getById(userId: string): Promise<UserAccount | undefined> {
    return this.byId.get(userId);
  }

  public async getByEmail(email: string): Promise<UserAccount | undefined> {
    const userId = this.byEmail.get(email);
    return userId === undefined ? undefined : this.byId.get(userId);
  }

  public async updateStatus(userId: string, status: UserAccount['status']): Promise<void> {
    const current = this.byId.get(userId);
    if (current === undefined) throw new Error(`user not found: ${userId}`);
    this.byId.set(userId, { ...current, status, updated_at: new Date().toISOString() });
  }
}

class InMemoryCredentialRepository implements CredentialRepository {
  private readonly byUserId = new Map<string, UserCredential>();

  public async set(credential: UserCredential): Promise<UserCredential> {
    this.byUserId.set(credential.user_id, credential);
    return credential;
  }

  public async getByUserId(userId: string): Promise<UserCredential | undefined> {
    return this.byUserId.get(userId);
  }
}

class InMemorySessionRepository implements SessionRepository {
  private readonly byId = new Map<string, AuthSession>();

  public async create(session: AuthSession): Promise<AuthSession> {
    this.byId.set(session.session_id, session);
    return session;
  }

  public async getById(sessionId: string): Promise<AuthSession | undefined> {
    return this.byId.get(sessionId);
  }

  public async revoke(sessionId: string, revokedAt: string): Promise<void> {
    const current = this.byId.get(sessionId);
    if (current === undefined) throw new Error(`session not found: ${sessionId}`);
    this.byId.set(sessionId, { ...current, revoked_at: revokedAt });
  }
}

class InMemoryLearnerProfileRepository implements LearnerProfileRepository {
  private readonly byId = new Map<string, LearnerProfile>();

  public async create(profile: LearnerProfile): Promise<LearnerProfile> {
    this.byId.set(profile.learner_id, profile);
    return profile;
  }

  public async getById(learnerId: string): Promise<LearnerProfile | undefined> {
    return this.byId.get(learnerId);
  }

  public async listByUser(userId: string): Promise<readonly LearnerProfile[]> {
    return [...this.byId.values()].filter((profile) => profile.user_id === userId);
  }
}

export class InMemoryAccountStore implements AccountStore {
  public readonly users = new InMemoryUserRepository();
  public readonly credentials = new InMemoryCredentialRepository();
  public readonly sessions = new InMemorySessionRepository();
  public readonly learnerProfiles = new InMemoryLearnerProfileRepository();

  public async transaction<R>(work: (store: AccountStore) => Promise<R>): Promise<R> {
    return work(this);
  }
}

export function inMemoryAccountStoreFactory(): AccountStoreFactory {
  return {
    adapter: 'memory',
    connect: async () => new InMemoryAccountStore(),
    close: async () => undefined,
  };
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run packages/persistence/src/in-memory-accounts.test.ts`
Expected: PASS, all 7 cases.

- [ ] **Step 5: Export from package index**

In `packages/persistence/src/index.ts`:

```ts
export * from './in-memory-accounts.js';
```

- [ ] **Step 6: Full verify and commit**

Run: `npm run verify`
Expected: typecheck clean, 277/277 tests (270 + 7 new).

```bash
git add packages/persistence/src/in-memory-accounts.ts packages/persistence/src/in-memory-accounts.test.ts packages/persistence/src/index.ts
git commit -m "persistence: add InMemoryAccountStore"
```

---

### Task 4: Migration 0005 — `user_credential`, `auth_session` tables

**Files:**
- Create: `packages/persistence/migrations/0005_accounts.sql`
- Modify: `.github/workflows/ci.yml` if it enumerates migration files by name
  (check first — see Step 3)

**Interfaces:**
- Produces: the two new tables Task 6's `PostgresAccountStore` maps to.
  `app_user` and `learner_profile` already exist (migration `0001`) — this
  migration does not touch them.

- [ ] **Step 1: Write the migration**

```sql
-- =====================================================================
-- learning-platform-ai — migration 0005
-- Credentials and sessions for the account system. `app_user` and
-- `learner_profile` already exist (migration 0001) but nothing wrote to
-- them until now — see docs/superpowers/specs/2026-09-17-accounts-and-web-app-design.md
-- §2 for how that was found and why the account system is what fills them.
--
-- Credentials are split from app_user on purpose: no query that returns a
-- UserAccount can accidentally also return a password hash.
-- =====================================================================

BEGIN;

CREATE TABLE IF NOT EXISTS user_credential (
  user_id               TEXT PRIMARY KEY REFERENCES app_user (user_id) ON DELETE CASCADE,
  password_hash         TEXT NOT NULL,
  password_updated_at   TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS auth_session (
  session_id    TEXT PRIMARY KEY,
  user_id       TEXT NOT NULL REFERENCES app_user (user_id) ON DELETE CASCADE,
  issued_at     TIMESTAMPTZ NOT NULL,
  expires_at    TIMESTAMPTZ NOT NULL,
  revoked_at    TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS auth_session_user_idx ON auth_session (user_id);

COMMIT;
```

- [ ] **Step 2: Apply it to the running local database**

Run:

```bash
docker exec -i lpa-postgres psql -U lpa -d lpa < packages/persistence/migrations/0005_accounts.sql
```

Expected output: `BEGIN`, `CREATE TABLE`, `CREATE TABLE`, `CREATE INDEX`, `COMMIT`.

Verify: `docker exec lpa-postgres psql -U lpa -d lpa -c "\d user_credential" -c "\d auth_session"`
Expected: both tables listed with the columns above.

- [ ] **Step 3: Update CI's migration-presence assertion**

`.github/workflows/ci.yml` has a `Migration files present` step that lists
each migration by name explicitly (`test -f packages/persistence/migrations/0001_...sql`
through `0004`). Add a fifth line to that same step, right after the `0004`
line:

```yaml
          test -f packages/persistence/migrations/0005_accounts.sql
```

- [ ] **Step 4: Commit**

```bash
git add packages/persistence/migrations/0005_accounts.sql .github/workflows/ci.yml
git commit -m "persistence: migration 0005 — user_credential and auth_session tables"
```

(No `npm run verify` gate on this task alone — it's pure SQL, verified by
direct `psql` inspection above. Task 6's tests exercise it for real.)

---

### Task 5: Real `pg`-backed `SqlClient`

**Files:**
- Create: `packages/persistence/src/pg-client.ts`
- Test: `packages/persistence/src/pg-client.smoke.ts` (manual smoke script,
  not part of `npm test` — see Step 4 for why)

**Interfaces:**
- Consumes: `SqlClient` interface from `postgres.ts` (already exported per
  Task 2's check).
- Produces: `createPgSqlClient(connectionString: string): SqlClient` — Task 9's
  wiring uses this when `LPA_PERSISTENCE_ADAPTER=postgres`.

- [ ] **Step 1: Write `packages/persistence/src/pg-client.ts`**

```ts
import { Pool, type PoolClient } from 'pg';

import type { SqlClient, SqlRow } from './postgres.js';

/**
 * Real `SqlClient` over the `pg` driver — closes the "driver binding" half of
 * `prv_persistence-postgres` (ADR-0006), approved 2026-09-17. The adapter
 * itself (`postgres.ts`) has been implemented and tested against a fake
 * driver since before this; this file is what makes it talk to an actual
 * PostgreSQL server.
 */
export function createPgSqlClient(connectionString: string): SqlClient {
  const pool = new Pool({ connectionString });

  return {
    async query<R extends SqlRow = SqlRow>(text: string, params: readonly unknown[] = []): Promise<readonly R[]> {
      const result = await pool.query(text, params as unknown[]);
      return result.rows as R[];
    },
    async transaction<T>(work: (tx: SqlClient) => Promise<T>): Promise<T> {
      const client: PoolClient = await pool.connect();
      try {
        await client.query('BEGIN');
        const txClient: SqlClient = {
          query: async <R extends SqlRow = SqlRow>(text: string, params: readonly unknown[] = []) => {
            const result = await client.query(text, params as unknown[]);
            return result.rows as R[];
          },
        };
        const result = await work(txClient);
        await client.query('COMMIT');
        return result;
      } catch (cause) {
        await client.query('ROLLBACK');
        throw cause;
      } finally {
        client.release();
      }
    },
  };
}
```

- [ ] **Step 2: Write a manual smoke script (not a Vitest test — needs a live DB)**

```ts
// packages/persistence/src/pg-client.smoke.ts
// Manual verification only: `npx tsx packages/persistence/src/pg-client.smoke.ts`
// Requires the local Docker Postgres running (see Task 4). Not run by `npm test` —
// CI has no live database, matching the documented deferred-driver-binding posture.
import { createPgSqlClient } from './pg-client.js';

async function main(): Promise<void> {
  const client = createPgSqlClient('postgres://lpa:lpa@localhost:5532/lpa');

  const rows = await client.query<{ count: unknown }>('SELECT count(*)::int AS count FROM app_user');
  console.log('app_user row count:', rows[0]?.['count']);

  if (client.transaction === undefined) throw new Error('transaction() must be defined');
  const txResult = await client.transaction(async (tx) => {
    const inside = await tx.query<{ one: unknown }>('SELECT 1 AS one');
    return inside[0]?.['one'];
  });
  console.log('transaction result:', txResult);

  console.log('OK');
}

void main();
```

- [ ] **Step 3: Run the smoke script**

Run: `npx tsx packages/persistence/src/pg-client.smoke.ts`
Expected: prints `app_user row count: 0`, `transaction result: 1`, `OK` — no
errors. (Row count is 0 because nothing has signed up yet; that's correct.)

- [ ] **Step 4: Typecheck**

Run: `npm run typecheck`
Expected: clean. (`npm run test` is unaffected — the smoke script isn't a
`*.test.ts` file, so Vitest never picks it up; that's deliberate, per Step 2's
comment.)

- [ ] **Step 5: Export from the package index**

In `packages/persistence/src/index.ts`, add:

```ts
export * from './pg-client.js';
```

- [ ] **Step 6: Commit**

```bash
git add packages/persistence/src/pg-client.ts packages/persistence/src/pg-client.smoke.ts packages/persistence/src/index.ts
git commit -m "persistence: real pg-backed SqlClient, verified against the live local database"
```

---

### Task 6: `PostgresAccountStore`

**Files:**
- Create: `packages/persistence/src/postgres-accounts.ts`
- Test: `packages/persistence/src/postgres-accounts.test.ts` (against a fake
  `SqlClient`, same style as `postgres.test.ts`)
- Modify: `packages/persistence/src/index.ts` (export)

**Interfaces:**
- Consumes: `SqlTable`, `text`, `textOpt`, `timestamp`, `timestampOpt`, `json`,
  `present`, `isUniqueViolation` (Task 2's exports), `AccountStore` and its
  sub-interfaces (Task 2), `SqlClient` (existing, exported).
- Produces: `createPostgresAccountStore(client: SqlClient): AccountStore` —
  Task 9's wiring calls this alongside `createPostgresDataStore`.

- [ ] **Step 1: Check the fake driver `postgres.test.ts` uses**

Run: `grep -n "function fakeClient\|class Fake" packages/persistence/src/postgres.test.ts`
head -40` — reuse that exact fake (or import it if the file exports one) so
this task's test doesn't reinvent a second fake SQL driver. If it's not
exported, copy its shape (it's a small in-memory `SqlClient` that records
queries and returns canned rows) into this task's test file, matching its
existing style exactly.

- [ ] **Step 2: Write the failing test**

```ts
import { describe, expect, it } from 'vitest';

import type { SqlClient, SqlRow } from './postgres.js';
import { createPostgresAccountStore } from './postgres-accounts.js';

/** Minimal in-memory fake of the pg wire protocol, table-agnostic. */
function fakeClient(): SqlClient & { readonly tables: Map<string, SqlRow[]> } {
  const tables = new Map<string, SqlRow[]>();
  const rowsFor = (name: string): SqlRow[] => {
    const existing = tables.get(name);
    if (existing !== undefined) return existing;
    const created: SqlRow[] = [];
    tables.set(name, created);
    return created;
  };

  return {
    tables,
    async query<R extends SqlRow = SqlRow>(text: string, params: readonly unknown[] = []): Promise<readonly R[]> {
      const insertMatch = /INSERT INTO (\w+) \(([^)]+)\)/i.exec(text);
      if (insertMatch) {
        const [, table, columnList] = insertMatch;
        const columns = (columnList as string).split(',').map((c) => c.trim());
        const row: SqlRow = {};
        columns.forEach((column, index) => {
          row[column] = params[index] ?? null;
        });
        rowsFor(table as string).push(row);
        return [] as unknown as R[];
      }
      const selectByIdMatch = /SELECT \* FROM (\w+) WHERE (\w+) = \$1/i.exec(text);
      if (selectByIdMatch) {
        const [, table, column] = selectByIdMatch;
        const match = rowsFor(table as string).filter((row) => row[column as string] === params[0]);
        return match as unknown as R[];
      }
      throw new Error(`fakeClient cannot handle query: ${text}`);
    },
  };
}

describe('PostgresAccountStore (mapping contract, fake driver)', () => {
  it('creates and reads a user by id', async () => {
    const store = createPostgresAccountStore(fakeClient());
    await store.users.create({
      user_id: 'usr_test0001',
      email: 'ada@example.com',
      display_name: 'Ada',
      status: 'active',
      created_at: '2026-09-17T00:00:00.000Z',
    });

    const loaded = await store.users.getById('usr_test0001');
    expect(loaded?.email).toBe('ada@example.com');
    expect(loaded?.display_name).toBe('Ada');
  });

  it('sets and reads a credential', async () => {
    const store = createPostgresAccountStore(fakeClient());
    await store.credentials.set({
      user_id: 'usr_test0001',
      password_hash: 'hash',
      password_updated_at: '2026-09-17T00:00:00.000Z',
    });
    expect((await store.credentials.getByUserId('usr_test0001'))?.password_hash).toBe('hash');
  });

  it('creates and reads a learner profile with default timezone/preferences round-tripped as jsonb', async () => {
    const store = createPostgresAccountStore(fakeClient());
    await store.learnerProfiles.create({
      learner_id: 'lrn_test0001',
      user_id: 'usr_test0001',
      timezone: 'UTC',
      preferences: { theme: 'dark' },
      status: 'active',
      created_at: '2026-09-17T00:00:00.000Z',
    });
    const loaded = await store.learnerProfiles.getById('lrn_test0001');
    expect(loaded?.preferences).toEqual({ theme: 'dark' });
  });

  it('transaction runs work against a client wrapping BEGIN/COMMIT when the driver supports it', async () => {
    const client = fakeClient();
    const store = createPostgresAccountStore(client);
    const result = await store.transaction(async (tx) => {
      await tx.users.create({
        user_id: 'usr_test0002',
        email: 'grace@example.com',
        display_name: 'Grace',
        status: 'active',
        created_at: '2026-09-17T00:00:00.000Z',
      });
      return 'done';
    });
    expect(result).toBe('done');
    expect(await store.users.getById('usr_test0002')).toBeDefined();
  });
});
```

- [ ] **Step 3: Run test to verify it fails**

Run: `npx vitest run packages/persistence/src/postgres-accounts.test.ts`
Expected: FAIL — `./postgres-accounts.js` does not exist.

- [ ] **Step 4: Write `packages/persistence/src/postgres-accounts.ts`**

```ts
import type { AuthSession, LearnerProfile, UserAccount, UserCredential } from '@lpa/contracts';

import type {
  AccountStore,
  CredentialRepository,
  LearnerProfileRepository,
  SessionRepository,
  UserRepository,
} from './accounts-repositories.js';
import { isUniqueViolation, json, present, SqlTable, text, textOpt, timestamp, timestampOpt, type SqlClient } from './postgres.js';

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

  public async listByUser(userId: string): Promise<readonly LearnerProfile[]> {
    return this.find(`SELECT * FROM learner_profile WHERE user_id = $1`, [userId]);
  }
}

class PostgresAccountStore implements AccountStore {
  public readonly users: UserRepository;
  public readonly credentials: CredentialRepository;
  public readonly sessions: SessionRepository;
  public readonly learnerProfiles: LearnerProfileRepository;

  public constructor(private readonly client: SqlClient) {
    this.users = new PostgresUserRepository(client);
    this.credentials = new PostgresCredentialRepository(client);
    this.sessions = new PostgresSessionRepository(client);
    this.learnerProfiles = new PostgresLearnerProfileRepository(client);
  }

  public async transaction<R>(work: (store: AccountStore) => Promise<R>): Promise<R> {
    if (this.client.transaction === undefined) return work(this);
    return this.client.transaction((txClient) => work(new PostgresAccountStore(txClient)));
  }
}

export function createPostgresAccountStore(client: SqlClient): AccountStore {
  return new PostgresAccountStore(client);
}
```

- [ ] **Step 5: Run test to verify it passes**

Run: `npx vitest run packages/persistence/src/postgres-accounts.test.ts`
Expected: PASS, all 4 cases.

- [ ] **Step 6: Export from package index**

```ts
export * from './postgres-accounts.js';
```

- [ ] **Step 7: Manual verification against the real database**

Extend `pg-client.smoke.ts` (Task 5) or run inline via `npx tsx -e`:

```bash
npx tsx -e "
import { createPgSqlClient } from './packages/persistence/src/pg-client.js';
import { createPostgresAccountStore } from './packages/persistence/src/postgres-accounts.js';
const client = createPgSqlClient('postgres://lpa:lpa@localhost:5532/lpa');
const store = createPostgresAccountStore(client);
const user = await store.users.create({ user_id: 'usr_smoke00001', email: 'smoke@example.com', display_name: 'Smoke Test', status: 'active', created_at: new Date().toISOString() });
console.log('created:', user);
const loaded = await store.users.getByEmail('smoke@example.com');
console.log('loaded by email:', loaded);
"
```

Expected: both log lines show the same user, no errors. Then clean up the
test row: `docker exec lpa-postgres psql -U lpa -d lpa -c "DELETE FROM app_user WHERE user_id = 'usr_smoke00001'"`.

- [ ] **Step 8: Full verify and commit**

Run: `npm run verify`
Expected: typecheck clean, 281/281 tests (277 + 4 new).

```bash
git add packages/persistence/src/postgres-accounts.ts packages/persistence/src/postgres-accounts.test.ts packages/persistence/src/index.ts
git commit -m "persistence: PostgresAccountStore, verified against the fake driver and the live database"
```

---

### Task 7: `@lpa/accounts` — password hashing and the auth service

**Files:**
- Create: `packages/accounts/package.json`
- Create: `packages/accounts/src/hashing.ts`
- Create: `packages/accounts/src/hashing.test.ts`
- Create: `packages/accounts/src/auth-service.ts`
- Create: `packages/accounts/src/auth-service.test.ts`
- Create: `packages/accounts/src/index.ts`

No `tsconfig.base.json` change is needed: its `paths` entry
(`"@lpa/*": ["./packages/*/src/index.ts"]`) and the root `tsconfig.json`'s
`include` (`"packages/*/src/**/*.ts"`) are both globs — a new
`packages/accounts` directory is picked up automatically, the same way every
other package in this repo already is.

**Interfaces:**
- Consumes: `AccountStore` (Task 2/3/6), `UserAccount`, `AuthSession`
  (Task 1).
- Produces: `hashPassword(password): Promise<string>`,
  `verifyPassword(password, hash): Promise<boolean>`, `AuthService` class with
  `signup`, `login`, `logout`, `me`, `provisionLearner` — Task 8's API routes
  call these directly.

- [ ] **Step 1: Create the package manifest**

```json
{
  "name": "@lpa/accounts",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "description": "Account signup, login, sessions and learner-profile provisioning (phase 07 extension)",
  "exports": {
    ".": "./src/index.ts"
  },
  "types": "./src/index.ts",
  "dependencies": {
    "@lpa/contracts": "*",
    "@lpa/persistence": "*",
    "@lpa/shared-kernel": "*"
  }
}
```

Run `npm install` from the repo root afterward so the workspace link is created.

- [ ] **Step 2: Write the failing hashing test**

```ts
// packages/accounts/src/hashing.test.ts
import { describe, expect, it } from 'vitest';

import { hashPassword, verifyPassword } from './hashing.js';

describe('password hashing (scrypt, node:crypto)', () => {
  it('verifies a correct password and rejects a wrong one', async () => {
    const hash = await hashPassword('correct horse battery staple');
    expect(await verifyPassword('correct horse battery staple', hash)).toBe(true);
    expect(await verifyPassword('wrong password', hash)).toBe(false);
  });

  it('produces a different hash each time (random salt) for the same password', async () => {
    const first = await hashPassword('same password');
    const second = await hashPassword('same password');
    expect(first).not.toBe(second);
    expect(await verifyPassword('same password', first)).toBe(true);
    expect(await verifyPassword('same password', second)).toBe(true);
  });

  it('never stores the password in plaintext inside the hash string', async () => {
    const hash = await hashPassword('a very identifiable secret 12345');
    expect(hash).not.toContain('a very identifiable secret 12345');
  });
});
```

- [ ] **Step 3: Run test to verify it fails**

Run: `npx vitest run packages/accounts/src/hashing.test.ts`
Expected: FAIL — `./hashing.js` does not exist.

- [ ] **Step 4: Write `packages/accounts/src/hashing.ts`**

```ts
import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(scryptCallback);

/**
 * Password hashing — `node:crypto` `scrypt` (Global Constraints in the plan
 * this file implements: OWASP-acceptable, no native-binary dependency).
 *
 * Format: `scrypt$<salt-hex>$<hash-hex>`. Parameters (N=16384, r=8, p=1,
 * 64-byte key) are fixed constants, not stored per-hash — acceptable because
 * this codebase controls both write and read paths and has no legacy hashes
 * to support with different parameters.
 */

const KEY_LENGTH = 64;
const SCRYPT_OPTIONS = { N: 16384, r: 8, p: 1 } as const;

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const derived = (await scrypt(password, salt, KEY_LENGTH, SCRYPT_OPTIONS)) as Buffer;
  return `scrypt$${salt.toString('hex')}$${derived.toString('hex')}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const parts = stored.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const salt = Buffer.from(parts[1] as string, 'hex');
  const expected = Buffer.from(parts[2] as string, 'hex');
  const derived = (await scrypt(password, salt, expected.length, SCRYPT_OPTIONS)) as Buffer;
  return derived.length === expected.length && timingSafeEqual(derived, expected);
}
```

- [ ] **Step 5: Run test to verify it passes**

Run: `npx vitest run packages/accounts/src/hashing.test.ts`
Expected: PASS, all 3 cases.

- [ ] **Step 6: Write the failing auth-service test**

```ts
// packages/accounts/src/auth-service.test.ts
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
```

- [ ] **Step 7: Run test to verify it fails**

Run: `npx vitest run packages/accounts/src/auth-service.test.ts`
Expected: FAIL — `./auth-service.js` does not exist.

- [ ] **Step 8: Write `packages/accounts/src/auth-service.ts`**

```ts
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
    const user = await this.deps.store.users.getByEmail(input.email);
    if (user === undefined || user.status !== 'active') {
      return { ok: false, error: lpaError('UNAUTHORIZED', 'invalid email or password', { retryable: false }) };
    }

    const credential = await this.deps.store.credentials.getByUserId(user.user_id);
    if (credential === undefined || !(await verifyPassword(input.password, credential.password_hash))) {
      return { ok: false, error: lpaError('UNAUTHORIZED', 'invalid email or password', { retryable: false }) };
    }

    const now = this.deps.clock.now();
    const session: AuthSession = {
      session_id: this.deps.idGenerator('ath'),
      user_id: user.user_id,
      issued_at: now.toISOString(),
      expires_at: new Date(now.getTime() + SESSION_TTL_MS).toISOString(),
      revoked_at: null,
    };
    await this.deps.store.sessions.create(session);

    return ok({ user, session });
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
```

- [ ] **Step 9: Run test to verify it passes**

Run: `npx vitest run packages/accounts/src/auth-service.test.ts`
Expected: PASS, all 8 cases.

- [ ] **Step 10: Write `packages/accounts/src/index.ts`**

```ts
/**
 * @lpa/accounts — signup, login, sessions, learner-profile provisioning.
 *
 * Identity plane, separate from @lpa/learner-state (which owns canonical
 * learning-domain state once a learner_id exists).
 */

export * from './hashing.js';
export * from './auth-service.js';
```

- [ ] **Step 11: Full verify and commit**

Run: `npm run verify`
Expected: typecheck clean, 292/292 tests (281 + 3 hashing + 8 auth-service).

```bash
git add packages/accounts/
git commit -m "accounts: add @lpa/accounts — password hashing and AuthService"
```

---

### Task 8: API routes — `/v1/auth/*` and session-aware `authorize()`

**Files:**
- Modify: `apps/api/src/app.ts` (add auth routes; extend `authorize()`)
- Modify: `apps/api/src/api.test.ts` (add cases)
- Modify: `apps/api/src/wiring.ts` (compose `AuthService`, in-memory default —
  Task 9 later adds the real postgres branch on top of this)
- Modify: `apps/api/package.json` (add `@lpa/accounts` dependency)

**Interfaces:**
- Consumes: `AuthService` (Task 7), `AppDependencies` (existing, extended),
  `CompositionDependencies` (existing, extended).
- Produces: `POST /v1/auth/signup`, `POST /v1/auth/login`,
  `POST /v1/auth/logout`, `GET /v1/auth/me`; `authorize()` accepts either
  `x-learner-id` (unchanged) or `Authorization: Bearer <token>` (new);
  `compose()` always returns a working `deps.auth`.

- [ ] **Step 1: Add `auth` to `AppDependencies`**

In `apps/api/src/app.ts`, add the import and one field (`AppDependencies` is
around line 26):

```ts
import type { AuthService } from '@lpa/accounts';
```

```ts
export interface AppDependencies {
  readonly config: PlatformConfig;
  readonly store: DataStore;
  readonly unitOfWork: UnitOfWork;
  readonly stateService: LearnerStateService;
  readonly decisionEngine: DecisionEngine;
  readonly experiments?: ExperimentationService;
  readonly flowService?: LearningFlowService;
  readonly clock: Clock;
  readonly idGenerator?: (prefix: IdPrefix) => string;
  readonly logger: Logger;
  readonly sessions: SessionRegistry;
  readonly policyVersion: string;
  /** Optional: without it, /v1/auth/* returns 501 and authorize() only accepts x-learner-id. */
  readonly auth?: AuthService;
}
```

- [ ] **Step 2: Add the auth routes**

In `routeRequest`, right after the `/v1/domains` block (around line 161,
before the `learnerMatch` regex check — auth routes are not learner-scoped):

```ts
  if (method === 'POST' && url.pathname === '/v1/auth/signup') {
    if (deps.auth === undefined) return { status: 501, body: { error: { code: 'NOT_IMPLEMENTED', message: 'auth is not configured' } } };
    const body = await readJson(req);
    if (isErr(body)) return { status: 400, body: { error: body.error } };
    const { email, password, display_name: displayName } = body.value as Record<string, unknown>;
    if (typeof email !== 'string' || typeof password !== 'string' || typeof displayName !== 'string') {
      return { status: 400, body: { error: { code: 'VALIDATION_FAILED', message: 'email, password and display_name are required strings', retryable: false } } };
    }
    const result = await deps.auth.signup({ email, password, displayName });
    return isErr(result)
      ? { status: statusFor(result.error), body: { error: result.error } }
      : { status: 201, body: { user: result.value.user, learner_profile: result.value.learnerProfile } };
  }

  if (method === 'POST' && url.pathname === '/v1/auth/login') {
    if (deps.auth === undefined) return { status: 501, body: { error: { code: 'NOT_IMPLEMENTED', message: 'auth is not configured' } } };
    const body = await readJson(req);
    if (isErr(body)) return { status: 400, body: { error: body.error } };
    const { email, password } = body.value as Record<string, unknown>;
    if (typeof email !== 'string' || typeof password !== 'string') {
      return { status: 400, body: { error: { code: 'VALIDATION_FAILED', message: 'email and password are required strings', retryable: false } } };
    }
    const result = await deps.auth.login({ email, password });
    return isErr(result)
      ? { status: statusFor(result.error), body: { error: result.error } }
      : { status: 200, body: { user: result.value.user, session_token: result.value.session.session_id, expires_at: result.value.session.expires_at } };
  }

  if (method === 'POST' && url.pathname === '/v1/auth/logout') {
    if (deps.auth === undefined) return { status: 501, body: { error: { code: 'NOT_IMPLEMENTED', message: 'auth is not configured' } } };
    const token = bearerToken(req);
    if (token === undefined) return { status: 401, body: { error: { code: 'UNAUTHORIZED', message: 'missing bearer token', retryable: false } } };
    await deps.auth.logout(token);
    return { status: 204, body: undefined };
  }

  if (method === 'GET' && url.pathname === '/v1/auth/me') {
    if (deps.auth === undefined) return { status: 501, body: { error: { code: 'NOT_IMPLEMENTED', message: 'auth is not configured' } } };
    const token = bearerToken(req);
    if (token === undefined) return { status: 401, body: { error: { code: 'UNAUTHORIZED', message: 'missing bearer token', retryable: false } } };
    const result = await deps.auth.me(token);
    return isErr(result)
      ? { status: statusFor(result.error), body: { error: result.error } }
      : { status: 200, body: { user: result.value.user, learner_profiles: result.value.learnerProfiles } };
  }
```

- [ ] **Step 3: Extend `authorize()` to accept a bearer session**

`authorize()` (currently synchronous, around line 496) becomes async and
takes `deps` so it can resolve a session through `deps.auth`. Replace the
whole function:

```ts
async function authorize(
  deps: AppDependencies,
  req: IncomingMessage,
  learnerId: string,
): Promise<Result<undefined>> {
  const token = bearerToken(req);
  if (token !== undefined && deps.auth !== undefined) {
    const session = await deps.auth.resolveSession(token);
    if (!session.ok) return { ok: false, error: session.error };
    const profiles = await deps.auth.listLearnerProfiles(session.value.user_id);
    if (!profiles.some((profile) => profile.learner_id === learnerId)) {
      return {
        ok: false,
        error: { code: 'UNAUTHORIZED' as ErrorCode, message: 'session does not own this learner', retryable: false },
      };
    }
    return { ok: true, value: undefined };
  }

  // Fallback: the original header-based check, unchanged (existing tests rely on it).
  const header = req.headers['x-learner-id'];
  const presented = Array.isArray(header) ? header[0] : header;
  if (presented === undefined || presented === '') {
    return {
      ok: false,
      error: { code: 'UNAUTHORIZED' as ErrorCode, message: 'missing x-learner-id header', retryable: false },
    };
  }
  if (presented !== learnerId) {
    return {
      ok: false,
      error: { code: 'UNAUTHORIZED' as ErrorCode, message: 'x-learner-id does not match the requested learner', retryable: false },
    };
  }
  return { ok: true, value: undefined };
}

function bearerToken(req: IncomingMessage): string | undefined {
  const header = req.headers['authorization'];
  const presented = Array.isArray(header) ? header[0] : header;
  if (presented === undefined || !presented.startsWith('Bearer ')) return undefined;
  const token = presented.slice('Bearer '.length).trim();
  return token === '' ? undefined : token;
}
```

- [ ] **Step 4: Update the one call site**

`routeRequest` currently has `const authorized = authorize(req, learnerId);`
(around line 171). Change to:

```ts
  const authorized = await authorize(deps, req, learnerId);
```

- [ ] **Step 5: Add `@lpa/accounts` as a dependency**

In `apps/api/package.json`, add `"@lpa/accounts": "*"` to `dependencies`
(alphabetical position, matching the file's existing style). Run
`npm install` from the repo root.

- [ ] **Step 6: Compose `AuthService` into `apps/api/src/wiring.ts` (in-memory default)**

The real Postgres branch is Task 9's job; this step only makes `compose()`
always produce a working `auth`, backed by the in-memory adapter today, so
the routes Steps 1-4 added are actually reachable in tests and in a plain
`LPA_PERSISTENCE_ADAPTER=memory` run (the default).

Add to the top imports in `apps/api/src/wiring.ts`:

```ts
import { AuthService } from '@lpa/accounts';
import { inMemoryAccountStoreFactory } from '@lpa/persistence';
```

(`inMemoryAccountStoreFactory` joins the existing
`import { UnitOfWork, inMemoryDataStoreFactory, type DataStore } from '@lpa/persistence';`
line — merge them into one import statement, alphabetical within the
braces.)

In `compose()`, after the line `const store = storeResult.value;`, add:

```ts
  const accountStore = await inMemoryAccountStoreFactory().connect();
  const auth = new AuthService({ store: accountStore, clock, idGenerator });
```

Add `auth,` to the `deps` object literal (`CompositionDependencies`), on its
own line alongside `sessions:`, `tracer:`, etc. Also add `readonly auth: AuthService;`
to the `CompositionDependencies` interface (not optional here — `compose()`
always builds one, unlike `AppDependencies.auth` in `app.ts` which stays
optional so `createApp` can be called directly with a hand-built deps object
in isolation, e.g. from a future test that doesn't want auth at all).

- [ ] **Step 7: Write the failing tests, using the file's real harness**

`apps/api/src/api.test.ts` shares one `compose()`d server across the whole
file (`beforeAll`/`afterAll`, `baseUrl`) — there is no per-test app factory.
The new tests use that same shared `baseUrl` via `fetch`, exactly like every
existing test in the file (see `postEvidence` for the pattern). Add near the
bottom of the file, after the existing `describe` blocks and before the
`readJson`/`auth`/`postEvidence` helper functions:

```ts
describe('auth routes (accounts)', () => {
  function postAuth(path: string, body: unknown, token?: string): Promise<Response> {
    return fetch(`${baseUrl}${path}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...(token === undefined ? {} : { authorization: `Bearer ${token}` }) },
      body: JSON.stringify(body),
    });
  }

  function getAuth(path: string, token: string): Promise<Response> {
    return fetch(`${baseUrl}${path}`, { headers: { authorization: `Bearer ${token}` } });
  }

  it('signup then login then me works end to end, and logout revokes the session', async () => {
    const signup = await postAuth('/v1/auth/signup', {
      email: 'ada@example.com',
      password: 'a-strong-password',
      display_name: 'Ada',
    });
    expect(signup.status).toBe(201);

    const login = await postAuth('/v1/auth/login', { email: 'ada@example.com', password: 'a-strong-password' });
    expect(login.status).toBe(200);
    const { session_token: token } = await readJson<{ session_token: string }>(login);

    const me = await getAuth('/v1/auth/me', token);
    expect(me.status).toBe(200);
    const meBody = await readJson<{ user: { email: string } }>(me);
    expect(meBody.user.email).toBe('ada@example.com');

    const logout = await fetch(`${baseUrl}/v1/auth/logout`, { method: 'POST', headers: { authorization: `Bearer ${token}` } });
    expect(logout.status).toBe(204);

    const meAfterLogout = await getAuth('/v1/auth/me', token);
    expect(meAfterLogout.status).toBe(401);
  });

  it('login with wrong password fails with 401', async () => {
    await postAuth('/v1/auth/signup', { email: 'grace@example.com', password: 'right-password', display_name: 'Grace' });
    const login = await postAuth('/v1/auth/login', { email: 'grace@example.com', password: 'wrong-password' });
    expect(login.status).toBe(401);
  });

  it('a learner-scoped route accepts a bearer session that owns the learner', async () => {
    const signup = await postAuth('/v1/auth/signup', {
      email: 'hopper@example.com',
      password: 'a-strong-password',
      display_name: 'Hopper',
    });
    const { learner_profile: learnerProfile } = await readJson<{ learner_profile: { learner_id: string } }>(signup);

    const login = await postAuth('/v1/auth/login', { email: 'hopper@example.com', password: 'a-strong-password' });
    const { session_token: token } = await readJson<{ session_token: string }>(login);

    const state = await getAuth(`/v1/learners/${learnerProfile.learner_id}/state`, token);
    expect(state.status).not.toBe(401);
  });

  it('a learner-scoped route rejects a bearer session for a learner it does not own', async () => {
    await postAuth('/v1/auth/signup', { email: 'lovelace@example.com', password: 'a-strong-password', display_name: 'Lovelace' });
    const login = await postAuth('/v1/auth/login', { email: 'lovelace@example.com', password: 'a-strong-password' });
    const { session_token: token } = await readJson<{ session_token: string }>(login);

    const state = await getAuth(`/v1/learners/${LEARNER}/state`, token);
    expect(state.status).toBe(401);
  });

  it('x-learner-id still works unchanged when no bearer token is presented', async () => {
    const state = await fetch(`${baseUrl}/v1/learners/${LEARNER}/state`, { headers: auth() });
    expect(state.status).not.toBe(401);
  });
});
```

No new imports are needed — `baseUrl`, `LEARNER`, `readJson` and `auth()`
already exist in this file (used by every other `describe` block above).

- [ ] **Step 8: Run test to verify it fails, then re-run after Steps 1-6**

Run: `npx vitest run apps/api/src/api.test.ts`
Expected before Steps 1-6: FAIL (routes return 404, `/v1/auth/me` etc. don't
exist). Expected after: PASS, all 5 new cases plus the pre-existing 19.

- [ ] **Step 9: Full verify and commit**

Run: `npm run verify`
Expected: typecheck clean, 297/297 tests (292 + 5 new).

```bash
git add apps/api/src/app.ts apps/api/src/api.test.ts apps/api/src/wiring.ts apps/api/package.json
git commit -m "api: add /v1/auth/* routes; authorize() accepts a bearer session alongside x-learner-id"
```

---

### Task 9: Wiring — activate PostgreSQL for real, compose `AuthService`

**Files:**
- Modify: `packages/platform/src/config.ts` (add `approvals_file` field)
- Modify: `packages/platform/src/technology-decisions.ts` (flip
  `prv_persistence-postgres` to `approved`)
- Create: `config/approvals.json` (git-ignored — an operational record)
- Modify: `.gitignore` (add `config/approvals.json`)
- Modify: `apps/api/src/wiring.ts` (postgres branch on top of Task 8's
  in-memory-default `AccountStore`/`AuthService` wiring)
- Modify: `apps/worker/src/wiring.ts` (postgres branch, mirrors `apps/api`)
- Modify: `.env.example` (document the real local values)
- Modify: `.github/workflows/ci.yml` (financial-gate approved-count assertion)
- Test: `packages/platform/src/platform.test.ts` (add a case for
  `approvals_file`)

**Interfaces:**
- Consumes: everything from Tasks 1-8.
- Produces: a fully composed API and worker that can run against the real
  local PostgreSQL with `LPA_PERSISTENCE_ADAPTER=postgres`.

- [ ] **Step 1: Add `approvals_file` to platform config**

In `packages/platform/src/config.ts`, add to `PlatformConfigSchema`:

```ts
  approvals_file: z.string().min(1).optional(),
```

And in `loadConfig`'s `parsed` object:

```ts
    ...(raw['LPA_APPROVALS_FILE'] === undefined ? {} : { approvals_file: raw['LPA_APPROVALS_FILE'] }),
```

- [ ] **Step 2: Write the failing config test**

Add to `packages/platform/src/platform.test.ts` (find the existing
`describe('loadConfig'` block and add inside it):

```ts
  it('reads LPA_APPROVALS_FILE when present', () => {
    const config = loadConfig({ LPA_APPROVALS_FILE: './config/approvals.json' });
    expect(config.ok).toBe(true);
    if (config.ok) expect(config.value.approvals_file).toBe('./config/approvals.json');
  });

  it('leaves approvals_file undefined when not set', () => {
    const config = loadConfig({});
    expect(config.ok).toBe(true);
    if (config.ok) expect(config.value.approvals_file).toBeUndefined();
  });
```

- [ ] **Step 3: Run test to verify it fails, then re-run after Step 1**

Run: `npx vitest run packages/platform/src/platform.test.ts`
Expected before Step 1: FAIL (`approvals_file` always undefined because the
schema doesn't parse it, but wait — Step 1 already adds the field, so if
you're doing TDD strictly, write this test *before* Step 1's schema change).
Expected after: PASS.

- [ ] **Step 4: Flip the technology decision to approved**

In `packages/platform/src/technology-decisions.ts`, find the
`prv_persistence-postgres` entry (`decision_id: 'prv_persistence-postgres'`)
and change exactly two fields:

```ts
    decision_status: 'approved',
```
```ts
    cost_approval_status: 'approved',
```

(Leave every other field — `provider`, `service`, `functional_reason`, etc.
— unchanged; they were already accurate.)

- [ ] **Step 4b: Update CI's financial-gate assertion**

`.github/workflows/ci.yml` has a `Financial gate (no unapproved paid
dependency)` step that counts `decision_status: 'approved'` occurrences in
`technology-decisions.ts` and fails unless it's exactly `2`. This check
exists precisely so a decision like the one Step 4 just made requires a
deliberate, visible CI change — not an oversight to route around. Change:

```js
          if (approved !== 2) {
```

to:

```js
          if (approved !== 3) {
```

and:

```js
            console.error('expected exactly 2 approved technology decisions, found ' + approved);
```

to:

```js
            console.error('expected exactly 3 approved technology decisions, found ' + approved);
```

- [ ] **Step 5: Run the existing platform test suite**

Run: `npx vitest run packages/platform/src/platform.test.ts`
Expected: check whether any existing test asserts `deferredDependencies()`
includes `prv_persistence-postgres` or that exactly N decisions are deferred
— if so, update that assertion's expected count/list to reflect one fewer
deferred item. Otherwise no change needed.

- [ ] **Step 6: Create the approval artefact file**

```json
// config/approvals.json
[
  {
    "decision_id": "prv_persistence-postgres",
    "approved_by": "elaymdr@gmail.com",
    "approved_at": "2026-09-17T00:00:00.000Z",
    "note": "Local PostgreSQL 16 via Docker for development; activates the already-implemented and tested adapter. Approved 2026-09-17 per docs/superpowers/specs/2026-09-17-accounts-and-web-app-design.md."
  }
]
```

- [ ] **Step 7: Git-ignore it**

In `.gitignore`, add:

```
config/approvals.json
```

(It's an operational record of who approved what and when — not source, and
per `docs/governance/technology-approvals.md`'s own stated process, it lives
outside version control the same way `.env` does.)

- [ ] **Step 8: Give `apps/api/src/wiring.ts` a real postgres branch**

Task 8 already made `compose()` build `store` via `createStore(config.value)`
(the original memory-only version) and `accountStore` via
`inMemoryAccountStoreFactory().connect()` unconditionally. This step makes
both config-driven instead.

Add to the imports (merge into the existing lines, don't duplicate):

```ts
import { readFile } from 'node:fs/promises';

import {
  createPgSqlClient,
  createPostgresAccountStore,
  createPostgresDataStore,
  inMemoryAccountStoreFactory,
  inMemoryDataStoreFactory,
  UnitOfWork,
  type AccountStore,
  type DataStore,
} from '@lpa/persistence';
import { loadConfig, type ApprovalRegister, type PlatformConfig, type RawEnvironment } from '@lpa/platform';
```

Replace the existing `createStore` function (added in Task 8's absence — if
Task 8 didn't add one because it called `inMemoryDataStoreFactory().connect()`
inline, check the file's current `createStore` from before this whole plan
started; it already exists from before Task 1, per the wiring.ts excerpt
read at plan-design time) with:

```ts
async function loadApprovals(path: string | undefined): Promise<ApprovalRegister> {
  if (path === undefined) return [];
  try {
    const raw = await readFile(path, 'utf8');
    return JSON.parse(raw) as ApprovalRegister;
  } catch {
    return [];
  }
}

async function createStore(config: PlatformConfig): Promise<Result<DataStore>> {
  switch (config.persistence_adapter) {
    case 'memory':
      return { ok: true, value: await inMemoryDataStoreFactory().connect() };
    case 'postgres': {
      if (config.database_url === undefined) {
        return { ok: false, error: { code: 'VALIDATION_FAILED', message: 'DATABASE_URL is required for the postgres adapter', retryable: false } };
      }
      const approvals = await loadApprovals(config.approvals_file);
      const client = createPgSqlClient(config.database_url);
      return createPostgresDataStore({ client, approvals });
    }
    default:
      return { ok: false, error: { code: 'VALIDATION_FAILED', message: `unsupported persistence adapter: ${String(config.persistence_adapter)}`, retryable: false } };
  }
}

async function createAccounts(config: PlatformConfig): Promise<AccountStore> {
  if (config.persistence_adapter === 'postgres' && config.database_url !== undefined) {
    return createPostgresAccountStore(createPgSqlClient(config.database_url));
  }
  return inMemoryAccountStoreFactory().connect();
}
```

Then change the two lines Task 8 added —

```ts
  const accountStore = await inMemoryAccountStoreFactory().connect();
  const auth = new AuthService({ store: accountStore, clock, idGenerator });
```

— to:

```ts
  const accountStore = await createAccounts(config.value);
  const auth = new AuthService({ store: accountStore, clock, idGenerator });
```

Everything else Task 8 wired (`auth,` in the `deps` object, the
`CompositionDependencies.auth` field) stays exactly as it was.

- [ ] **Step 9: Update `apps/worker/src/wiring.ts`**

The worker doesn't need `AuthService` (it has no HTTP routes), but its
`composeWorker` currently refuses `LPA_PERSISTENCE_ADAPTER=postgres` outright
(lines 44-55 today). Replace that refusal block plus the store construction.

Add to the import block:

```ts
import { UnitOfWork, createPgSqlClient, createPostgresDataStore, inMemoryDataStoreFactory, type DataStore } from '@lpa/persistence';
```

(replacing the existing `import { UnitOfWork, inMemoryDataStoreFactory } from '@lpa/persistence';` line). Also add `type ApprovalRegister` to the existing `import { loadConfig, type RawEnvironment } from '@lpa/platform';` line, making it
`import { loadConfig, type ApprovalRegister, type RawEnvironment } from '@lpa/platform';`.
Add near the top of the file, after the imports:

```ts
async function loadApprovals(path: string | undefined): Promise<ApprovalRegister> {
  if (path === undefined) return [];
  try {
    const raw = await (await import('node:fs/promises')).readFile(path, 'utf8');
    return JSON.parse(raw) as ApprovalRegister;
  } catch {
    return [];
  }
}

async function createStore(config: {
  readonly persistence_adapter: 'memory' | 'postgres';
  readonly database_url?: string;
  readonly approvals_file?: string;
}): Promise<Result<DataStore>> {
  if (config.persistence_adapter === 'memory') {
    return { ok: true, value: await inMemoryDataStoreFactory().connect() };
  }
  if (config.database_url === undefined) {
    return { ok: false, error: { code: 'VALIDATION_FAILED', message: 'DATABASE_URL is required for the postgres adapter', retryable: false } };
  }
  const approvals = await loadApprovals(config.approvals_file);
  const client = createPgSqlClient(config.database_url);
  return createPostgresDataStore({ client, approvals });
}
```

Then replace lines 44-59 (the `if (config.value.persistence_adapter === 'postgres') { return { ok: false, ... }; }` block through `const store = await inMemoryDataStoreFactory().connect();`) with:

```ts
  const clock = systemClock;
  const idGenerator = (prefix: IdPrefix): string => newId(prefix);
  const storeResult = await createStore(config.value);
  if (isErr(storeResult)) return storeResult;
  const store = storeResult.value;
```

(`clock` and `idGenerator` were already declared right after the removed
block in the original file — do not duplicate them; this replacement folds
them into the same position.)

- [ ] **Step 10: Update `.env.example`**

```
DATABASE_URL=postgres://lpa:lpa@localhost:5532/lpa
LPA_PERSISTENCE_ADAPTER=memory   # memory | postgres — set to postgres once you have a local DB running (see docs/superpowers/specs/2026-09-17-accounts-and-web-app-design.md)
LPA_APPROVALS_FILE=./config/approvals.json
```

(Keep every other line in the file unchanged — this only updates the
`DATABASE_URL` value and adds the `LPA_APPROVALS_FILE` line, right after the
existing persistence section.)

- [ ] **Step 11: Manual end-to-end verification against the real database**

```bash
LPA_ENV=local LPA_PERSISTENCE_ADAPTER=postgres DATABASE_URL=postgres://lpa:lpa@localhost:5532/lpa LPA_APPROVALS_FILE=./config/approvals.json npx tsx apps/api/src/main.ts &
sleep 2
curl -s -X POST http://localhost:8080/v1/auth/signup -H 'content-type: application/json' -d '{"email":"e2e@example.com","password":"a-strong-password","display_name":"E2E"}'
curl -s -X POST http://localhost:8080/v1/auth/login -H 'content-type: application/json' -d '{"email":"e2e@example.com","password":"a-strong-password"}'
kill %1
```

Expected: signup returns `201` with a `user` and `learner_profile`; login
returns `200` with a `session_token`. Then verify the row is really in
PostgreSQL: `docker exec lpa-postgres psql -U lpa -d lpa -c "SELECT email FROM app_user"` shows `e2e@example.com`. Clean up:
`docker exec lpa-postgres psql -U lpa -d lpa -c "DELETE FROM app_user WHERE email = 'e2e@example.com'"`.

- [ ] **Step 12: Full verify and commit**

Run: `npm run verify`
Expected: typecheck clean, 299/299 tests (297 + 2 config tests). This run
still uses the in-memory adapter (the default) — Step 11 is the only
postgres-adapter verification, done manually because CI has no live
database, matching the project's existing documented posture.

```bash
git add packages/platform/src/config.ts packages/platform/src/technology-decisions.ts packages/platform/src/platform.test.ts .gitignore apps/api/src/wiring.ts apps/worker/src/wiring.ts .env.example .github/workflows/ci.yml
git commit -m "wiring: activate PostgreSQL for real (prv_persistence-postgres approved)"
```

(`config/approvals.json` is intentionally not committed — Step 7 git-ignored
it.)

---

### Task 10: Update documentation to match reality

**Files:**
- Modify: `docs/phase-status.md`
- Modify: `docs/architecture/module-map.md`
- Modify: `docs/operations/runbook.md`
- Modify: `README.md`
- Modify: `docs/governance/technology-approvals.md`

**Interfaces:** none — this task only brings prose in line with the code
Tasks 1-9 shipped, matching this repository's own discipline (every prior
session in this codebase's history updates docs in the same pass as the
feature, never as an afterthought).

- [ ] **Step 1: Update `docs/phase-status.md`**

- Phase 07 table: add a row for the account system (`app_user`,
  `learner_profile`, `user_credential`, `auth_session` — all now populated,
  not dormant).
- Update the test count to the final total from Task 9 Step 12.
- Phase 07's "Postgres driver binding and live-database verification" row:
  change from `Deferred` to `Implemented` (Task 5 closed it).

- [ ] **Step 2: Update `docs/architecture/module-map.md`**

Add `@lpa/accounts` to the plane diagram and ownership table (identity
plane, alongside but distinct from `@lpa/learner-state`).

- [ ] **Step 3: Update `docs/operations/runbook.md`**

Update the persistence-adapter table (development/staging/production rows)
now that postgres is approved and locally activated, not just "adapter
ready, selection deferred." Note the Docker-based local setup
(`lpa-postgres`, port `5532`) as the current dev path.

- [ ] **Step 4: Update `README.md`**

Add `@lpa/accounts` to the package listing; update the test count.

- [ ] **Step 5: Update `docs/governance/technology-approvals.md`**

Move `prv_persistence-postgres` from "deferred" to a new "approved" section,
recording what was actually approved (matches `config/approvals.json`'s
content, without the file itself being committed — this doc is the
human-readable record `technology-approvals.md` already promised to be).

- [ ] **Step 6: Full verify and commit**

Run: `npm run verify`
Expected: unchanged pass count (docs-only task).

```bash
git add docs/phase-status.md docs/architecture/module-map.md docs/operations/runbook.md README.md docs/governance/technology-approvals.md
git commit -m "docs: reflect the activated PostgreSQL adapter and the new account system"
```
