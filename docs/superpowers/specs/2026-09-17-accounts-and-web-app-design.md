# Accounts, Auth & Web App Foundation — Design

Status: draft, awaiting review
Author: Claude (session 2026-09-17), for elaymdr@gmail.com
Relates to: MT-E2-03 (PostgreSQL activation), MT-E5-01/02 (UI foundation, dashboard)

## 1. Problem

Two decisions were just approved by the owner (not by this document — recorded
separately in `docs/governance/technology-approvals.md` and
`packages/platform/src/technology-decisions.ts`):

1. **PostgreSQL** — activate the existing, tested adapter for real.
2. **A learner-facing web app** — built to a genuinely professional bar, styled
   after a supplied reference (a cinematic "Library of 34 Worlds" concept), with
   real signup/login — not the current anonymous `x-learner-id` header scheme.

This document designs both together because activating Postgres surfaced a load-
bearing gap that the account system directly resolves (§3).

## 2. What's already true (verified against a live database)

A local PostgreSQL 16 is now running (Docker container `lpa-postgres`, port
`5532`, data volume `lpa-postgres-data` — persists across restarts). All four
migrations applied cleanly; 43 tables exist.

**Finding:** `learner_profile` (FK'd to `app_user`) is the foreign-key parent of
all 13 learner-scoped tables (`learning_evidence`, `learner_state_snapshot`,
`learning_decision`, etc.). Both tables are declared in migration `0001` but
**nothing in the codebase ever writes to them** — no contract, no repository, no
call site. Against the in-memory adapter this was invisible (it has no FK
enforcement). Against a real database, the very first write for a new learner
fails closed with a foreign-key violation. This is the same category of finding
as the audit's `postgres.test.ts` DDL-cross-check ("a failure that would only
have surfaced against a live database") — confirmed here by direct `psql`
inspection, not by running application code that doesn't exist yet.

**Resolution:** build the account system now. Signup creates `app_user`;
provisioning a learner (during onboarding) creates `learner_profile`. Every
existing learner-scoped write becomes valid because the row it depends on now
exists, created through an explicit, auditable act — never silently
autovivified.

## 3. Backend: accounts & auth

### 3.1 New contracts (`packages/contracts/src/accounts.ts`)

```
UserAccount        { user_id (usr_), email, display_name, status: active|suspended|deleted,
                      schema_version, created_at, updated_at }
UserCredential      { user_id, password_hash (argon2id), password_updated_at }
                      — separate from UserAccount: credentials are never
                      returned by any read path; the repository that can read
                      UserAccount cannot accidentally leak a hash.
AuthSession         { session_id (ses_), user_id, issued_at, expires_at,
                      revoked_at: string | null }
LearnerProfile      { learner_id (lrn_, existing prefix), user_id, timezone,
                      preferences, status: active|archived, created_at, updated_at }
                      — matches the live DDL exactly.
```

`UserIdSchema` (`usr_`) already exists in `packages/contracts/src/ids.ts`,
unused until now. New id prefixes: `ses_` (session).

### 3.2 New repositories (`@lpa/persistence`)

`UserRepository` (create, getByEmail, getById, updateStatus),
`CredentialRepository` (set, getByUserId — used only by the auth service),
`SessionRepository` (create, get, revoke, purgeExpired),
`LearnerProfileRepository` (create, getById, listByUser).

Implemented for **both** adapters (in-memory and the real Postgres adapter via
the new `pg`-backed `SqlClient`, §3.4) — the in-memory adapter needs matching
FK-shaped validation (reject a learner-scoped write when no `LearnerProfile`
exists) so dev/test behavior matches production instead of silently accepting
what Postgres would reject.

### 3.3 Auth service (`@lpa/accounts`, new package)

- `signup(email, password, display_name)` → creates `UserAccount` +
  `UserCredential` (Argon2id, no plaintext ever stored or logged) inside one
  transaction (`UnitOfWork`, matching the existing append-only/transactional
  pattern used everywhere else in this codebase).
- `login(email, password)` → verifies hash, issues an `AuthSession` (random
  256-bit token, 30-day expiry, revocable).
- `logout(sessionId)` → revokes.
- `me(sessionId)` → resolves the current `UserAccount` + its `LearnerProfile`s.
- `provisionLearner(userId, ...)` → creates a `LearnerProfile` row (no domain
  chosen yet — that's the existing `/enroll` route's job, unchanged). Called
  once automatically right after signup, so every account has exactly one
  `learner_id` to enroll with immediately; "add another learner" (a parent
  managing multiple profiles) can call it again later.
- Rate limiting on `login`: exponential backoff per email after 5 failures in
  10 minutes, in-memory (fine at current scale; revisit if that becomes a real
  attack surface).

### 3.4 Real `pg` driver binding (closes the other half of MT-E2-03)

`packages/persistence/src/pg-client.ts` — a `SqlClient` implementation wrapping
`pg.Pool`, with `transaction()` using a checked-out client and
`BEGIN`/`COMMIT`/`ROLLBACK`. `pg` is now an installed dependency of
`@lpa/persistence` (confirmed installed and migrations applied through it via
`psql` for now; the Node-level `pg.Pool` wiring is implemented in this phase).

### 3.5 API routes (`apps/api`)

`POST /v1/auth/signup`, `POST /v1/auth/login`, `POST /v1/auth/logout`,
`GET /v1/auth/me`. The existing `x-learner-id` authorization check is replaced
by session-based authorization: a `Authorization: Bearer <session-token>`
header resolves to a `UserAccount`, which must own the `learner_id` in the URL
(via `LearnerProfile.user_id`). This is a **stricter** version of the same
check that exists today, not a redesign — `authorize()` in `app.ts` keeps its
shape, its source just changes from a raw header to a validated session.

### 3.6 Approval artefact wiring (closes MT-E2-02 → MT-E2-03 properly)

A new `config/approvals.json` (git-ignored — it's an operational record, not
source) holds the `TechnologyApproval` entries for `prv_persistence-postgres`
(and later `prv_model-provider`). `apps/api` and `apps/worker` wiring reads it
at boot and passes it to `createPostgresDataStore`. `technology-decisions.ts`
gets `prv_persistence-postgres.decision_status` flipped to `approved` (the
second governance act ADR-0006 requires).

## 4. Frontend: web app foundation

New workspace member `apps/web` (Vite + React 19 + TypeScript, strict — matches
the rest of the repo).

### 4.1 Stack

| Concern | Choice |
|---|---|
| Build | Vite |
| Data fetching | TanStack Query (wraps the existing HTTP/SSE API; SSE for the teacher-session stream in a later phase) |
| UI state | Zustand (auth state, small UI-only state) |
| Styling | Tailwind CSS + a token layer (`src/design/tokens.css`) |
| 3D (phase 2 only) | React Three Fiber + drei + GSAP `ScrollTrigger` (`scrub`) — not touched in this phase |

### 4.2 Design system (from `ui-ux-pro-max`, verified against its palette/typography database, not invented)

- **Type:** Playfair Display (headings) + Inter (UI/body) — the "Classic
  Elegant" pairing the tool returns for luxury/editorial products.
- **Color (dark):** background `#0A0908`, foreground `#F5F1E8`, accent (gold)
  `#C9A227`, card surface `rgba(255,255,255,0.04)` with `backdrop-blur` —
  a dark inversion of the tool's "Luxury/Premium Brand" match
  (`#1C1917`/`#A16207`), re-tuned for AA contrast on a near-black background.
- **Motion:** GSAP for anything multi-step or scroll-linked (validated
  guidance: `scrub`, never `onEnter`/`onLeave`, for continuous motion);
  Framer Motion for simple UI transitions (route/panel enter-exit).
- Full accessibility checklist from the tool applies: 4.5:1 contrast, visible
  focus rings, `prefers-reduced-motion` respected, no icon-only buttons
  without `aria-label`, password managers/paste never blocked on auth forms.

### 4.3 Screens in this phase (maps to MT-E5-01/02, the rest of E5 is phase 2)

1. **Auth** — signup, login, (forgot-password is out of scope until an email
   sender is chosen — a real financial/infra decision, flagged separately when
   it comes up).
2. **App shell** — top nav matching the reference image's structure (Explore /
   My Learning / AI Tutor / Progress / Community — the last two are
   placeholders in this phase, wired to real routes but showing "coming soon"
   where E5's later screens aren't built yet), session-aware, loading/error
   boundaries.
3. **Dashboard** — current learner state (mastery per domain), next
   recommended action (`GET /next-action`), recent evidence — all from
   existing, already-tested API contracts. No new backend reads needed beyond
   what phase 05/07 already expose.

Practice, the teacher session (SSE), evidence/progress detail views, and the
cinematic library landing are **phase 2** — scoped here, built next.

## 5. Testing

- Backend: unit tests for the auth service (signup/login/session lifecycle,
  wrong-password, expired session, rate limit) and repository tests for both
  adapters, following the existing colocated-test convention. A `postgres.test.ts`-
  style test against the fake driver, plus a manual smoke test against the real
  local Postgres (documented, not automated in CI — CI has no live database
  today, matching the existing `deferred` driver-binding posture in
  `docs/operations/runbook.md`).
- Frontend: component tests (Vitest + Testing Library) for the auth forms and
  dashboard; no E2E yet (that's MT-E5-08, phase 2).

## 6. Explicitly out of scope for this phase

- The cinematic 3D library landing (phase 2 — its own focused design pass once
  the app has a real foundation to launch into, per the owner's stated order).
- Practice / teacher-session streaming UI, progress/evidence detail views
  (phase 2, rest of E5).
- OAuth/passkey login, password reset email (needs an email-sending decision —
  flagged when relevant, not decided here).
- Multi-tenant/team accounts — one `UserAccount` can own multiple
  `LearnerProfile`s (e.g. a parent), but there is no org/role model.

## 7. Risks & open questions

- **OpenRouter API key**: approved as the model provider, but no key has been
  supplied yet. Nothing in this phase requires it (no Teacher Agent content
  generation is in scope here) — flagged so it isn't forgotten, not blocking.
- **Password reset**: deferred per §6; users who forget a password have no
  recovery path until that's designed. Acceptable for a personal-scale
  platform today; flagged as real debt.
- **Local-only Postgres**: this phase runs against `localhost:5532` via
  Docker. Staying viable long-term requires either keeping Docker running or
  moving to a managed host later (E6, its own decision).

## 8. Addendum (2026-10-08): Pricing & Profile join the foundation scope

Owner decision, 2026-10-08 (decision trail: `PROGRESS-LOG-2026-10-08.md`
Task 2.2, tracked in `REMAINING-TASKS-2026-10-08.md` task 2). Two pages that
were built after this spec was written are now **formally part of §4's
foundation scope** — bringing them under the project's own rule that no
feature enters without spec approval:

1. **`/pricing` — PricingPage.** A static tier comparison describing real
   platform capabilities (no invented prices, no checkout). Constraint: until
   `packages/contracts` carries a plan/entitlement concept and `apps/api`
   carries billing routes, this page must not display price amounts or a
   working subscribe control — today's Subscribe button is disabled on
   purpose and amounts read "Not announced".
2. **`/profile` — ProfilePage.** A read-only view of the signed-in user and
   their learner profiles, rendered from the real session (the auth store,
   fed only by real signup/login/`GET /v1/auth/me` responses). Constraint: no
   edit affordance until an authenticated update-profile route exists — a
   Save button with nowhere to send its data is forbidden.

Both ship with colocated Vitest suites (8 and 10 tests at the time of
writing), like every other screen.

**§4.2 addendum, same date (task 2.4):** the hand-built components on
NovaLearn tokens (`apps/web/src/components/` — Button, Card, TextField,
ErrorBanner, EmptyState, …) are the **single component system** for
`apps/web`. The parallel shadcn/ui kit (`apps/web/src/components/ui/` plus
`apps/web/components.json`) is retired: its few consumers are repointed to
the manual components and the kit is deleted. Adding shadcn components back
requires a new owner decision.

