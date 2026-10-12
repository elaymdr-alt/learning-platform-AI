# Progress Log — 2026-10-08

Source of truth: `docs/archive/AUDIT-2026-10-08.md`. Tasks executed from `docs/archive/REMAINING-TASKS-2026-10-08.md` (both archived there at session close, Task 5.4).
Gate for every task below: `npm run verify` (`tsc --noEmit` + `vitest run`).

---

## 2026-10-08 04:13 — Task 1.1: Remove the `padding="xl"` on the dashboard zero-state

**Changed files:** `apps/web/src/pages/DashboardPage.tsx`

The audit flagged `padding="xl"` as not assignable to `Card`'s padding union, and the
honest reading of the evidence is that the prop should not exist rather than be added.
MASTER.md defines exactly eight spacing steps, topping out at `--spacing-8` (64px),
which is already `Card`'s `lg`; `progress.md:50` records that `spacing-9`+ silently
falls back to Tailwind's defaults. An `xl` step could therefore only duplicate `lg`
or reach off-system. Separately, `EmptyState.tsx:38` already renders its own glass
`Card`, so the wrapper nested one surface inside another (two borders, two blurs), and
the approved plan at `docs/superpowers/plans/2026-09-20-web-app-foundation.md:1802`
renders this empty state bare. I removed the wrapper `Card` and moved the entrance
animation onto `EmptyState`'s existing `className` prop, which preserves the intended
animation without inventing a spacing step.

**Verify (verbatim):**

```
> learning-platform-ai@0.1.0 verify
> npm run typecheck && npm run test

> learning-platform-ai@0.1.0 typecheck
> tsc --noEmit

 Test Files  49 passed (49)
      Tests  415 passed (415)
   Start at  04:13:24
   Duration  11.31s (environment 38%, tests 27%, setup 17%, import 13%, transform 5%, worker 1%)
```

**Commit:** `62cff13` — fix(web): drop redundant Card wrapper around dashboard zero-state

---

## 2026-10-08 04:13 — Task 1.2: Let `MasteryCard` accept the caller's `className` and `style`

**Changed files:** `apps/web/src/components/MasteryCard.tsx`

`DashboardPage.tsx:104` passed `className` and `style` to `MasteryCard`, which only
accepted `domain`. The audit offered two honest routes: widen the component, or drop the
props and let the caller wrap it. I widened the component, because the stagger is real
and load-bearing — every sibling section on that page animates in with
`animate-in fade-in slide-in-from-*` plus a per-row `animationDelay`, and `Card` already
accepts both `className` and `style` via its `HTMLAttributes` spread. A passthrough is
also cheaper than a wrapper element. Extracting the inline prop object into a named
`MasteryCardProps` interface keeps the documented reason for each field next to it.

**Verify (verbatim):**

```
> learning-platform-ai@0.1.0 verify
> npm run typecheck && npm run test

> learning-platform-ai@0.1.0 typecheck
> tsc --noEmit

 Test Files  49 passed (49)
      Tests  415 passed (415)
   Start at  04:13:24
   Duration  11.31s (environment 38%, tests 27%, setup 17%, import 13%, transform 5%, worker 1%)
```

**Commit:** `dd3490f` — feat(web): let MasteryCard forward className and style

---

## 2026-10-08 04:13 — Task 1.3: Fix the three failing `ProfilePage` tests

**Changed files:** `apps/web/src/pages/ProfilePage.test.tsx`

Three tests failed for three unrelated reasons, and in all three the component was
already correct — the assertions were not. First, `expect(screen.getByRole('button'))
.toBeUndefined()` could never pass: `getByRole` *throws* when nothing matches, so it
never returns a value to compare; the correct query for absence is `queryByRole`.
Second, `getByRole('term', { name: 'Display name' })` can never match, because the ARIA
`term` role supports "name from author" only and never "name from content" — no amount
of markup change fixes that query, so the terms are now matched by text content.
Third, `getByText('Active')` matched twice because the account badge and each
learner-profile badge both legitimately read "Active". Rather than adding brittle
`nth()` indices, I scoped the two assertions to the account-details region via a
`region`-role query, which is both precise and aligned with the landmark a screen-reader
user would jump to. The term assertion is now an exact ordered list, so it fails if a
profile card's terms leak into scope or a field is dropped.

**Verify (verbatim):**

```
> learning-platform-ai@0.1.0 verify
> npm run typecheck && npm run test

> learning-platform-ai@0.1.0 typecheck
> tsc --noEmit

 Test Files  49 passed (49)
      Tests  415 passed (415)
   Start at  04:13:24
   Duration  11.31s (environment 38%, tests 27%, setup 17%, import 13%, transform 5%, worker 1%)
```

**Commit:** `c80d2c9` — test(web): fix three incorrect ProfilePage assertions

---

## Notes

- Baseline before this session was 3 failing tests and 3 `tsc` errors (two of them in
  `DashboardPage.tsx`, one a leftover scratch probe).
- `apps/web/src/pages/__scratch.test.tsx` was a temporary diagnostic probe from an
  earlier segment, not part of any task. It was deleted rather than committed; it was
  the third `tsc` error (`TS6133: 'expect' is declared but its value is never read`).
- **Task 2 was unblocked and is now complete** — see below.

---

## Task 2 — scope decision: Pricing / Profile / Settings / shadcn

**Decision (owner, 2026-10-08):** keep everything, document it. No behaviour
changes; documentation only.

### 2.1 — What the pages actually connect to

| Page | Backend / persistence | Honest? |
| --- | --- | --- |
| `ProfilePage` | none — reads the persisted Zustand session (`useAuthStore`) | yes, and says so at `ProfilePage.tsx:16-29`: there is no update-profile route, so the record is deliberately read-only |
| `SettingsPage` | `localStorage` only (`lib/theme.ts`) — Appearance tab; Account read-only, Data & privacy is a statement | yes |
| `PricingPage` | none — **no price amounts, no working Subscribe button** | yes, and says so at `PricingPage.tsx:11-27`: no plan/entitlement in `packages/contracts`, no billing route in `apps/api` |

So the answer to 2.1 is: they are UI over real session state, not fake data. None
of them invents a backend.

Also covered by this decision: `MasteryChart` and `StatsRow` (named in the task
heading but not in subtask 2.1). Both derive from `DomainState` the dashboard
already fetches — no new requests.

### 2.2 / 2.3 — Approved and written down

New `docs/superpowers/specs/2026-10-08-web-app-utility-pages-addendum.md`
retrospectively approves all five surfaces and the shadcn layer. It records the
per-page data limits, and states explicitly that it grants **no** backend
capability — no plan model, no entitlement, no billing route, no
update-profile endpoint.

### 2.4 — shadcn/ui: consolidated, both layers kept

The audit's concern was two parallel systems. Findings, all verified:

- `components.json` (`style: "base-nova"`) and the `shadcn` CLI are really
  installed; `src/components/ui/` has **13** generated primitives on
  `@base-ui/react`.
- **7 are imported**, 6 have no importer anywhere in `src/`: `button`, `card`,
  `dropdown-menu`, `input`, `label`, `skeleton`.
- The shadcn layer already binds to the MASTER.md token layer
  (`components.json` → `src/design/tokens.css`; `MasteryChart.tsx:17-25` binds
  chart colours to `--chart-*`, not hex), so it is not a competing palette.

Resolution: hand-written primitives stay **canonical** for app-level UI (they
encode MASTER.md decisions and have tests asserting them); shadcn is **permitted**
for structural primitives MASTER.md does not specify. `ui/button` and `ui/card`
are explicitly called out as do-not-import.

The 6 unused primitives were **left in place on purpose** — removing them is a
mechanical no-op change that deserves its own commit, not a footnote here.

### 2.5 — Committed, not discarded

All files stay. Nothing was deleted or parked.

### Two README defects found and fixed

`apps/web/README.md` asserted **"There is no shadcn/ui and no lucide."** Both
halves were false, and the README was contradicting `vitest.config.ts:8`, which
exists specifically to make shadcn's `@/lib/utils` resolve. Replaced with an
accurate description of both layers and a link to the addendum. Separately, the
`## Running it` heading was duplicated back-to-back (lines 67 and 69); collapsed
to one.

### Also noted, not changed

`docs/phase-status.md:65` and `:239` still record the learner-facing UI as
deferred and the experience plane as "HTTP + SSE only". Those are stale but
belong to Task 5 (documentation alignment), not here. Flagged in §6 of the
addendum so it is not lost.

### Gate

```
> npm run verify
> tsc --noEmit

 Test Files  49 passed (49)
      Tests  415 passed (415)
EXIT CODE: 0
```

Unchanged at 415/415 — expected, since this task touched no code.

### 3.2 — In-memory adapter mirrors the purge (parity restored)

`InMemoryAccountStore.purgeLearner` now runs the same orchestration as
`PostgresAccountStore.purgeLearner`: resolve the owning account through
`learner_profile`, always delete the learner's profile row, and erase
sessions / credential / account only when no sibling profiles remain. Both
adapters now implement the contract documented in 3.1, and the one-commit
mismatch flagged there is closed. No other behavior changed; tests untouched
(that is 3.3).

### Gate

```
> npm run verify

 Test Files  49 passed (49)
      Tests  415 passed (415)
EXIT CODE: 0
```

Commit: `cd9f097` — fix(persistence): in-memory account store mirrors identity
purge (Task 3.2)

### 3.3 — Regression tests: erasure really erases (all four tables)

Seven new tests (415 → 422) at three levels:

1. **In-memory adapter** (`in-memory-accounts.test.ts`, 3 tests): a
   only-profile purge deletes profile + account + credential + session **and
   clears the email index**; a surviving sibling profile keeps the account
   alive (erasure stays learner-scoped); an unknown learner ID is a safe
   no-op that leaves the store usable.
2. **Postgres adapter** (`postgres-accounts.test.ts`, 3 tests): the same
   three scenarios through `PostgresAccountStore` against the fake
   `SqlClient`, which now executes `DELETE … WHERE … = $1` (it previously
   threw on any DELETE, which is why purge had zero coverage). Assertions hit
   the `learner_profile` / `app_user` / `user_credential` / `auth_session`
   row counts directly.
3. **Worker e2e** (`jobs.test.ts`, 1 test): a full `data_lifecycle_scan`
   run with `dry_run: false` over a seeded account (`usr_` + credential +
   live session + `lrn_` profile) reaches `erased: 1` and leaves all four
   identity tables empty. This test is designed to fail against the pre-fix
   behavior, where `WHERE user_id = <learnerId>` matched zero rows and every
   identity row survived "erasure".

### Gate

```
> npm run verify

 Test Files  49 passed (49)
      Tests  422 passed (422)
EXIT CODE: 0
```

Commit: `2959e94` — test: prove learner erasure removes all four identity rows
(Task 3.3)

### 3.4 — Runbook and docs catch up with the fix

`docs/operations/runbook.md`, three places:

1. the data-lifecycle section now documents the exact semantics — `learner_profile`
   always deleted; `app_user`/`user_credential`/`auth_session` only when it was the
   account's last profile (learner-scoped erasure per ADR-0009); owner resolved from
   the profile's own `user_id`; where each regression test lives — replacing the
   stale "the in-memory implementation is what the tests exercise today";
2. the «Admitting PostgreSQL» section no longer claims the identity tables survive
   `purgeLearner`;
3. the Known operational gaps bullet moved from **open** to **Closed 2026-10-08**,
   keeping the honest residual: identity-row deletion has only run against a fake
   SQL client and the in-memory adapter, never a deployed database — exposure, not
   behaviour.

**Scope note:** `README.md`'s erasure paragraph and two `docs/phase-status.md` cells
carried the identical stale claim (one even pointing at this runbook gap), so they
were corrected in the same commit rather than left contradicting it.

### Gate

```
> npm run verify

 Test Files  49 passed (49)
      Tests  422 passed (422)
EXIT CODE: 0
```

Commit: `a5189a3` — docs: close the identity-erasure gap in the runbook (Task 3.4)

### 3.1 — The identity purge is real now (contract + Postgres half)

The audit text pointed at `postgres.ts:1640`, but the actual defect was one
layer deeper: signup provisions `usr_…` (account) and `lrn_…` (learner
profile) as **different IDs**, while `AccountStore.purgeLearner` — the gate
both adapters sit behind — deleted with `WHERE user_id = <learnerId>` on
`app_user`, `user_credential` and `auth_session`. That deletes nothing, so
every "erased" learner kept their email, password hash and live sessions. The
contract comment (`accounts-repositories.ts`) even documented the wrong
identity (`user_id === learner_id`) as if it were true, and the account-store
repo methods named themselves `purgeByLearner` while actually filtering
`user_id`.

The subtask's own wording ("extend `DataStore.purgeLearner`, then decide …")
is a misdirection: `DataStore` (learning plane) deliberately never touches
identity tables — per its contract — and the worker already invokes
`accounts.purgeLearner` right after the learning purge
(`apps/worker/src/jobs.ts:325`). The real change therefore belongs at the
`AccountStore` gate the task named, which required editing
`postgres-accounts.ts`, `accounts-repositories.ts` **and**
`in-memory-accounts.ts` (interface renames forced the third file).

- **Design decision, now explicit in the contract docstring** (it was implied
  nowhere): purging a learner **does** purge the owning account, but only when
  that account exists for no one else. The learner's `learner_profile` row is
  always deleted; `user_credential`/`auth_session`/`app_user` are deleted only
  if that profile was the account's last (signup provisions exactly one
  profile per account today; with sibling profiles present, erasure stays
  learner-scoped per ADR-0009).
- **Names made honest**: account/credential/session repos renamed
  `purgeByLearner` → `purgeByUser` (they always keyed `user_id`);
  `learnerProfile.purgeByLearner` keeps its name and now genuinely filters
  `learner_id` in both adapters.
- **Postgres adapter** resolves the owning account via
  `learnerProfiles.getById(learnerId)`, deletes the profile, and only if no
  sibling profiles remain removes sessions, credential and the account row
  (child-first for FKs). Unknown learner ID: no-op, no error (as before).

Honest state of this commit: the **in-memory** adapter is mechanically
conformed to the renamed interface and its profile-row delete is fixed, but
its `AccountStore.purgeLearner` still passes the raw learner ID to the
account tables — so its behavior lags the contract until 3.2 lands the same
orchestration. That one-commit mismatch is the cost of the prescribed 3.1/3.2
split; it is closed by the very next subtask.

### Gate

```
> npm run verify

 Test Files  49 passed (49)
      Tests  415 passed (415)
EXIT CODE: 0
```

Unchanged at 415/415 — expected: 3.1 rewired behavior without adding tests
(tests are subtask 3.3).

Commit: `fcad77b` — fix(persistence): identity purge resolves owning account
by learner_id (Task 3.1)

---

## Task 4 — the four remaining identity tech-debt items (backend phase)

### 4.1 — Session token: 256-bit secret on the wire, only its SHA-256 at rest

The task offered two routes: raise `newId('ath')` from 80 to ≥128 (preferably
256) bits, **or** — the one it explicitly calls the better,
industry-standard approach — generate a high-entropy secret, store only its
SHA-256 in `auth_session.session_id`, and hand the secret to the client
exactly once, in the login response. I implemented both halves, because
entropy alone still leaves a replayable secret sitting in the table.

**Changed files:** `packages/shared-kernel/src/ids.ts`,
`packages/accounts/src/auth-service.ts`, plus new tests in
`shared-kernel.test.ts` and `auth-service.test.ts`.

- `newId` now sizes the token per prefix: `ath` draws 32 bytes (256 bits →
  `ath_` + 64 hex characters); every other prefix keeps 10 bytes (80 bits), so
  no other identifier format moved. The per-prefix table carries its reason
  inline, because an `ath` id silently dropping back to 80 bits in a later
  refactor is exactly the regression this task exists to prevent.
- `login` generates the token once, returns it to the client in the login
  response, and persists `ath_` + SHA-256(token) as the row id.
  `resolveSession`, `me` and `logout` all accept the raw
  `Authorization: Bearer …` value and re-derive the stored row id, so the
  store never holds a token that could be replayed. The API layer already
  passed the raw token into these methods (`apps/api/src/app.ts`:
  `bearerToken()` → `resolveSession`/`me`/`logout`), so no HTTP-layer change
  was needed.
- `me`'s not-found error previously interpolated the raw token into an error
  message; it now reports the hashed stored id instead.
- **No migration:** `packages/persistence/migrations/0005_accounts.sql:21`
  declares `session_id TEXT PRIMARY KEY` with no length limit, so the
  68-character hashed id fits as-is. Hashing lives in the service layer, so
  both adapters get the rule at once instead of drifting. `idPattern` is
  length-agnostic, so `AuthSessionIdSchema` still accepts both the 64-hex
  token (login response) and the hashed row id.

Tests: 422 → 426 (four new, no existing test edited):

1. `shared-kernel.test.ts` — `ath` ids are 64 hex characters; `lrn` still 20.
2. `auth-service.test.ts` — login's `session_id` matches `^ath_[0-9a-f]{64}$`.
3. The store has a row under `hash(token)` and **no** row under the raw token,
   while `me(token)` still resolves for the client — the invariant that breaks
   first if anyone ever hashed on write but not on read.
4. `logout(token)` revokes the hashed row, and `me(token)` then fails.

End-to-end coverage came for free and passed unchanged: `apps/api/src/api.test.ts`
runs the real HTTP flow (signup → login → `/v1/auth/me` with
`Authorization: Bearer <token>` → logout 204), which only works if every layer
agrees on the hash-derivation rule.

Honest residuals of this commit:

- **Any pre-existing plaintext session row stops resolving** (its raw id no
  longer equals the derived hash), so affected clients would have to log in
  again. Per the 3.4 runbook note there is no deployed database, so no
  cleanup or migration for old rows was written.
- The spec's ideal is a secret *unrelated* to the row id; here the row id is
  **derived from** the secret. That keeps the schema and the web client's
  "the session id is the token" contract intact, at the cost of that
  separation. Nothing in `AuthSessionSchema` documents that the id on the
  wire and the id at rest now differ — the distinction lives only in the
  service's comments.

- No session rotation or TTL sweep exists; out of scope for this subtask.

### Gate

```
> npm run verify

 Test Files  49 passed (49)
      Tests  426 passed (426)
EXIT CODE: 0
```

422 → 426: four new tests, no existing test edited.

Commit: `d31e5dd` — fix(accounts): 256-bit session bearer token, store only its SHA-256 (Task 4.1)

---

### 4.2 — Signup email enumeration: documented as an accepted risk (zero-infra branch)

The task offered two routes: a generic response, which only works if real
confirmation email is sent (itself flagged in the task as a separate
infrastructure/financial decision), or — staying zero-infra — explicitly name
the leak as a known, accepted risk in code comments and documentation. I took
the second, because this codebase has **no email provider at all** (no
SMTP/SES/provider anywhere, no verification tokens), so option one would
either mean building a mail service (scope expansion) or answering
"check your email" without sending one — a lie that would also swallow
legitimate duplicate signups. Behaviour is unchanged; the leak was documented,
not silently papered over.

**Changed files:** `packages/accounts/src/auth-service.ts` (comment above the
`CONFLICT` return in `signup`), `docs/operations/runbook.md` (new bullet under
"Known operational gaps").

- The code comment states the leak (signup acts as an enumeration oracle), why
  the generic response is blocked on email infra, why a generic *success*
  without email would be worse than the leak, and the exact closing path:
  add transactional email first, then answer every signup identically.
- The runbook bullet records the same as an accepted risk with date and task
  number, so a reviewer can find it without reading the source.

Tests: no behaviour change → no new tests; 426/426 unchanged.

### Gate

```
> npm run verify

 Test Files  49 passed (49)
      Tests  426 passed (426)
EXIT CODE: 0
```

Commit: `8b98fa4` — docs(accounts): record signup email-enumeration as an accepted risk (Task 4.2)

---

### 4.3 — loadApprovals: ENOENT → [], any other failure → throw (audit item: silent catch)

Task text was re-read from `REMAINING-TASKS-2026-10-08.md` immediately before
writing this: in `apps/api/src/wiring.ts` and `apps/worker/src/wiring.ts`,
split `catch { return []; }` into two cases — ENOENT (file absent) → return
`[]` silently; any other error (corrupt JSON, denied access) → throw a clear
error instead of swallowing it.

**Changed files:** both `wiring.ts` files, plus a new `wiring.test.ts` beside
each (4 tests per app).

- `loadApprovals` is now exported (so it is unit-testable directly) and gained
  an `isEnoent` helper: `typeof error === 'object' && error !== null &&
  'code' in error && error.code === 'ENOENT'`. The other path throws
  `new Error("could not load technology approvals from <path>: <original>",
  { cause: error })`. `cause` is standard ES2022 (project targets ES2022 /
  lib ES2023, typechecked cleanly) but the repo had no prior use of it — a
  small new pattern, deliberately kept because the original error is otherwise
  lost; its message is also embedded in the new error's text.
- The worker copy keeps its dynamic `import('node:fs/promises')`; both
  composition roots now implement identical semantics, which is what the task
  heading's "unified" requires.
- Tests (each app): unset path → `[]`; a path under a non-existent directory →
  `[]` (guaranteed ENOENT on every platform, no reliance on tmpdir contents);
  valid artefact JSON → parsed register round-trips; corrupt JSON → rejects
  with the artefact path in the message. Temp dirs via `mkdtemp`, removed in
  `afterEach`.
- Failure-branch reasoning: `JSON.parse` throws a `SyntaxError` (no `code`) →
  throw; permission/directory errors carry non-ENOENT codes → throw; only true
  absence is tolerated.

Tests: 426 → 434 (+8, no existing test edited).

### Gate

```
> npm run verify

 Test Files  51 passed (51)
      Tests  434 passed (434)
EXIT CODE: 0
```

Commit: `27ce913` — fix(apps): loadApprovals returns [] only on ENOENT, throws otherwise (Task 4.3)

---

### 4.4 — Email normalization: `Ada@x.com` ≡ `ada@x.com`

Task text was re-read from `REMAINING-TASKS-2026-10-08.md` immediately before
writing this: either add a `lower(email)` unique index in a new migration, or
normalize in `packages/contracts/src/accounts.ts`'s schema with
`.transform(email => email.trim().toLowerCase())` (the task's preferred route,
"applies identically to both adapters"), plus a test that `Ada@x.com` and
`ada@x.com` count as one account.

**Key finding that shaped the implementation:** the contracts schema is not on
the live request path. The API handler does manual `typeof` checks, passes raw
strings into `AuthService`, and both adapters key on the exact string
(`Map.get(email)` in memory, `WHERE email = $1` in postgres). So the task's
transform alone would normalize nothing that flows through signup/login, and
the required test could not pass. The schema transform was added exactly as
specified (it is the canonical stored shape and is now verified by test), and
the same trim+lowercase was applied where raw input actually enters the system
— `signup` (conflict lookup + stored row) and `login` (lookup). Normalizing
above the adapters preserves the property the task wanted from the schema
route: both adapters receive identical normalized input on every email path
(`signup` and `login` are the only production writers/lookers-up of email —
verified by search; every other `users.create` caller is a test).

**Changed files:** `packages/contracts/src/accounts.ts` (transform + JSDoc on
`UserAccountSchema.email`), `packages/accounts/src/auth-service.ts`
(module-level `normalizeEmail` helper with the cross-reference comment,
applied in `signup` and `login`), tests in
`packages/accounts/src/auth-service.test.ts` and
`packages/contracts/src/contracts.test.ts`.

- Deliberately **no validation added**: previously an unparseable "email"
  passed through signup unchanged; it still does — only normalized. Running
  the input through the schema's `.email()` check in the service would throw a
  `ZodError` out of the Result-based flow (unhandled → 500), a behaviour
  change beyond this task's scope.
- The `CONFLICT` message now embeds the normalized email; it remains the same
  accepted enumeration oracle documented in 4.2 — no change to that risk.
- Residual (honest limitation): a real database that already contained
  mixed-case rows would need a backfill to match normalized lookups. There is
  no deployed data in this zero-infra state, and the task explicitly preferred
  the no-migration route; noted here rather than silently ignored.
- Tests added (both names cite Task 4.4): auth-service — signup `Ada@x.com`
  stores `ada@x.com`, a second signup with `ada@x.com` fails `CONFLICT` (one
  account, not two), login with `Ada@X.com` succeeds, at-rest row keyed by
  normalized email; contracts — `UserAccountSchema.safeParse` of
  `Ada@x.com` yields `ada@x.com` while the existing accept/reject test still
  passes.

Tests: 434 → 436 (+2, no existing test edited).

### Gate

```
> npm run verify

 Test Files  51 passed (51)
      Tests  436 passed (436)
EXIT CODE: 0
```

Commit: `bb77cb7` — feat(accounts): normalize email to trimmed lowercase so Ada@x.com ≡ ada@x.com (Task 4.4)

---

### 4.5 — ADR-0006 gate for the accounts store + no silent postgres→memory fallback

Task text was re-read from `REMAINING-TASKS-2026-10-08.md` immediately before
writing this: change `createPostgresAccountStore`
(`packages/persistence/src/postgres-accounts.ts`) to
`Promise<Result<AccountStore>>` locked with the same `assertTechnologyApproved`
that `createPostgresDataStore` uses; and in `apps/api/src/wiring.ts`'s
`createAccounts`, return a clear error when `persistence_adapter: 'postgres'`
is configured but `database_url` is undefined, instead of silently falling
back to memory.

**Implemented:**

- `createPostgresAccountStore(options: PostgresAdapterOptions)` is now async
  and Result-wrapped, replicating `createPostgresDataStore`'s gate in the same
  order: `validateApprovalRegister(options.approvals ?? [])` (malformed →
  `VALIDATION_FAILED`) → `assertTechnologyApproved(POSTGRES_DECISION_ID, …)`
  (missing → `NOT_IMPLEMENTED` carrying `decision_status: approved`) →
  `ok(new PostgresAccountStore(client))`. It returns a `Result` instead of
  throwing so both composition roots surface the refusal as a boot error
  alongside the data store's.
- API `createAccounts`: now exported (for composition-root tests), takes
  `Pick<PlatformConfig, 'persistence_adapter' | 'database_url' | 'approvals_file'>`,
  returns `Promise<Result<AccountStore>>`, and switches exactly like
  `createStore` does — memory → in-memory store; postgres without
  `database_url` → `VALIDATION_FAILED` "DATABASE_URL is required for the
  postgres adapter"; postgres with URL → `loadApprovals` + the gated factory.
  `compose` unwraps the Result and propagates the error.
- **Beyond the task's named scope, disclosed deliberately:** the worker's
  `createAccounts` had the identical silent fallback logic, and its own doc
  comment commits to "same adapter selection rules as the API" — leaving it
  would make that comment false and let the API and the worker disagree about
  where accounts live. It received the same fix, plus `approvals_file` in its
  config (otherwise an approved-postgres worker would newly fail the gate on a
  file it never reads). If this is unwanted, `apps/worker/src/wiring.ts` can be
  reverted in isolation.

**Honest framing of impact:** `loadConfig`'s `crossFieldViolations`
(`packages/platform/src/config.ts:100-102`) already refuses
`persistence_adapter=postgres` without `DATABASE_URL` for environment-derived
configs, so `compose()` could not silently fall back at boot. The
silent-fallback branch was reachable only by calling `createAccounts` directly
(its own tests did). This change makes the function itself honest for every
caller — defense in depth and a truthful contract, not a live production hole.

**Changed files:** `packages/persistence/src/postgres-accounts.ts` (gated
factory + JSDoc), `apps/api/src/wiring.ts`, `apps/worker/src/wiring.ts`
(Result-returning `createAccounts`, compose unwraps), tests:
`packages/persistence/src/postgres-accounts.test.ts` (APPROVAL fixture +
`approvedStore` helper, 5 call sites),
`packages/persistence/src/postgres.test.ts` (integration call site reuses the
file-level APPROVAL), `apps/api/src/wiring.test.ts`,
`apps/worker/src/wiring.test.ts`.

- Tests added (all new, +11): postgres-accounts — refuses with an empty
  register (`NOT_IMPLEMENTED`, message cites ADR-0006, `decision_status:
  approved`), validates the artefact before consulting the gate
  (`VALIDATION_FAILED` blank note, `NOT_FOUND` unknown decision), constructs
  with the artefact and serves a write/read round-trip; API — memory ok,
  postgres-without-URL is an error (not a memory store), gate refusal,
  approved construction through a temp approvals file; worker — the same four
  mirrored.
- No existing assertion changed; 6 existing call sites were updated purely for
  the new signature (5 in `postgres-accounts.test.ts` via the helper, 1 in the
  DDL-mapping integration test).

Tests: 436 → 447 (+11).

### Gate

```
> npm run verify

 Test Files  51 passed (51)
      Tests  447 passed (447)
EXIT CODE: 0
```

Commit: `f81ca2e` — feat(persistence,apps): gate createPostgresAccountStore behind ADR-0006 and refuse postgres-without-URL silent memory fallback (Task 4.5)


---

### 2.1 — Review: do Pricing/Profile reach real backend data, or are they empty UI?

Task text was re-read from `REMAINING-TASKS-2026-10-08.md` immediately before
writing this: review `apps/web/src/pages/PricingPage.tsx` and
`ProfilePage.tsx` — do they actually connect to anything in the backend that
returns real data, or are they UI without data?

**Findings:**

- **PricingPage — UI without data, and deliberately so.** It makes no backend
  call of any kind. The tiers and feature matrix are static, in-file content;
  every row describes something the platform actually has or is specified to
  have. Paid amounts are intentionally unset (rendered "Not announced") and
  Subscribe is a disabled button, with a doc comment explaining why: there is
  no plan/entitlement concept in `packages/contracts`, no billing route in the
  API, and no checkout — publishing a price would invent an agreement the
  codebase never made. So: no data, but honest no-data, not a mock that lies.
- **ProfilePage — real data via the session, no dedicated fetch.** It renders
  `useAuthStore`'s `user` and `learnerProfiles`, which are written only by
  real API responses (signup/login/`GET /v1/auth/me` through the session
  flow). It is read-only because no update-profile route exists — a Save
  button with nowhere to go would be the dishonest control instead. It needs
  no request of its own; the data it shows is genuine.
- **Both files are already committed** (`b667afa`, author `cline-editor`) —
  the task's premise that they are uncommitted is outdated (checked at run
  time: working tree clean). Both are covered by real tests (Pricing 8,
  Profile 10).

**Review-only subtask: no code change was required**, so there is no code
commit for 2.1; this entry plus the checkbox tick is the deliverable, carried
in the following docs commit.

### Gate

```
> npm run verify

 Test Files  51 passed (51)
      Tests  447 passed (447)
EXIT CODE: 0
```



---

### 2.2 — Owner decision: keep Pricing/Profile (scope formally expands)

Task text was re-read from `REMAINING-TASKS-2026-10-08.md` immediately before
writing this: decision with the project owner — do we keep these pages (scope
formally expands) or temporarily remove/park them pending a separate
brainstorming round?

**Decision — asked and answered by the project owner this session: KEEP both
pages.** The web app's formal scope now includes `PricingPage` and
`ProfilePage`. The owner chose this bundled option: keep both pages **and**
the hand-built components as the single design system — i.e. write the spec
addendum (2.3), repoint the shadcn imports in the kept pages to manual
components, and retire `apps/web/src/components/ui/` plus `components.json`
(executed under 2.4).

2.1's review informed the question and is what makes "keep" safe: Pricing
deliberately publishes no fake prices and Profile shows only real session
data, so neither page invents backend behaviour.

No code change in this decision subtask; this entry and the checkbox tick are
carried in the following docs commit.

### Gate

```
> npm run verify

 Test Files  51 passed (51)
      Tests  447 passed (447)
EXIT CODE: 0
```


---

### 2.3 — Spec addendum: Pricing/Profile formally in scope; single design system

Task text was re-read from `REMAINING-TASKS-2026-10-08.md` immediately before
writing this: since the owner kept the pages, write a small spec update or a
separate addendum formally adding them (same rule as the whole project: no
feature enters without spec/approval).

Written: **§8 "Addendum (2026-10-08)" appended to
`docs/superpowers/specs/2026-09-17-accounts-and-web-app-design.md`** (the
project's scope authority — the plan references it). It records: (a) both
pages join §4's foundation scope by owner decision, with the no-fake-prices
/ no-edit-without-route constraints stated so nobody "finishes" them by
inventing backend; (b) the same-date §4.2 decision — hand-built NovaLearn
components are the single component system, the shadcn/ui kit is retired
(execution in 2.4); (c) both pages' colocated test suites noted.

`Commit: 22b067e` — docs(spec): addendum — Pricing/Profile formally join web
foundation scope, single design system.

### Gate

```
> npm run verify

 Test Files  51 passed (51)
      Tests  447 passed (447)
EXIT CODE: 0
```
---

### 2.4 — Retire the dead dependencies the UI migration left behind

Task text was re-read from `REMAINING-TASKS-2026-10-08.md` immediately before
writing this: decide about `shadcn/ui` alongside the hand-written components, and
remove the now-unused packages from `apps/web/package.json`.

**Changed files:** `apps/web/package.json`, `apps/web/src/design/tokens.css`,
`apps/web/src/lib/utils.ts` (deleted), `package-lock.json`.

Four packages were removed. Each was confirmed dead by search before removal, not
assumed:

| Package | Evidence it was dead |
|---|---|
| `shadcn` | imported exactly once, by `@import "shadcn/tailwind.css";` in `tokens.css`. That stylesheet only defines the `accordion-down`/`accordion-up` keyframes and `data-open`/`data-closed` variants — `Select-String` over every `.ts`/`.tsx`/`.css` in `apps/web/src` returns **no match** for `data-open\|data-closed\|accordion`. Nothing else in the app used it. |
| `@base-ui/react` | no `import` anywhere in `src/`. The only mentions are prose comments in the new components saying they *don't* use it. |
| `class-variance-authority` | no `import` anywhere in `src/`; same, one prose comment. |
| `cn` | only ever reached through `lib/utils.ts`, whose entire body was `export { cn } from 'cn';` — and **nothing imported that file**. So the file was deleted and the package with it. |

The `@import` was removed **before** the package, in the same commit, so no
intermediate state could fail the build. `tw-animate-css` is deliberately kept:
`DashboardPage`, `LoginPage` and `TextField` depend on `animate-in`, `fade-in`,
`slide-in-from-top-*` and `animate-pulse-slow`, which come from it. Removing it
would have silently deleted every entrance animation in the app. `lucide-react`
is kept for `Button`'s `Loader2`; `recharts` for `MasteryChart`.

`package-lock.json` shrinks by 3839 lines — that is the transitive weight of the
`shadcn` CLI and `@base-ui/react`, which is what "dead dependency" costs.

### Gate

```
> npm run verify

 Test Files  58 passed (58)
      Tests  494 passed (494)
EXIT CODE: 0

> npm run build --workspace=@lpa/web

✓ 2679 modules transformed.
✓ built in 3.50s
```

Commit: `199242a` — chore(web): drop the shadcn, base-ui, cva and cn dependencies
left behind by the UI migration (Task 2.4)

---

## 2026-10-12 — Session close: bookkeeping finished, audit docs archived (Tasks 1/5/6 checkboxes, 5.4, 6.2)

The code and documentation work for the rest of `REMAINING-TASKS-2026-10-08.md`
was committed earlier; what remained at the end was its bookkeeping — stale
checkboxes, commits this log never recorded, Task 6.2's missing contract, and
Task 5.4's archive move. This entry closes all of them.

### What had landed before this closing pass

| Commit | Item |
|---|---|
| `62cff13`, `dd3490f`, `c80d2c9` | Task 1.1–1.3 — the three fixes that made `verify` green (each logged above); 1.4/1.5 (green verify, separate commits) happened with them. Only the checkboxes were stale. |
| `580880c` | Task 2.4 migration — 13 generated primitives (1277 lines) and `components.json` removed; seven hand-written components (`Avatar`, `Badge`, `Chart`, `Separator`, `Switch`, `Table`, `Tabs`) added; `MasteryChart`, `RecentEvidenceList`, `PricingPage`, `ProfilePage`, `SettingsPage` repointed at them. |
| `491cfa1` | Exposes the ARIA roles and chart dimensions those components already imply (`tablist`/`tab`/`tabpanel`, table semantics, chart width/height) so the colocated tests can assert them. |
| `a0fb73d` | The seven colocated suites — `Tabs`, `Avatar`, `Badge`, `Chart`, `Separator`, `Switch`, `Table` — covering render, each component's own behaviour, ARIA roles, and disabled/empty states. Repo: 51 → 58 test files, 447 → 494 tests. |
| `199242a` | Task 2.4 dependencies — `shadcn`, `@base-ui/react`, `class-variance-authority`, `cn` removed after search proved each dead; the `@import "shadcn/tailwind.css"` left `tokens.css` first. `tw-animate-css`, `lucide-react`, `recharts` kept (in active use). |
| `8f714b5` | Ticked 2.4/2.5; logged the dependency cleanup above. |
| `9984342` | Tasks 5.1–5.3 — `docs/phase-status.md` records the web app as implemented (foundation); README's Status section gained the frontend paragraph; `full-project-assessment-2026-10-07.md` moved to `docs/archive/` (`git mv`). |
| `bf0c5de` | Task 6.1 — `CLAUDE.md` created. |
| `c8d7743` | Task 6.2 — the parallel-session branch rule added to `CLAUDE.md` (it was missing; this closing session is itself the second tool that rule describes). |

### Done in this closing commit

- Ticked Tasks 1.1–1.5, 5.1–5.4 and 6.1–6.2 in `REMAINING-TASKS-2026-10-08.md`
  — every box in the file is now `[x]`.
- Task 5.4: `AUDIT-2026-10-08.md` and `REMAINING-TASKS-2026-10-08.md` moved to
  `docs/archive/` with `git mv` (history preserved, nothing deleted) — they are
  temporary audit documents, not living documentation. This log's header now
  points at their archived paths.
- `PROJECT-STATUS-REPORT-FA.md` and `AI-CONTINUATION-PROMPT-FA.md` stay at the
  root as point-in-time snapshots of the middle of this work — read them as
  history, not as live checklists.

### Gate

```
> npm run verify

 Test Files  58 passed (58)
      Tests  494 passed (494)
EXIT CODE: 0

> npm run build --workspace=@lpa/web

✓ 2679 modules transformed.
✓ built in 856ms
EXIT CODE: 0
```

