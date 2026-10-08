# Addendum: Profile, Settings & Pricing, and the shadcn/ui layer

**Date:** 2026-10-08
**Amends:** [`2026-09-17-accounts-and-web-app-design.md`](./2026-09-17-accounts-and-web-app-design.md)
**Status:** Approved by the project owner on 2026-10-08.

---

## 1. Why this document exists

The web-app spec's §4.3 lists exactly three screens for the phase: **Auth**,
**App shell**, and **Dashboard**. §6 lists what is out of scope and does not
mention the pages below.

Three routes were nevertheless built and committed, plus a second UI primitive
system that the spec never authorised:

| Shipped | Spec status at time of writing |
| --- | --- |
| `ProfilePage` | not in §4.3, not in §6 |
| `SettingsPage` | not in §4.3, not in §6 |
| `PricingPage` | not in §4.3, not in §6 |
| `MasteryChart`, `StatsRow` | not in §4.3 (Dashboard-adjacent, §4.3 item 3) |
| `src/components/ui/` (13 files) | not in §4.1 or §4.2 |

An audit on 2026-10-08 flagged these as scope drift: committed code with no spec
backing. This addendum **retrospectively approves** them, because they are
built, tested, and internally honest, and because removing working routes would
be a larger change than documenting them.

The project rule this exists to satisfy: *no feature enters without spec or
explicit approval.* This document is that approval, recorded.

## 2. Decision

**Keep all of it.** No behaviour changes accompany this approval — this
addendum changes documentation only.

## 3. The three pages

All three are `prop`-less, routed bare inside `AppShell` like every other page
(`App.tsx:99-101`), and every one of them is explicit in-source about the limit
of its own data.

### 3.1 Profile (`/app/profile`)

Reads the persisted Zustand session via `useAuthStore` — the `user` record and
its `learnerProfiles`. **It issues no request of its own.**

This is correct rather than incomplete. `POST /v1/auth/signup`,
`POST /v1/auth/login` and `GET /v1/auth/me` already return exactly the user
record shown here, and **there is no update-profile route**. A rendered form
whose Save button had nowhere to send its value would be the one dishonest
control in the app, so the record is presented read-only and labelled as such
(`ProfilePage.tsx:16-29`).

### 3.2 Settings (`/app/settings`)

Three tabs — Appearance, Account, Data & privacy. Of these, **only Appearance
is writable, and it writes to `localStorage` alone** (`lib/theme.ts`,
`THEME_STORAGE_KEY`). Account is read-only; Data & privacy is a statement of
current storage behaviour.

No backend endpoint is called. Nothing here fakes a save.

### 3.3 Pricing (`/app/pricing`)

The destination of the shell's gold **Upgrade** link. Shows a three-tier
comparison matrix.

**It deliberately quotes no currency amount and renders no working Subscribe
button** (`PricingPage.tsx:11-27`). The stated reason is a real one: there is no
plan or entitlement concept anywhere in `packages/contracts`, no billing route
in `apps/api`, and no checkout in this repo. The tiers' feature rows describe
things the platform has or is specified to have; the paid tiers show a cadence
with the amount marked `Not announced`.

`TIERS` is the single place an amount would be added.

## 4. MasteryChart and StatsRow

Dashboard components (§4.3 item 3 is "current learner state (mastery per
domain)", which these serve).

- **`StatsRow`** — four KPI tiles derived by `mean`/`percent` from
  `DomainState` already fetched by the page. **No new requests.**
- **`MasteryChart`** — grouped bar chart of `mastery_projection` and
  `confidence_projection`, clamped through the same `percent` helper as
  `MasteryCard`. It is a second *view* of the canonical record, not a second
  derivation. Decorative for assistive tech: `role="img"` with a summary,
  because every value also exists as text in the MasteryCards.

## 5. shadcn/ui — approved, and consolidated

This is the part that most needed a decision, because `apps/web/README.md`
asserted the opposite of what was true.

### 5.1 What is actually installed

`components.json` (`style: "base-nova"`), the `shadcn` CLI as a devDependency,
13 generated components in `src/components/ui/`, and the `@/lib/utils`
re-export that `vitest.config.ts:8` exists to resolve.

**Two systems do run side by side, and this addendum keeps both** — with the
hand-written primitives as canonical for app-level UI:

| Layer | Components | Built on |
| --- | --- | --- |
| **Hand-written** (canonical) | `Button`, `Card`, `TextField`, `EmptyState`, `ErrorBanner`, `Spinner`, `AppShell`, `ProtectedRoute`, `MasteryCard`, `NextActionCard`, `RecentEvidenceList` | `design-system/novalearn/MASTER.md` tokens |
| **shadcn/ui** (permitted) | 13 generated primitives | `@base-ui/react`, `cn`, `cva`, `recharts` |

The hand-written set stays canonical because those components encode MASTER.md
decisions directly — the gold-is-one-accent rule, the glass card, the
`prefers-reduced-motion` decisions — and they are covered by tests that assert
those decisions.

The shadcn layer is permitted for **structural** primitives that MASTER.md does
not itself specify: `Avatar`, `Badge`, `Separator`, `Switch`, `Tabs`, `Table`,
`Chart`. Its styling already binds to the MASTER.md token layer —
`components.json` points Tailwind at `src/design/tokens.css`, and
`MasteryChart.tsx:17-25` binds chart colours to `--chart-*` tokens rather than
hex literals, specifically so a second colour definition is never created.

### 5.2 The unused six

Six of the 13 generated primitives have no importer anywhere in `src/`:
`button`, `card`, `dropdown-menu`, `input`, `label`, `skeleton`.

**`ui/button.tsx` and `ui/card.tsx` in particular must not be used.** The app
has hand-written `Button` and `Card`; importing the shadcn ones would silently
route around MASTER.md and around their tests. Reach for `../Button.js` and
`../Card.js`.

The unused six are left in place deliberately: deleting them is a mechanical
change with no behavioural effect, and it is better made as a single deliberate
commit than smuggled into a documentation one. Removal needs no spec.

### 5.3 Two import paths for `cn`

`cn` is a published package (v0.4.0, the shadcn team's compiled
clsx + tailwind-merge replacement), and `lib/utils.ts` is a one-line re-export of
it. The 13 generated components import `from "cn"` directly; `ui/button.tsx`
uses `@/lib/utils`. Both resolve. **Prefer `@/lib/utils`** — it is the path
`components.json` aliases and the one the hand-written layer uses.

### 5.4 Icons: phosphor is canonical

`components.json` declares `iconLibrary: "lucide"` and `lucide-react` is a real
dependency, but **app code uses `@phosphor-icons/react`** with deep imports, per
MASTER.md. Two `lucide-react` imports exist inside generated code
(`ui/dropdown-menu.tsx`, unused) and one in `components/Button.tsx`
(`Loader2`). Do not add new lucide imports to app code; the flag is a
generation default, not a decision.

## 6. Consequences for other documents

- **`apps/web/README.md` claimed "There is no shadcn/ui and no lucide."** That
  was false on both counts and has been corrected to match §5.
- **`docs/phase-status.md:65` and `:239`** both record the learner-facing UI as
  deferred and the experience plane as "HTTP + SSE only". Those statements
  predate this app and are stale; §3 of this addendum is the accurate
  description.

## 7. What this addendum does not do

It grants no backend capability. There is still **no** plan model, **no**
entitlement, **no** billing route, and **no** update-profile endpoint. If any of
those arrive, the pricing page and the profile form are the two files that
change, and each needs its own spec first — this document does not pre-approve
them.