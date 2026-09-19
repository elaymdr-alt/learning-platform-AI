# Web App Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the real, learner-facing web app foundation — signup/login, an
app shell matching the reference dashboard's structure, and a dashboard
showing real mastery/next-action/evidence data — as a new `apps/web` workspace
member, so the cinematic 3D landing page (phase 2, separate plan) has a real
product to launch into.

**Architecture:** A Vite + React 19 + TypeScript SPA. TanStack Query owns all
server state (nothing from the API is ever duplicated into Zustand or
component state); Zustand owns only the auth session (token + current user)
and is the single source `TanStack Query`'s auth header reads from. Tailwind
CSS 4 is configured directly from the design tokens already researched and
recorded in `design-system/novalearn/MASTER.md` — that file is the visual
source of truth for this plan; colors, type, spacing, motion and accessibility
rules are not re-derived here, they are referenced.

**Tech Stack:** Vite 8.3.0, React 19.3.0, TypeScript 7 (shared
`tsconfig.base.json`), Tailwind CSS 4.3.3 (`@tailwindcss/vite`, CSS-first
`@theme`), TanStack Query 5.103.1, Zustand 5.0.15, React Router 7.18.4
(declarative mode — `<BrowserRouter>`/`<Routes>`, no data-router
loaders/actions, since TanStack Query already owns fetching), Vitest 5 +
`@testing-library/react` 16.3.3 + `@testing-library/jest-dom` 7.0.1 +
`@testing-library/user-event` 14.6.7 + `jsdom` 30.1.0, `@phosphor-icons/react`
2.1.10 (icon set per the design system).

**Spec:** `docs/superpowers/specs/2026-09-17-accounts-and-web-app-design.md`
§4 (Frontend: web app foundation) — this plan implements §4.1–§4.3 exactly.
§4's "no new backend reads needed" claim turned out to be one endpoint short
(see Task 1); everything else in §4 is implemented as written.

**Design system:** `design-system/novalearn/MASTER.md` — read this in full
before starting Task 3. It is the single source of truth for every color,
font, spacing value, motion rule and accessibility requirement used below.

## Global Constraints

- **Design fidelity:** every visual decision (color, type, spacing, radius,
  motion, icon library) must come from `design-system/novalearn/MASTER.md`.
  No ad hoc hex values, no font other than Playfair Display (headings) /
  Inter (everything else), no icon set other than Phosphor. If a task needs a
  value MASTER.md doesn't cover, flag it in the report rather than inventing
  one.
- **Server state vs. client state, strictly separated:** TanStack Query is
  the only thing that ever calls `fetch` against the API or holds API
  response data. Zustand's `useAuthStore` holds exactly two things: the
  bearer token and the current `UserAccount` (+ its `learner_profile`s) —
  never a domain/state/decision object. A component that needs learner data
  calls a `useXxxQuery` hook, never reads it off the auth store.
- **`Authorization: Bearer <token>`** is the only auth mechanism this app
  ever sends. It never touches `x-learner-id` (that header is a backend
  compatibility shim for existing tests, irrelevant to a real client).
- **API base URL is configurable, never hardcoded:** `VITE_API_BASE_URL` env
  var, default `http://localhost:8080` for local dev (matches
  `apps/api`'s default port). Read once in `src/lib/api-client.ts`.
- **Zero new paid dependencies.** Every package this plan adds is
  open-source and runs client-side or as a local dev server — nothing here
  is a financial/cost decision, no `ApprovalRegister`/ADR-0006 involvement.
- **Accessibility (non-negotiable, from MASTER.md):** every form input has a
  real `<label>` (never placeholder-only); every interactive element has a
  visible focus ring; `prefers-reduced-motion` is respected wherever
  Framer Motion is used; password managers/paste are never blocked on auth
  forms (no `autoComplete="off"`, no paste-prevention); touch targets
  ≥44×44px; icon-only buttons have `aria-label`.
- **`npm run verify` (typecheck + `vitest run`) must pass after every task**
  and must never regress the pre-existing 301/301 baseline. The baseline
  grows by this plan's own new tests only.
- **Root config changes are additive, not replacements:** `tsconfig.json`
  and `vitest.config.ts` at the repo root already type-check and test every
  backend package. Task 2 extends both to also cover `apps/web`'s `.tsx`
  files (scoping `jsdom` to `apps/web` only via `environmentMatchGlobs`,
  everything else keeps the `node` environment it already has) — it must not
  change behavior for any existing package.
- **The dashboard's empty state is not an error state.** A freshly signed-up
  learner has an empty `domains` record (`GET /state` returns
  `{ domains: {} }`) until they call `POST /enroll` in some domain — no
  route to build that flow exists in this plan (enrollment UI is phase 2/E5,
  out of scope here); the dashboard must render a clear "no domain yet" empty
  state with a call to action, not a blank screen or a false error.
- **No new backend routes beyond exactly one**, scoped in Task 1
  (`GET /v1/learners/{id}/evidence`) — every other data need is served by
  routes that already exist and are already tested: `GET /v1/domains`,
  `POST/GET /v1/auth/*`, `GET /v1/learners/{id}/state`,
  `POST /v1/learners/{id}/next-action`.
- **Router mode:** React Router 7's declarative API
  (`<BrowserRouter><Routes><Route>`), not its data-router/loader/action API.
  TanStack Query already owns data fetching; adding a second fetching
  mechanism (route loaders) would violate the server-state-ownership rule
  above.

---

### Task 1: Backend — expose evidence history for the dashboard

**Files:**
- Modify: `apps/api/src/app.ts` (one new route)
- Modify: `apps/api/src/api.test.ts` (add cases)

**Interfaces:**
- Consumes: `deps.store.evidence.listByLearner(learnerId, query?)` — already
  exists on both adapters (`packages/persistence/src/repositories.ts:58-61`),
  already tested by `persistence.test.ts`/`postgres.test.ts`/
  `learner-state.test.ts`. This task only exposes it over HTTP.
- Produces: `GET /v1/learners/{id}/evidence?limit=<n>` → `{ evidence: LearningEvidence[] }`,
  learner-scoped (goes through the existing `authorize()` gate, same as
  `/state`).

**Why this task exists:** the design spec assumed the dashboard's "recent
evidence" requirement needed no new backend reads. Checking the actual route
table (`apps/api/src/app.ts`) during this plan's authoring found no read
route for evidence at all — the repository method exists and is tested, it
was just never wired to HTTP. This is the one, minimal gap.

- [ ] **Step 1: Write the failing test**

Add to `apps/api/src/api.test.ts`, inside the existing learner-scoped route
tests (near the `/state` test, using the same `auth()`/`postEvidence`
helpers already in the file):

```ts
it('GET /evidence returns recent evidence for the learner, newest reasonable subset', async () => {
  await postEvidence({ evidence_id: generate('evd'), learner_id: LEARNER, /* ...same fixture shape postEvidence's other callers use... */ });

  const res = await fetch(`${baseUrl}/v1/learners/${LEARNER}/evidence`, { headers: auth() });
  expect(res.status).toBe(200);
  const body = await readJson<{ evidence: unknown[] }>(res);
  expect(Array.isArray(body.evidence)).toBe(true);
  expect(body.evidence.length).toBeGreaterThan(0);
});

it('GET /evidence rejects a learner the caller does not own', async () => {
  const res = await fetch(`${baseUrl}/v1/learners/lrn_someoneElse/evidence`, { headers: auth() });
  expect(res.status).toBe(401);
});
```

Read the actual `postEvidence` helper and existing evidence fixture shape
already in `api.test.ts` before writing the fixture literal above — match
its exact field set rather than guessing at `LearningEvidence`'s shape.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run apps/api/src/api.test.ts`
Expected: FAIL — 404 (route doesn't exist yet).

- [ ] **Step 3: Add the route**

In `apps/api/src/app.ts`, inside `routeRequest`, right after the existing
`if (method === 'GET' && suffix === '/state') { ... }` block (around line
226-231):

```ts
  if (method === 'GET' && suffix === '/evidence') {
    const limitParam = url.searchParams.get('limit');
    const limit = limitParam === null ? 20 : Math.min(Math.max(Number(limitParam) || 20, 1), 100);
    const evidence = await deps.store.evidence.listByLearner(learnerId, { limit });
    return { status: 200, body: { evidence } };
  }
```

`url` and `learnerId` are already in scope inside `routeRequest` at this
point (same as the `/state` block right above it). `deps.store` is already
part of `AppDependencies`. `EvidenceQuery`'s `limit` field already exists on
the repository interface (`repositories.ts`) — read it to confirm the exact
option name before writing this, in case it differs from `limit`.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run apps/api/src/api.test.ts`
Expected: PASS, all cases including the 2 new ones.

- [ ] **Step 5: Full verify and commit**

Run: `npm run verify`
Expected: typecheck clean, 303/303 (301 + 2 new).

```bash
git add apps/api/src/app.ts apps/api/src/api.test.ts
git commit -m "api: add GET /v1/learners/{id}/evidence for the dashboard's recent-evidence view"
```

---

### Task 2: Scaffold the `apps/web` workspace

**Files:**
- Create: `apps/web/package.json`
- Create: `apps/web/vite.config.ts`
- Create: `apps/web/tsconfig.json`
- Create: `apps/web/index.html`
- Create: `apps/web/src/main.tsx`
- Create: `apps/web/src/App.tsx`
- Create: `apps/web/src/App.test.tsx`
- Create: `apps/web/src/test-setup.ts`
- Create: `apps/web/.env.example`
- Modify: `tsconfig.json` (repo root — add `.tsx` include, `jsx`/DOM lib)
- Modify: `vitest.config.ts` (repo root — add `.tsx` include, scoped jsdom)
- Modify: `package.json` (repo root — add `dev:web` script; `apps/*` glob
  already covers the new workspace, no change needed there)
- Modify: `.gitignore` (add `apps/web/dist/` if a `dist/`-pattern isn't
  already broad enough — check first, the root `.gitignore` already has a
  bare `dist/` line, so this is likely a no-op; confirm, don't duplicate)

**Interfaces:**
- Produces: a working `apps/web` dev server (`npm run dev:web`) rendering a
  placeholder `<App />`, and a working test harness (`npx vitest run
  apps/web/src/App.test.tsx` renders and asserts on real DOM via
  `@testing-library/react`). Every later task in this plan builds inside
  `apps/web/src/`.

- [ ] **Step 1: `apps/web/package.json`**

```json
{
  "name": "@lpa/web",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "description": "Learner-facing web app — signup/login, app shell, dashboard (phase 1 frontend foundation)",
  "scripts": {
    "dev": "vite",
    "build": "vite build"
  },
  "dependencies": {
    "@phosphor-icons/react": "2.1.10",
    "@tanstack/react-query": "5.103.1",
    "react": "19.3.0",
    "react-dom": "19.3.0",
    "react-router-dom": "7.18.4",
    "zod": "^4.6.5",
    "zustand": "5.0.15"
  },
  "devDependencies": {
    "@tailwindcss/vite": "4.3.3",
    "@testing-library/jest-dom": "7.0.1",
    "@testing-library/react": "16.3.3",
    "@testing-library/user-event": "14.6.7",
    "@types/react": "19.3.0",
    "@types/react-dom": "19.3.0",
    "@vitejs/plugin-react": "6.1.1",
    "jsdom": "30.1.0",
    "tailwindcss": "4.3.3",
    "vite": "8.3.0"
  }
}
```

`zod` matches the root's already-pinned `^4.6.5` (repo convention: reuse the
version already in the dependency tree rather than letting two zod majors
coexist). Run `npm install` from the repo root after creating this file.

- [ ] **Step 2: `apps/web/vite.config.ts`**

```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5173 },
});
```

- [ ] **Step 3: `apps/web/tsconfig.json`**

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "jsx": "react-jsx",
    "lib": ["ES2023", "DOM", "DOM.Iterable"],
    "types": ["vite/client"]
  },
  "include": ["src/**/*.ts", "src/**/*.tsx"]
}
```

- [ ] **Step 4: `apps/web/index.html`**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>NovaLearn</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 5: `apps/web/src/main.tsx`**

```tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { App } from './App.js';

const root = document.getElementById('root');
if (root === null) throw new Error('missing #root element');

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

- [ ] **Step 6: `apps/web/src/App.tsx`** (placeholder — Task 8 replaces the body with real routing)

```tsx
export function App(): React.JSX.Element {
  return <div>NovaLearn</div>;
}
```

- [ ] **Step 7: Write the failing test, `apps/web/src/App.test.tsx`**

```tsx
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { App } from './App.js';

describe('App', () => {
  it('renders', () => {
    render(<App />);
    expect(screen.getByText('NovaLearn')).toBeInTheDocument();
  });
});
```

- [ ] **Step 8: `apps/web/src/test-setup.ts`**

```ts
import '@testing-library/jest-dom/vitest';
```

- [ ] **Step 9: `apps/web/.env.example`**

```
VITE_API_BASE_URL=http://localhost:8080
```

- [ ] **Step 10: Extend the root `tsconfig.json`**

Current content includes `"packages/*/src/**/*.ts"` and
`"apps/*/src/**/*.ts"`. Add a `.tsx` entry and the JSX/DOM compiler options
(scoped here, not in `tsconfig.base.json`, so backend packages are
unaffected — `tsc --noEmit` reads only this root config for the whole repo,
so these additions are what makes JSX type-check at all):

```json
{
  "extends": "./tsconfig.base.json",
  "compilerOptions": {
    "jsx": "react-jsx",
    "lib": ["ES2023", "DOM", "DOM.Iterable"]
  },
  "include": [
    "packages/*/src/**/*.ts",
    "apps/*/src/**/*.ts",
    "apps/*/src/**/*.tsx",
    "vitest.config.ts"
  ]
}
```

- [ ] **Step 11: Extend the root `vitest.config.ts`**

Current content forces `environment: 'node'` for everything and only
includes `.ts`. Change to:

```ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    environmentMatchGlobs: [['apps/web/src/**', 'jsdom']],
    setupFiles: ['apps/web/src/test-setup.ts'],
    include: ['packages/*/src/**/*.test.ts', 'apps/*/src/**/*.test.ts', 'apps/*/src/**/*.test.tsx'],
    reporters: ['default'],
    coverage: {
      provider: 'v8',
      reportsDirectory: 'coverage',
      include: ['packages/*/src/**/*.ts', 'apps/*/src/**/*.ts', 'apps/*/src/**/*.tsx'],
      exclude: ['**/*.test.ts', '**/*.test.tsx', '**/index.ts'],
    },
  },
});
```

`setupFiles` runs for every test file, not just `apps/web`'s — this is fine:
`@testing-library/jest-dom/vitest` only extends `expect` with additional
matchers (`toBeInTheDocument`, etc.), a no-op import for backend tests that
never call them, not a behavior change. Confirm this by running the full
suite in Step 13 and checking no backend test's output changes.

- [ ] **Step 12: Add `dev:web` to the root `package.json` scripts**

```json
    "dev:web": "npm run dev --workspace=@lpa/web",
```

(alongside the existing `dev:api`/`dev:worker` entries — Task 10 wires this
into `scripts/dev.mjs` so `npm run dev` launches both together; this task
only adds the standalone script.)

- [ ] **Step 13: Run the whole suite and confirm nothing backend regressed**

Run: `npm install && npm run verify`
Expected: typecheck clean, 304/304 (303 from Task 1 + 1 new `App.test.tsx`
case), every pre-existing backend test file's pass/fail status unchanged.

- [ ] **Step 14: Manually verify the dev server actually runs**

Run: `npm run dev:web`, then `curl -s http://localhost:5173 | head -c 200`
(or open it in a browser). Expected: the Vite dev server responds and the
page's HTML includes `<div id="root">`. Stop the server afterward
(`kill %1` or equivalent) — do not leave it running when you commit.

- [ ] **Step 15: Commit**

```bash
git add apps/web tsconfig.json vitest.config.ts package.json package-lock.json .gitignore
git commit -m "web: scaffold apps/web (Vite + React 19 + TypeScript), wire into root typecheck/test"
```

---

### Task 3: Design tokens and Tailwind wiring

**Files:**
- Create: `apps/web/src/design/tokens.css`
- Modify: `apps/web/src/main.tsx` (import the stylesheet)
- Create: `apps/web/src/design/tokens.test.ts` (a lightweight smoke test —
  see Step 4)

**Interfaces:**
- Consumes: `design-system/novalearn/MASTER.md` — every value in
  `tokens.css` must trace back to it. Read that file in full before writing
  this task.
- Produces: `--color-*`, `--font-*`, `--text-*`, `--space-*`, `--radius-*`
  CSS custom properties, and a Tailwind v4 `@theme` block that maps them to
  utility classes (`bg-background`, `text-foreground`, `text-accent`,
  `font-heading`, etc.) — every later task's components use these utilities,
  never raw hex/px values.

- [ ] **Step 1: `apps/web/src/design/tokens.css`**

Transcribe `design-system/novalearn/MASTER.md`'s "Colors", "Typography" and
"Spacing & radius" sections into a real stylesheet, using Tailwind v4's
CSS-first `@theme` syntax so the custom properties also become Tailwind
utilities automatically:

```css
@import 'tailwindcss';
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:wght@500;600;700&display=swap');

@theme {
  --color-background: #0A0908;
  --color-foreground: #F5F1E8;
  --color-card: rgba(255, 255, 255, 0.04);
  --color-card-foreground: #F5F1E8;
  --color-border: rgba(245, 241, 232, 0.12);
  --color-muted: rgba(255, 255, 255, 0.06);
  --color-muted-foreground: #A8A197;
  --color-primary: #F5F1E8;
  --color-on-primary: #0A0908;
  --color-accent: #C9A227;
  --color-on-accent: #0A0908;
  --color-secondary: #6B6459;
  --color-on-secondary: #F5F1E8;
  --color-destructive: #DC2626;
  --color-on-destructive: #FFFFFF;
  --color-ring: #C9A227;
  --color-success: #4D7C0F;

  --font-heading: 'Playfair Display', ui-serif, Georgia, serif;
  --font-body: 'Inter', ui-sans-serif, system-ui, sans-serif;

  --spacing-1: 4px;  --spacing-2: 8px;  --spacing-3: 12px; --spacing-4: 16px;
  --spacing-5: 24px; --spacing-6: 32px; --spacing-7: 48px; --spacing-8: 64px;
  --radius-sm: 6px; --radius-md: 10px; --radius-lg: 16px; --radius-full: 9999px;
}

/* Tailwind v4 generates bg-background, text-foreground, font-heading, etc.
   from the --color-*/--font-* tokens above automatically. Base layer sets
   the document defaults so unstyled elements never fall back to browser
   default black-on-white. */
@layer base {
  html {
    color-scheme: dark;
  }
  body {
    background-color: var(--color-background);
    color: var(--color-foreground);
    font-family: var(--font-body);
    font-size: 16px;
    line-height: 1.5;
  }
  h1, h2, h3 {
    font-family: var(--font-heading);
    line-height: 1.2;
  }
  :focus-visible {
    outline: 2px solid var(--color-ring);
    outline-offset: 2px;
  }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
    }
  }
}
```

Do not invent additional colors, fonts, or effects beyond what MASTER.md
specifies — this file is a transcription, not a new design pass. If Tailwind
v4's exact `@theme` key naming differs from what's shown above (check the
installed `tailwindcss` package's own docs/changelog if `npm run dev:web`
fails to generate the expected utility classes), fix the syntax to match the
installed version — the *values* are what must stay faithful to MASTER.md,
the *syntax* must satisfy the real installed tool.

- [ ] **Step 2: Import it in `main.tsx`**

Add as the first import in `apps/web/src/main.tsx`:

```ts
import './design/tokens.css';
```

- [ ] **Step 3: Manually verify the tokens actually apply**

Temporarily change `App.tsx`'s returned JSX to
`<div className="bg-background text-foreground font-heading text-4xl p-8">NovaLearn</div>`,
run `npm run dev:web`, open it in a browser (or take a screenshot via
whatever tool is available in this environment), and confirm: dark
near-black background, warm off-white text, Playfair Display heading font
visibly different from body sans-serif. Revert `App.tsx` back to its Task 2
placeholder afterward — Task 8 is what actually builds the real `App.tsx`.

- [ ] **Step 4: `apps/web/src/design/tokens.test.ts`** — a smoke test, not a
  visual test (jsdom cannot render real CSS/fonts):

```ts
import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

describe('design tokens', () => {
  it('defines every color token the rest of the app depends on', () => {
    const css = readFileSync(new URL('./tokens.css', import.meta.url), 'utf8');
    for (const token of [
      '--color-background', '--color-foreground', '--color-card', '--color-accent',
      '--color-on-accent', '--color-border', '--color-muted-foreground', '--color-ring',
    ]) {
      expect(css).toContain(token);
    }
  });

  it('only ever uses Playfair Display for headings and Inter for body', () => {
    const css = readFileSync(new URL('./tokens.css', import.meta.url), 'utf8');
    expect(css).toContain("'Playfair Display'");
    expect(css).toContain("'Inter'");
  });
});
```

This test lives outside the `environmentMatchGlobs: jsdom` distinction
concern — it's a plain Node file read, runs fine under either environment,
included here under `apps/web/src/design/` for colocation with what it
tests.

- [ ] **Step 5: Run tests and verify**

Run: `npm run verify`
Expected: typecheck clean, 306/306 (304 + 2 new).

- [ ] **Step 6: Commit**

```bash
git add apps/web/src/design apps/web/src/main.tsx
git commit -m "web: wire design tokens from design-system/novalearn/MASTER.md into Tailwind v4"
```

---

### Task 4: API client, auth store, query client

**Files:**
- Create: `apps/web/src/lib/api-client.ts`
- Create: `apps/web/src/lib/api-client.test.ts`
- Create: `apps/web/src/lib/auth-store.ts`
- Create: `apps/web/src/lib/auth-store.test.ts`
- Create: `apps/web/src/lib/query-client.ts`
- Modify: `apps/web/src/main.tsx` (wrap `<App />` in `<QueryClientProvider>`)

**Interfaces:**
- Produces: `apiFetch<T>(path, init?)` — the only function that ever calls
  `fetch` against the backend, injects the bearer token from
  `useAuthStore.getState().token`, and throws a typed `ApiError` on a
  non-2xx response (parsing the backend's `{ error: { code, message,
  retryable } }` shape). `useAuthStore` (Zustand, persisted to
  `localStorage`) with `token`, `user`, `learnerProfiles`, `setSession(...)`,
  `clearSession()`. `queryClient` — a configured `QueryClient` instance,
  imported once and shared.
- Consumes (Task 5-9 all import from here): every later task's data hooks
  call `apiFetch`, never raw `fetch`; every later task's auth check reads
  `useAuthStore`, never a local `token` variable.

- [ ] **Step 1: Write the failing test for `api-client.ts`**

`apps/web/src/lib/api-client.test.ts`:

```ts
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { apiFetch, ApiError } from './api-client.js';
import { useAuthStore } from './auth-store.js';

describe('apiFetch', () => {
  beforeEach(() => {
    useAuthStore.getState().clearSession();
    vi.stubGlobal('fetch', vi.fn());
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('sends no Authorization header when no session is set', async () => {
    (fetch as ReturnType<typeof vi.fn>).mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), { status: 200 }),
    );
    await apiFetch('/v1/domains');
    const [, init] = (fetch as ReturnType<typeof vi.fn>).mock.calls[0] as [string, RequestInit];
    expect((init.headers as Record<string, string>)['authorization']).toBeUndefined();
  });

  it('sends Authorization: Bearer <token> when a session is set', async () => {
    useAuthStore.getState().setSession({
      token: 'ath_test',
      user: { user_id: 'usr_test', email: 'a@example.com', display_name: 'A', status: 'active', created_at: '2026-01-01T00:00:00.000Z' },
      learnerProfiles: [],
    });
    (fetch as ReturnType<typeof vi.fn>).mockResolvedValue(new Response('{}', { status: 200 }));
    await apiFetch('/v1/auth/me');
    const [, init] = (fetch as ReturnType<typeof vi.fn>).mock.calls[0] as [string, RequestInit];
    expect((init.headers as Record<string, string>)['authorization']).toBe('Bearer ath_test');
  });

  it('throws ApiError with the backend error shape on a non-2xx response', async () => {
    (fetch as ReturnType<typeof vi.fn>).mockResolvedValue(
      new Response(JSON.stringify({ error: { code: 'UNAUTHORIZED', message: 'nope', retryable: false } }), { status: 401 }),
    );
    await expect(apiFetch('/v1/auth/me')).rejects.toThrow(ApiError);
    await expect(apiFetch('/v1/auth/me')).rejects.toMatchObject({ code: 'UNAUTHORIZED', status: 401 });
  });

  it('resolves with the parsed JSON body on success', async () => {
    (fetch as ReturnType<typeof vi.fn>).mockResolvedValue(
      new Response(JSON.stringify({ domains: [] }), { status: 200 }),
    );
    await expect(apiFetch('/v1/domains')).resolves.toEqual({ domains: [] });
  });
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `npx vitest run apps/web/src/lib/api-client.test.ts`
Expected: FAIL (module doesn't exist).

- [ ] **Step 3: `apps/web/src/lib/auth-store.ts`** (write this first — the
  client depends on it)

```ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface AuthUser {
  readonly user_id: string;
  readonly email: string;
  readonly display_name: string;
  readonly status: 'active' | 'suspended' | 'deleted';
  readonly created_at: string;
}

export interface LearnerProfileSummary {
  readonly learner_id: string;
  readonly timezone: string;
  readonly status: 'active' | 'archived';
}

interface AuthState {
  readonly token: string | undefined;
  readonly user: AuthUser | undefined;
  readonly learnerProfiles: readonly LearnerProfileSummary[];
  readonly setSession: (session: { token: string; user: AuthUser; learnerProfiles: readonly LearnerProfileSummary[] }) => void;
  readonly clearSession: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: undefined,
      user: undefined,
      learnerProfiles: [],
      setSession: ({ token, user, learnerProfiles }) => set({ token, user, learnerProfiles }),
      clearSession: () => set({ token: undefined, user: undefined, learnerProfiles: [] }),
    }),
    { name: 'novalearn-auth' },
  ),
);
```

`persist` uses `localStorage` by default — per-browser convenience storage
for staying logged in across a page reload, matches the artifact-storage
convention of "never for state that must be reliably shared"; a lost token
on a cleared browser just means the user logs in again, which is the correct
fallback.

- [ ] **Step 4: `apps/web/src/lib/api-client.ts`**

```ts
export class ApiError extends Error {
  public readonly code: string;
  public readonly status: number;
  public readonly retryable: boolean;

  public constructor(status: number, code: string, message: string, retryable: boolean) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.retryable = retryable;
  }
}

const BASE_URL = import.meta.env['VITE_API_BASE_URL'] ?? 'http://localhost:8080';

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  // Imported lazily inside the function (not at module top) to avoid a
  // circular-import edge case between api-client.ts and auth-store.ts should
  // either ever need to reference the other more deeply; both are tiny
  // modules today, so this is defensive, not currently load-bearing.
  const { useAuthStore } = await import('./auth-store.js');
  const token = useAuthStore.getState().token;

  const headers: Record<string, string> = {
    'content-type': 'application/json',
    ...(init.headers as Record<string, string> | undefined),
    ...(token === undefined ? {} : { authorization: `Bearer ${token}` }),
  };

  const response = await fetch(`${BASE_URL}${path}`, { ...init, headers });

  if (response.status === 204) return undefined as T;

  const body: unknown = await response.json().catch(() => undefined);

  if (!response.ok) {
    const error = (body as { error?: { code?: string; message?: string; retryable?: boolean } } | undefined)?.error;
    throw new ApiError(
      response.status,
      error?.code ?? 'UNKNOWN',
      error?.message ?? `request to ${path} failed with status ${response.status}`,
      error?.retryable ?? false,
    );
  }

  return body as T;
}
```

- [ ] **Step 5: `apps/web/src/lib/query-client.ts`**

```ts
import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
});
```

- [ ] **Step 6: Wire the provider into `main.tsx`**

```tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClientProvider } from '@tanstack/react-query';

import './design/tokens.css';
import { App } from './App.js';
import { queryClient } from './lib/query-client.js';

const root = document.getElementById('root');
if (root === null) throw new Error('missing #root element');

createRoot(root).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
);
```

- [ ] **Step 7: Write `auth-store.test.ts`**

```ts
import { beforeEach, describe, expect, it } from 'vitest';

import { useAuthStore } from './auth-store.js';

describe('useAuthStore', () => {
  beforeEach(() => {
    useAuthStore.getState().clearSession();
  });

  it('starts with no session', () => {
    expect(useAuthStore.getState().token).toBeUndefined();
  });

  it('setSession populates token, user and learnerProfiles', () => {
    useAuthStore.getState().setSession({
      token: 'ath_x',
      user: { user_id: 'usr_x', email: 'x@example.com', display_name: 'X', status: 'active', created_at: '2026-01-01T00:00:00.000Z' },
      learnerProfiles: [{ learner_id: 'lrn_x', timezone: 'UTC', status: 'active' }],
    });
    const state = useAuthStore.getState();
    expect(state.token).toBe('ath_x');
    expect(state.learnerProfiles).toHaveLength(1);
  });

  it('clearSession resets everything', () => {
    useAuthStore.getState().setSession({
      token: 'ath_x',
      user: { user_id: 'usr_x', email: 'x@example.com', display_name: 'X', status: 'active', created_at: '2026-01-01T00:00:00.000Z' },
      learnerProfiles: [],
    });
    useAuthStore.getState().clearSession();
    expect(useAuthStore.getState().token).toBeUndefined();
  });
});
```

- [ ] **Step 8: Run tests, verify all pass**

Run: `npm run verify`
Expected: typecheck clean, 313/313 (306 + 7 new: 4 api-client + 3 auth-store).

- [ ] **Step 9: Commit**

```bash
git add apps/web/src/lib apps/web/src/main.tsx
git commit -m "web: add API client, auth store and query client (TanStack Query + Zustand)"
```

---

### Task 5: Shared UI primitives

**Files:**
- Create: `apps/web/src/components/Button.tsx`
- Create: `apps/web/src/components/Button.test.tsx`
- Create: `apps/web/src/components/TextField.tsx`
- Create: `apps/web/src/components/TextField.test.tsx`
- Create: `apps/web/src/components/Card.tsx`
- Create: `apps/web/src/components/Spinner.tsx`
- Create: `apps/web/src/components/ErrorBanner.tsx`
- Create: `apps/web/src/components/EmptyState.tsx`

**Interfaces:**
- Produces: the visual vocabulary every later page composes. `Button`
  (`variant: 'primary' | 'secondary' | 'ghost'`, `isLoading?`, standard HTML
  button props), `TextField` (`label`, `error?`, `helperText?`, standard
  input props — label is a real `<label>`, never placeholder-only), `Card`
  (the glass-panel surface from MASTER.md), `Spinner`, `ErrorBanner`
  (`message`, optional `retryable`/`onRetry`), `EmptyState` (`icon?`,
  `title`, `description`, optional `action` slot).

- [ ] **Step 1: `Button.tsx`**

```tsx
import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  readonly variant?: 'primary' | 'secondary' | 'ghost';
  readonly isLoading?: boolean;
  readonly children: ReactNode;
}

const VARIANT_CLASSES: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary: 'bg-accent text-on-accent hover:brightness-110',
  secondary: 'bg-card text-foreground border border-border hover:bg-muted',
  ghost: 'text-foreground hover:bg-muted',
};

export function Button({ variant = 'primary', isLoading = false, disabled, className = '', children, ...rest }: ButtonProps): React.JSX.Element {
  return (
    <button
      {...rest}
      disabled={disabled === true || isLoading}
      className={`min-h-11 min-w-11 rounded-md px-5 py-2.5 font-body text-sm font-medium transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {isLoading ? 'Loading…' : children}
    </button>
  );
}
```

`min-h-11 min-w-11` is the 44px touch-target floor from MASTER.md's
accessibility gate (`11 * 4px Tailwind spacing unit = 44px`).

- [ ] **Step 2: `Button.test.tsx`**

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Button } from './Button.js';

describe('Button', () => {
  it('calls onClick when clicked', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save</Button>);
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('is disabled and unclickable while isLoading', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick} isLoading>Save</Button>);
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });
});
```

- [ ] **Step 3: `TextField.tsx`**

```tsx
import { useId, type InputHTMLAttributes } from 'react';

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  readonly label: string;
  readonly error?: string;
  readonly helperText?: string;
}

export function TextField({ label, error, helperText, id, className = '', ...rest }: TextFieldProps): React.JSX.Element {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const describedBy = error !== undefined ? `${inputId}-error` : helperText !== undefined ? `${inputId}-helper` : undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="font-body text-sm font-medium text-foreground">
        {label}
      </label>
      <input
        {...rest}
        id={inputId}
        aria-invalid={error !== undefined}
        aria-describedby={describedBy}
        className={`min-h-11 rounded-md border bg-card px-3.5 py-2.5 font-body text-base text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-accent ${error !== undefined ? 'border-destructive' : 'border-border'} ${className}`}
      />
      {error !== undefined && (
        <p id={`${inputId}-error`} role="alert" className="font-body text-sm text-destructive">
          {error}
        </p>
      )}
      {error === undefined && helperText !== undefined && (
        <p id={`${inputId}-helper`} className="font-body text-sm text-muted-foreground">
          {helperText}
        </p>
      )}
    </div>
  );
}
```

Never sets `autoComplete="off"` and never blocks paste — the accessibility
gate's "password managers/paste never blocked" rule is satisfied by omission
(no handler exists that could block either).

- [ ] **Step 4: `TextField.test.tsx`**

```tsx
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { TextField } from './TextField.js';

describe('TextField', () => {
  it('associates the label with the input via htmlFor/id', () => {
    render(<TextField label="Email" />);
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
  });

  it('renders an error with role="alert" and aria-invalid', () => {
    render(<TextField label="Email" error="Required" />);
    const input = screen.getByLabelText('Email');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Required');
  });
});
```

- [ ] **Step 5: `Card.tsx`, `Spinner.tsx`, `ErrorBanner.tsx`, `EmptyState.tsx`**

Build these four using the same pattern as `Button`/`TextField` above:
Tailwind utility classes built only from the `bg-card`/`border-border`/
`text-*`/`--radius-*`-derived utilities Task 3 generated, `min-h-11
min-w-11` on any interactive element inside them, `aria-label` on any
icon-only control, real semantic HTML (`<p>` for body text, `role="status"`
on `Spinner` so screen readers announce a loading state, `role="alert"` on
`ErrorBanner`). No new test file required for these four — they're covered
indirectly once Tasks 6/9 render them inside real pages; if you find a
genuine edge case worth testing in isolation, add it, but it's not required.

- [ ] **Step 6: Run tests, verify**

Run: `npm run verify`
Expected: typecheck clean, 317/317 (313 + 4 new: 2 Button + 2 TextField).

- [ ] **Step 7: Commit**

```bash
git add apps/web/src/components
git commit -m "web: add shared UI primitives (Button, TextField, Card, Spinner, ErrorBanner, EmptyState)"
```

---

### Task 6: Auth pages — signup and login

**Files:**
- Create: `apps/web/src/lib/validation.ts`
- Create: `apps/web/src/pages/SignupPage.tsx`
- Create: `apps/web/src/pages/LoginPage.tsx`
- Create: `apps/web/src/pages/SignupPage.test.tsx`
- Create: `apps/web/src/pages/LoginPage.test.tsx`

**Interfaces:**
- Consumes: `apiFetch` (Task 4), `useAuthStore` (Task 4), `Button`/
  `TextField`/`ErrorBanner` (Task 5).
- Produces: `SignupPage`/`LoginPage` — on success, each calls
  `useAuthStore.getState().setSession(...)` and calls a `onAuthenticated`
  prop (Task 8 wires this to a redirect via `useNavigate`, kept as a prop
  here so these pages stay testable without a full router context).

- [ ] **Step 1: `apps/web/src/lib/validation.ts`**

```ts
import { z } from 'zod';

export const SignupFormSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  displayName: z.string().min(1, 'Enter your name'),
});
export type SignupForm = z.infer<typeof SignupFormSchema>;

export const LoginFormSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password'),
});
export type LoginForm = z.infer<typeof LoginFormSchema>;
```

- [ ] **Step 2: Write the failing test for `LoginPage`**

```tsx
// apps/web/src/pages/LoginPage.test.tsx
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useAuthStore } from '../lib/auth-store.js';
import { LoginPage } from './LoginPage.js';

function renderWithQuery(ui: React.ReactElement) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

describe('LoginPage', () => {
  beforeEach(() => {
    useAuthStore.getState().clearSession();
    vi.stubGlobal('fetch', vi.fn());
  });
  afterEach(() => vi.unstubAllGlobals());

  it('shows validation errors for an empty submit without calling the API', async () => {
    renderWithQuery(<LoginPage onAuthenticated={vi.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: /log in/i }));
    expect(await screen.findByText(/valid email/i)).toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
  });

  it('on success, stores the session and calls onAuthenticated', async () => {
    (fetch as ReturnType<typeof vi.fn>).mockResolvedValue(
      new Response(
        JSON.stringify({
          user: { user_id: 'usr_1', email: 'a@example.com', display_name: 'A', status: 'active', created_at: '2026-01-01T00:00:00.000Z' },
          session_token: 'ath_1',
          expires_at: '2026-02-01T00:00:00.000Z',
        }),
        { status: 200 },
      ),
    );
    const onAuthenticated = vi.fn();
    renderWithQuery(<LoginPage onAuthenticated={onAuthenticated} />);
    await userEvent.type(screen.getByLabelText(/email/i), 'a@example.com');
    await userEvent.type(screen.getByLabelText(/password/i), 'a-strong-password');
    await userEvent.click(screen.getByRole('button', { name: /log in/i }));
    await waitFor(() => expect(onAuthenticated).toHaveBeenCalledOnce());
    expect(useAuthStore.getState().token).toBe('ath_1');
  });

  it('on a 401, shows a generic error and does not store a session', async () => {
    (fetch as ReturnType<typeof vi.fn>).mockResolvedValue(
      new Response(JSON.stringify({ error: { code: 'UNAUTHORIZED', message: 'invalid email or password', retryable: false } }), { status: 401 }),
    );
    renderWithQuery(<LoginPage onAuthenticated={vi.fn()} />);
    await userEvent.type(screen.getByLabelText(/email/i), 'a@example.com');
    await userEvent.type(screen.getByLabelText(/password/i), 'wrong');
    await userEvent.click(screen.getByRole('button', { name: /log in/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/invalid email or password/i);
    expect(useAuthStore.getState().token).toBeUndefined();
  });
});
```

Write `SignupPage.test.tsx` mirroring this structure: empty-submit
validation, a success case asserting `setSession` was populated AND that
`POST /v1/auth/signup`'s response shape (`{ user, learner_profile }`) is
handled (signup does not return a session — per the backend, signup and
login are separate calls), and a `CONFLICT`/409 case showing the "email
already registered" error inline. Use the same `renderWithQuery` helper.

- [ ] **Step 3: Run to verify failure**

Run: `npx vitest run apps/web/src/pages/LoginPage.test.tsx apps/web/src/pages/SignupPage.test.tsx`
Expected: FAIL (modules don't exist).

- [ ] **Step 4: `apps/web/src/pages/LoginPage.tsx`**

```tsx
import { useState, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';

import { Button } from '../components/Button.js';
import { TextField } from '../components/TextField.js';
import { ErrorBanner } from '../components/ErrorBanner.js';
import { apiFetch, ApiError } from '../lib/api-client.js';
import { useAuthStore } from '../lib/auth-store.js';
import { LoginFormSchema } from '../lib/validation.js';

interface LoginPageProps {
  readonly onAuthenticated: () => void;
}

interface LoginResponse {
  readonly user: { readonly user_id: string; readonly email: string; readonly display_name: string; readonly status: 'active' | 'suspended' | 'deleted'; readonly created_at: string };
  readonly session_token: string;
}

export function LoginPage({ onAuthenticated }: LoginPageProps): React.JSX.Element {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const mutation = useMutation({
    mutationFn: async () => apiFetch<LoginResponse>('/v1/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
    onSuccess: (data) => {
      useAuthStore.getState().setSession({ token: data.session_token, user: data.user, learnerProfiles: [] });
      onAuthenticated();
    },
  });

  function handleSubmit(event: FormEvent): void {
    event.preventDefault();
    const parsed = LoginFormSchema.safeParse({ email, password });
    if (!parsed.success) {
      const errors: Record<string, string> = {};
      for (const issue of parsed.error.issues) errors[String(issue.path[0])] = issue.message;
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});
    mutation.mutate();
  }

  return (
    <form onSubmit={handleSubmit} className="flex w-full max-w-sm flex-col gap-4" noValidate>
      <h1 className="text-h1 font-heading text-foreground">Log in</h1>
      {mutation.isError && (
        <ErrorBanner message={mutation.error instanceof ApiError ? mutation.error.message : 'Something went wrong. Try again.'} />
      )}
      <TextField label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={fieldErrors['email']} />
      <TextField label="Password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} error={fieldErrors['password']} />
      <Button type="submit" isLoading={mutation.isPending}>Log in</Button>
    </form>
  );
}
```

- [ ] **Step 5: `apps/web/src/pages/SignupPage.tsx`**

Mirror `LoginPage`'s structure exactly, calling
`POST /v1/auth/signup` with `{ email, password, display_name: displayName }`
(note the snake_case field name the backend expects — see
`apps/api/src/app.ts`'s signup route), handling the `{ user,
learner_profile }` response shape (no session token — after a successful
signup, do NOT call `setSession`; instead show a success state prompting the
user to log in, OR immediately call the login mutation with the same
credentials to sign them in automatically — pick whichever the real backend
route actually supports without a second network round-trip surprise, and
document the choice in your report; both are defensible, this plan does not
mandate one over the other since the spec doesn't specify it).

- [ ] **Step 6: Run tests, verify**

Run: `npm run verify`
Expected: typecheck clean, 323/323 (317 + 6 new: 3 LoginPage + 3 SignupPage,
adjust the exact count to however many cases you actually wrote per Step 2's
instruction to mirror the 3-case structure for Signup too).

- [ ] **Step 7: Commit**

```bash
git add apps/web/src/lib/validation.ts apps/web/src/pages/SignupPage.tsx apps/web/src/pages/LoginPage.tsx apps/web/src/pages/SignupPage.test.tsx apps/web/src/pages/LoginPage.test.tsx
git commit -m "web: add signup and login pages (validated forms, real API calls, session storage)"
```

---

### Task 7: App shell

**Files:**
- Create: `apps/web/src/components/AppShell.tsx`
- Create: `apps/web/src/components/AppShell.test.tsx`
- Create: `apps/web/src/components/ProtectedRoute.tsx`

**Interfaces:**
- Consumes: `useAuthStore` (Task 4), design tokens (Task 3).
- Produces: `AppShell` — top nav matching the reference image's structure
  (Explore / My Learning / AI Tutor / Progress / Community), renders
  `children` (Task 8 puts the router's `<Outlet />` here), shows the
  current user's `display_name` + a logout button. `ProtectedRoute` —
  redirects to `/login` when `useAuthStore.getState().token` is undefined
  (Task 8 wires this into the route tree).

- [ ] **Step 1: `AppShell.tsx`**

Nav items: `Explore`, `My Learning`, `AI Tutor`, `Progress`, `Community`.
Per spec §4.2, the last two (`Progress`, `Community`) are placeholders in
this phase — real routes, but each renders a "coming soon" `EmptyState`
(Task 8 wires the routes; this component just needs to render the nav items
correctly, active-state styling using `text-accent`/`border-accent` for the
currently active `NavLink`, everything else `text-muted-foreground`).

```tsx
import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { House, BookOpen, Brain, ChartLine, Users, SignOut } from '@phosphor-icons/react';

import { useAuthStore } from '../lib/auth-store.js';

const NAV_ITEMS = [
  { to: '/app/explore', label: 'Explore', icon: House },
  { to: '/app/learning', label: 'My Learning', icon: BookOpen },
  { to: '/app/tutor', label: 'AI Tutor', icon: Brain },
  { to: '/app/progress', label: 'Progress', icon: ChartLine },
  { to: '/app/community', label: 'Community', icon: Users },
] as const;

interface AppShellProps {
  readonly children: ReactNode;
}

export function AppShell({ children }: AppShellProps): React.JSX.Element {
  const user = useAuthStore((state) => state.user);
  const clearSession = useAuthStore((state) => state.clearSession);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="flex items-center justify-between border-b border-border px-6 py-4">
        <span className="font-heading text-h3 text-foreground">NovaLearn</span>
        <nav className="flex items-center gap-6" aria-label="Primary">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex min-h-11 items-center gap-2 border-b-2 px-1 py-1 font-body text-sm transition-colors duration-200 ${
                  isActive ? 'border-accent text-accent' : 'border-transparent text-muted-foreground hover:text-foreground'
                }`
              }
            >
              <Icon size={18} weight="regular" aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <span className="font-body text-sm text-foreground">{user?.display_name}</span>
          <button
            type="button"
            aria-label="Log out"
            onClick={() => clearSession()}
            className="flex min-h-11 min-w-11 items-center justify-center rounded-md text-muted-foreground hover:text-foreground cursor-pointer"
          >
            <SignOut size={20} weight="regular" />
          </button>
        </div>
      </header>
      <main className="flex-1 px-6 py-8">{children}</main>
    </div>
  );
}
```

- [ ] **Step 2: `AppShell.test.tsx`**

```tsx
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';

import { useAuthStore } from '../lib/auth-store.js';
import { AppShell } from './AppShell.js';

describe('AppShell', () => {
  it('renders every nav item from the reference structure', () => {
    render(
      <MemoryRouter>
        <AppShell>content</AppShell>
      </MemoryRouter>,
    );
    for (const label of ['Explore', 'My Learning', 'AI Tutor', 'Progress', 'Community']) {
      expect(screen.getByRole('link', { name: new RegExp(label) })).toBeInTheDocument();
    }
  });

  it('shows the logged-in user’s display name', () => {
    useAuthStore.getState().setSession({
      token: 'ath_x',
      user: { user_id: 'usr_x', email: 'x@example.com', display_name: 'Ada Lovelace', status: 'active', created_at: '2026-01-01T00:00:00.000Z' },
      learnerProfiles: [],
    });
    render(
      <MemoryRouter>
        <AppShell>content</AppShell>
      </MemoryRouter>,
    );
    expect(screen.getByText('Ada Lovelace')).toBeInTheDocument();
    useAuthStore.getState().clearSession();
  });
});
```

- [ ] **Step 3: `ProtectedRoute.tsx`**

```tsx
import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';

import { useAuthStore } from '../lib/auth-store.js';

interface ProtectedRouteProps {
  readonly children: ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps): React.JSX.Element {
  const token = useAuthStore((state) => state.token);
  if (token === undefined) return <Navigate to="/login" replace />;
  return <>{children}</>;
}
```

- [ ] **Step 4: Run tests, verify**

Run: `npm run verify`
Expected: typecheck clean, ~325/325 (323 + 2 new AppShell cases).

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/components/AppShell.tsx apps/web/src/components/AppShell.test.tsx apps/web/src/components/ProtectedRoute.tsx
git commit -m "web: add app shell (top nav matching the reference structure) and protected-route guard"
```

---

### Task 8: Routing

**Files:**
- Modify: `apps/web/src/App.tsx` (replace the Task 2 placeholder)
- Create: `apps/web/src/App.test.tsx` (replace Task 2's placeholder test)
- Create: `apps/web/src/pages/ComingSoonPage.tsx`

**Interfaces:**
- Consumes: `LoginPage`/`SignupPage` (Task 6), `AppShell`/`ProtectedRoute`
  (Task 7), `DashboardPage` (Task 9 — this task can stub it as a placeholder
  import that Task 9 fills in, OR Tasks 8 and 9 can be done in either order
  as long as by the end of Task 9 the import resolves to the real page; this
  plan sequences Dashboard after Routing, so Task 8 creates a minimal
  `DashboardPage` placeholder here that Task 9 replaces).
- Produces: the full route tree — `/login`, `/signup`, `/app/*` (protected,
  wrapped in `AppShell`) with `/app/learning` (redirects to
  `/app/dashboard` — "My Learning" IS the dashboard in this phase, no
  separate route yet), `/app/dashboard` (the real dashboard), `/app/explore`,
  `/app/progress`, `/app/community`, `/app/tutor` (all four render
  `ComingSoonPage` in this phase — practice/teacher-session/progress-detail
  are phase 2/E5, out of scope here per the spec), and a catch-all
  redirecting to `/app/dashboard` if authenticated or `/login` otherwise.

- [ ] **Step 1: `apps/web/src/pages/ComingSoonPage.tsx`**

```tsx
import { EmptyState } from '../components/EmptyState.js';

interface ComingSoonPageProps {
  readonly title: string;
}

export function ComingSoonPage({ title }: ComingSoonPageProps): React.JSX.Element {
  return (
    <EmptyState
      title={`${title} is coming soon`}
      description="This part of NovaLearn is still being built."
    />
  );
}
```

- [ ] **Step 2: Create a temporary `DashboardPage` placeholder**

`apps/web/src/pages/DashboardPage.tsx` — just enough for the route tree to
compile; Task 9 replaces the body entirely:

```tsx
export function DashboardPage(): React.JSX.Element {
  return <div>Dashboard</div>;
}
```

- [ ] **Step 3: Replace `App.tsx`**

```tsx
import { useNavigate } from 'react-router-dom';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

import { AppShell } from './components/AppShell.js';
import { ProtectedRoute } from './components/ProtectedRoute.js';
import { LoginPage } from './pages/LoginPage.js';
import { SignupPage } from './pages/SignupPage.js';
import { DashboardPage } from './pages/DashboardPage.js';
import { ComingSoonPage } from './pages/ComingSoonPage.js';
import { useAuthStore } from './lib/auth-store.js';

function AuthRoute({ children }: { readonly children: React.ReactElement }): React.JSX.Element {
  const navigate = useNavigate();
  const token = useAuthStore((state) => state.token);
  if (token !== undefined) return <Navigate to="/app/dashboard" replace />;
  return children({ onAuthenticated: () => navigate('/app/dashboard', { replace: true }) } as never) ?? children;
}

export function App(): React.JSX.Element {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginRoute />} />
        <Route path="/signup" element={<SignupRoute />} />
        <Route
          path="/app"
          element={
            <ProtectedRoute>
              <AppShell>
                <Routes>
                  <Route path="dashboard" element={<DashboardPage />} />
                  <Route path="learning" element={<Navigate to="/app/dashboard" replace />} />
                  <Route path="explore" element={<ComingSoonPage title="Explore" />} />
                  <Route path="tutor" element={<ComingSoonPage title="AI Tutor" />} />
                  <Route path="progress" element={<ComingSoonPage title="Progress" />} />
                  <Route path="community" element={<ComingSoonPage title="Community" />} />
                  <Route path="*" element={<Navigate to="/app/dashboard" replace />} />
                </Routes>
              </AppShell>
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<RootRedirect />} />
      </Routes>
    </BrowserRouter>
  );
}

function LoginRoute(): React.JSX.Element {
  const navigate = useNavigate();
  const token = useAuthStore((state) => state.token);
  if (token !== undefined) return <Navigate to="/app/dashboard" replace />;
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-6">
      <LoginPage onAuthenticated={() => navigate('/app/dashboard', { replace: true })} />
    </div>
  );
}

function SignupRoute(): React.JSX.Element {
  const navigate = useNavigate();
  const token = useAuthStore((state) => state.token);
  if (token !== undefined) return <Navigate to="/app/dashboard" replace />;
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-6">
      <SignupPage onAuthenticated={() => navigate('/app/dashboard', { replace: true })} />
    </div>
  );
}

function RootRedirect(): React.JSX.Element {
  const token = useAuthStore((state) => state.token);
  return <Navigate to={token === undefined ? '/login' : '/app/dashboard'} replace />;
}
```

The `AuthRoute` helper at the top is dead code from an earlier draft of this
approach — do not include it; `LoginRoute`/`SignupRoute` below already do
the job directly and more simply. This is flagged explicitly so the
implementer deletes it rather than treating its presence in the brief as
meaningful: the plan's author caught this during self-review (see the plan's
own self-review note) but left the correction as an explicit instruction
here instead of re-pasting the whole block a second time.

- [ ] **Step 4: Replace `App.test.tsx`**

```tsx
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { useAuthStore } from './lib/auth-store.js';
import { App } from './App.js';

function renderApp() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  window.history.pushState({}, '', '/');
  return render(
    <QueryClientProvider client={client}>
      <App />
    </QueryClientProvider>,
  );
}

describe('App routing', () => {
  beforeEach(() => useAuthStore.getState().clearSession());
  afterEach(() => useAuthStore.getState().clearSession());

  it('redirects an unauthenticated visitor to /login', () => {
    renderApp();
    expect(screen.getByRole('heading', { name: /log in/i })).toBeInTheDocument();
  });

  it('redirects an authenticated visitor at / to the dashboard', () => {
    useAuthStore.getState().setSession({
      token: 'ath_x',
      user: { user_id: 'usr_x', email: 'x@example.com', display_name: 'X', status: 'active', created_at: '2026-01-01T00:00:00.000Z' },
      learnerProfiles: [],
    });
    renderApp();
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
  });
});
```

- [ ] **Step 5: Run tests, verify**

Run: `npm run verify`
Expected: typecheck clean, ~327/327 (325 + 2 new, replacing the 1 placeholder
`App.test.tsx` case from Task 2 with these 2 — net +1 vs. the running total,
adjust to the real count `npm run verify` reports).

- [ ] **Step 6: Manual verification**

Run `npm run dev:web`, open the app in a browser: confirm `/` redirects to
`/login`, signing up then logging in lands on `/app/dashboard` inside the
app shell with all 5 nav items visible, clicking `Explore`/`Progress`/etc.
shows the "coming soon" empty state, logging out returns to `/login`.

- [ ] **Step 7: Commit**

```bash
git add apps/web/src/App.tsx apps/web/src/App.test.tsx apps/web/src/pages/ComingSoonPage.tsx apps/web/src/pages/DashboardPage.tsx
git commit -m "web: wire routing (public auth routes, protected app shell, coming-soon placeholders)"
```

---

### Task 9: Dashboard page

**Files:**
- Create: `apps/web/src/lib/queries.ts`
- Create: `apps/web/src/lib/queries.test.ts`
- Modify: `apps/web/src/pages/DashboardPage.tsx` (replace Task 8's placeholder)
- Create: `apps/web/src/pages/DashboardPage.test.tsx`
- Create: `apps/web/src/components/MasteryCard.tsx`
- Create: `apps/web/src/components/NextActionCard.tsx`
- Create: `apps/web/src/components/RecentEvidenceList.tsx`

**Interfaces:**
- Consumes: `apiFetch` (Task 4), `useAuthStore` (Task 4, for the current
  `learnerId` — the first entry in `learnerProfiles`, since this phase
  provisions exactly one learner per signup per the spec), `Card`/
  `Spinner`/`ErrorBanner`/`EmptyState` (Task 5), `GET /v1/learners/{id}/state`
  and `GET /v1/learners/{id}/evidence` (Task 1) and
  `POST /v1/learners/{id}/next-action`.
- Produces: `DashboardPage` — mastery per domain, next recommended action,
  recent evidence, the empty-state-for-zero-domains case.

- [ ] **Step 1: `apps/web/src/lib/queries.ts`** — the data hooks, colocated

```ts
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { apiFetch } from './api-client.js';
import { useAuthStore } from './auth-store.js';

interface DomainState {
  readonly domain_slug: string;
  readonly mastery_projection: number;
  readonly confidence_projection: number;
}
interface LearnerState {
  readonly domains: Record<string, DomainState>;
}
interface LearningDecision {
  readonly decision_id: string;
  readonly target_skill_id: string;
  readonly rationale?: { readonly summary?: string };
}
interface LearningEvidence {
  readonly evidence_id: string;
  readonly target: { readonly domain_slug: string };
  readonly created_at: string;
}

function currentLearnerId(): string | undefined {
  return useAuthStore.getState().learnerProfiles[0]?.learner_id;
}

export function useLearnerStateQuery() {
  const learnerId = currentLearnerId();
  return useQuery({
    queryKey: ['learner-state', learnerId],
    queryFn: async () => apiFetch<{ state: LearnerState }>(`/v1/learners/${learnerId}/state`),
    enabled: learnerId !== undefined,
  });
}

export function useRecentEvidenceQuery() {
  const learnerId = currentLearnerId();
  return useQuery({
    queryKey: ['recent-evidence', learnerId],
    queryFn: async () => apiFetch<{ evidence: readonly LearningEvidence[] }>(`/v1/learners/${learnerId}/evidence?limit=10`),
    enabled: learnerId !== undefined,
  });
}

export function useNextActionMutation() {
  const learnerId = currentLearnerId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => apiFetch<{ decision: LearningDecision }>(`/v1/learners/${learnerId}/next-action`, { method: 'POST', body: JSON.stringify({}) }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['learner-state', learnerId] });
    },
  });
}
```

- [ ] **Step 2: `apps/web/src/lib/queries.test.ts`**

```ts
import { QueryClient } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ReactNode } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';

import { useAuthStore } from './auth-store.js';
import { useLearnerStateQuery } from './queries.js';

function wrapper({ children }: { readonly children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe('useLearnerStateQuery', () => {
  beforeEach(() => {
    useAuthStore.getState().setSession({
      token: 'ath_x',
      user: { user_id: 'usr_x', email: 'x@example.com', display_name: 'X', status: 'active', created_at: '2026-01-01T00:00:00.000Z' },
      learnerProfiles: [{ learner_id: 'lrn_x', timezone: 'UTC', status: 'active' }],
    });
    vi.stubGlobal('fetch', vi.fn());
  });
  afterEach(() => {
    useAuthStore.getState().clearSession();
    vi.unstubAllGlobals();
  });

  it('fetches /state for the current learner and returns its domains', async () => {
    (fetch as ReturnType<typeof vi.fn>).mockResolvedValue(
      new Response(JSON.stringify({ state: { domains: { python: { domain_slug: 'python', mastery_projection: 0.4, confidence_projection: 0.6 } } } }), { status: 200 }),
    );
    const { result } = renderHook(() => useLearnerStateQuery(), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.state.domains['python']?.mastery_projection).toBe(0.4);
  });

  it('does not fetch when there is no learner profile', async () => {
    useAuthStore.getState().setSession({
      token: 'ath_x',
      user: { user_id: 'usr_x', email: 'x@example.com', display_name: 'X', status: 'active', created_at: '2026-01-01T00:00:00.000Z' },
      learnerProfiles: [],
    });
    renderHook(() => useLearnerStateQuery(), { wrapper });
    expect(fetch).not.toHaveBeenCalled();
  });
});
```

- [ ] **Step 3: `MasteryCard.tsx`, `NextActionCard.tsx`, `RecentEvidenceList.tsx`**

Build each as a small presentational component (props in, JSX out, no data
fetching inside them — `DashboardPage` owns the hooks and passes data down,
keeping these three independently testable and reusable):

- `MasteryCard`: `{ domainSlug: string; masteryProjection: number }` → a
  `Card` showing the domain name and mastery as a percentage, using
  `--color-accent` for the progress indication (a simple horizontal bar or
  radial — your choice, no reference asset mandates a specific chart type
  here, that's the cinematic page's job in phase 2).
- `NextActionCard`: `{ decision: LearningDecision | undefined; isLoading:
  boolean; onRequestNext: () => void }` → a `Card` with a `Button` (label
  "What's next?") that calls `onRequestNext`; once `decision` is populated,
  shows its `rationale.summary` (fall back to `target_skill_id` if
  `rationale`/`summary` is undefined — the `LearningDecision` contract marks
  `rationale` as present but don't assume every field inside it is,
  optional-chain it).
- `RecentEvidenceList`: `{ evidence: readonly LearningEvidence[] }` → a
  `Card` containing a `<ul>` of the last N evidence entries (domain +
  relative/formatted `created_at`); renders nothing (or a short "no activity
  yet" line, via `EmptyState` in compact form) when the array is empty —
  this is expected for a brand-new learner, not an error.

- [ ] **Step 4: `apps/web/src/pages/DashboardPage.tsx`**

```tsx
import { EmptyState } from '../components/EmptyState.js';
import { ErrorBanner } from '../components/ErrorBanner.js';
import { Spinner } from '../components/Spinner.js';
import { MasteryCard } from '../components/MasteryCard.js';
import { NextActionCard } from '../components/NextActionCard.js';
import { RecentEvidenceList } from '../components/RecentEvidenceList.js';
import { useLearnerStateQuery, useNextActionMutation, useRecentEvidenceQuery } from '../lib/queries.js';

export function DashboardPage(): React.JSX.Element {
  const stateQuery = useLearnerStateQuery();
  const evidenceQuery = useRecentEvidenceQuery();
  const nextAction = useNextActionMutation();

  if (stateQuery.isLoading) return <Spinner />;
  if (stateQuery.isError) return <ErrorBanner message="Couldn't load your progress. Try refreshing." />;

  const domains = Object.entries(stateQuery.data?.state.domains ?? {});

  if (domains.length === 0) {
    return (
      <EmptyState
        title="Let's get started"
        description="You haven't enrolled in a domain yet. Enrollment is coming very soon — for now, this is where your progress will show up."
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-heading text-h1 text-foreground">My Learning</h1>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {domains.map(([slug, domain]) => (
          <MasteryCard key={slug} domainSlug={slug} masteryProjection={domain.mastery_projection} />
        ))}
      </div>
      <NextActionCard
        decision={nextAction.data?.decision}
        isLoading={nextAction.isPending}
        onRequestNext={() => nextAction.mutate()}
      />
      <RecentEvidenceList evidence={evidenceQuery.data?.evidence ?? []} />
    </div>
  );
}
```

- [ ] **Step 5: `apps/web/src/pages/DashboardPage.test.tsx`**

Cover, using the same `wrapper`/`vi.stubGlobal('fetch', ...)` pattern as
Task 6/Step 2 above:
1. loading state renders `Spinner` before the first response resolves;
2. zero domains renders the `EmptyState` with "Let's get started" text, not
   an error and not a blank screen;
3. non-empty domains renders one `MasteryCard` per domain key from the
   mocked `/state` response;
4. an errored `/state` request renders `ErrorBanner`, not a crash.

- [ ] **Step 6: Run tests, verify**

Run: `npm run verify`
Expected: typecheck clean, count = (Task 8's total) + however many new
cases you wrote across `queries.test.ts` + `DashboardPage.test.tsx` (at
least 6: 2 from Step 2, 4 from Step 5). Report the exact final count in your
report rather than trusting this plan's running estimate, which has
compounded rounding across 9 tasks by this point.

- [ ] **Step 7: Manual verification**

With the API running against a real signed-up-but-not-enrolled test account,
confirm the dashboard shows the empty state, not an error, at `/app/dashboard`.

- [ ] **Step 8: Commit**

```bash
git add apps/web/src/lib/queries.ts apps/web/src/lib/queries.test.ts apps/web/src/pages/DashboardPage.tsx apps/web/src/pages/DashboardPage.test.tsx apps/web/src/components/MasteryCard.tsx apps/web/src/components/NextActionCard.tsx apps/web/src/components/RecentEvidenceList.tsx
git commit -m "web: add dashboard (mastery per domain, next recommended action, recent evidence)"
```

---

### Task 10: Dev script wiring and documentation

**Files:**
- Modify: `scripts/dev.mjs`
- Modify: `README.md`
- Modify: `docs/phase-status.md`
- Modify: `docs/architecture/module-map.md`

**Interfaces:** none — this task wires the existing pieces from Tasks 1-9
together for local development and brings docs in line, no new application
code.

- [ ] **Step 1: Extend `scripts/dev.mjs` to also launch the web app**

Read the current file in full before editing — it currently starts only
`apps/api` via `tsx watch`, kills whatever holds `DEV_PORT` (default
`10000`) first, then opens `http://localhost:<port>/health` once the API
answers. Extend it to also spawn `apps/web`'s Vite dev server and open the
web app instead of `/health` once *both* are up — this is the original
"npm run dev brings up the UI automatically" request, now that a UI exists
to bring up.

```js
const API_PORT = Number(process.env['DEV_PORT'] ?? 10000);
const WEB_PORT = Number(process.env['DEV_WEB_PORT'] ?? 5173);
const WEB_URL = `http://localhost:${WEB_PORT}`;

killPort(API_PORT);
killPort(WEB_PORT);

const api = spawn('npx tsx watch apps/api/src/main.ts', {
  stdio: 'inherit',
  shell: true,
  env: { ...process.env, LPA_API_PORT: String(API_PORT) },
});

const web = spawn('npm run dev --workspace=@lpa/web -- --port ' + WEB_PORT, {
  stdio: 'inherit',
  shell: true,
  env: { ...process.env, VITE_API_BASE_URL: `http://localhost:${API_PORT}` },
});

for (const child of [api, web]) {
  child.on('exit', (code) => {
    if (code !== null && code !== 0) process.exitCode = code;
  });
}
process.on('SIGINT', () => { api.kill('SIGINT'); web.kill('SIGINT'); });
process.on('SIGTERM', () => { api.kill('SIGTERM'); web.kill('SIGTERM'); });

void waitAndOpen();
```

Update `waitAndOpen()` to poll `${API_URL}/health` first (as it already
does), then also poll `WEB_URL` before opening — open `WEB_URL` in the
browser, not `/health`, once both respond. Keep the existing `killPort`/
`openBrowser` helper functions as they are; only the orchestration in the
module body and `waitAndOpen`'s target URL change. Update the file's top
doc comment (currently says "The platform has no web UI yet... this opens
`/health`") to reflect that a real UI now exists.

Remember `D:\Projects\learning-platform-AI\design-system` note from an
earlier session in this same project: **port 1111 is blocked on this
machine** (Windows reserves it, `netsh interface ipv4 show
excludedportrange protocol=tcp` — see `runbook.md`/prior session notes if
this file doesn't already carry the note forward). Do not default either
`DEV_PORT` or `DEV_WEB_PORT` to `1111` or any other value in a
Windows-reserved range; `5173` (Vite's own default) and the existing
`10000` are both already confirmed free.

- [ ] **Step 2: Manually verify end-to-end**

Run `npm run dev` from the repo root. Expected: both the API and the web
dev server start, the terminal shows both processes' output interleaved,
and once both respond, a browser opens to the web app (not `/health`).
Sign up, log in, see the dashboard. `Ctrl+C` stops both processes cleanly
(no orphaned Vite process left listening).

- [ ] **Step 3: Update `README.md`**

Add `@lpa/web` to the package listing (alongside `@lpa/accounts` etc.). Add
one paragraph under Status describing the new frontend: signup/login/app
shell/dashboard implemented against the real API, built with Vite + React
19 + TanStack Query + Zustand + Tailwind, styled per
`design-system/novalearn/MASTER.md`. Note explicitly that practice, the
teacher-session UI, and the cinematic 3D landing page remain phase 2, not
yet built — do not let this edit imply more is done than actually is
(matches this repo's established documentation-honesty pattern from the
prior plan's final review).

- [ ] **Step 4: Update `docs/phase-status.md`**

Find the row(s) referencing MT-E5-01/02 (UI foundation, dashboard) or add
one if none exists yet in the Phase 05 (or wherever the UI requirements
live — check the file's actual structure, don't guess the phase number).
Status: Implemented (signup, login, app shell, dashboard against real data).
Proof: `apps/web/src/**/*.test.tsx`. Explicitly note what's still not
built: practice UI, teacher-session streaming UI, progress/evidence detail
views, cinematic landing (all phase 2/E5 remainder).

- [ ] **Step 5: Update `docs/architecture/module-map.md`**

Add `apps/web` to the module map alongside `apps/api`/`apps/worker` in the
Experience plane row of the ASCII diagram and the ownership table: owns the
learner-facing UI, consumes the API over HTTP+bearer-session auth, must
never talk to `@lpa/persistence` or any backend package directly (browser
code, no access to the database or server-only packages — enforced by
`apps/web` never depending on any `@lpa/*` package that isn't pure
contracts/types, if any cross that line at all; today it depends on none of
them).

- [ ] **Step 6: Full verify and commit**

Run: `npm run verify`
Expected: typecheck clean, same count as Task 9's final total (docs +
script changes, no new tests).

```bash
git add scripts/dev.mjs README.md docs/phase-status.md docs/architecture/module-map.md
git commit -m "web: wire npm run dev to launch the web app; update docs to reflect the new frontend"
```

---

## Plan self-review notes (for the controller, not a task)

- **Spec coverage:** §4.1 (stack) → Tasks 2-4, 6-9. §4.2 (design system) →
  Task 3 + `design-system/novalearn/MASTER.md`. §4.3 screens 1-3 (Auth, App
  shell, Dashboard) → Tasks 6, 7, 9 respectively. §5 (testing) → every task
  ships colocated tests; no E2E, matches the spec's explicit deferral. §6
  (out of scope) → this plan never touches practice/teacher-session/
  progress-detail/cinematic-landing/OAuth/multi-tenant, matching the spec's
  own exclusion list.
- **Gap found and closed during authoring, not silently worked around:**
  §4.3's "no new backend reads needed" assumption was checked against the
  real route table and found one short (evidence history) — Task 1 closes
  it with the smallest possible addition (one route reusing an
  already-tested repository method), not a broader backend change.
- **Type consistency check:** `AuthUser`/`LearnerProfileSummary` (Task 4)
  are used identically in Task 6/7/9's test fixtures; `LearnerState`/
  `LearningDecision`/`LearningEvidence`'s field names in Task 9's
  `queries.ts` were checked against the real `@lpa/contracts` schemas
  (`packages/contracts/src/learner-state.ts`) during this plan's authoring,
  not guessed.
- **App.tsx dead-code catch:** Task 8's first draft included an unused
  `AuthRoute` helper; caught during this self-review and left as an
  explicit "delete this, don't paste it" instruction in Task 8 itself
  rather than silently fixing the plan text, since the fix needed to be
  visible to whoever executes the task.
