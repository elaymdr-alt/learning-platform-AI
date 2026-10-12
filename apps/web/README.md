# NovaLearn Web App (`@lpa/web`)

The learner-facing frontend: signup and login, the signed-in app shell, and the
dashboard. This is the phase-1 foundation — the routing and data layer are real,
and every screen behind the nav that isn't built yet renders `ComingSoonPage`
rather than a dead link.

## What works today

- **Auth** — signup, login, logout. The session is persisted to `localStorage`
  by Zustand and restored on reload, so a refresh does not sign you out.
- **Routing** — `/login` and `/signup` are public and bounce a signed-in visitor
  to the dashboard; `/app/**` requires a session; unknown routes resolve to the
  dashboard rather than a browser error page.
- **Dashboard** — greeting, one mastery card per domain, an on-demand "what
  should I do next" recommendation with its rationale, and recent evidence.

`Explore`, `AI Tutor`, `Progress` and `Community` are real routes that render a
placeholder. `My Learning` redirects to the dashboard, because in this phase the
dashboard *is* the learner's course list.

## Tech stack

| Concern | Choice |
| --- | --- |
| Build | Vite 8 + `@vitejs/plugin-react` |
| UI | React 19 |
| Styling | Tailwind CSS 4 (`@tailwindcss/vite`, tokens declared in `src/design/tokens.css`) |
| Routing | react-router-dom 7 (`BrowserRouter` + nested `Routes`) |
| Server state | TanStack Query 5 |
| Client state | Zustand 5 (`persist` middleware), auth only |
| Validation | Zod 4, hand-run on submit — there is **no** React Hook Form |
| Icons | `@phosphor-icons/react`, deep imports only |

App-level UI is **one** system, hand-written against
`design-system/novalearn/MASTER.md` and living in `src/components/`: `Button`,
`Card`, `EmptyState`, `ErrorBanner`, `Spinner`, `TextField`, `Avatar`, `Badge`,
`Separator`, `Switch`, `Tabs`, `Table`, `Chart`, `AppShell`, `ProtectedRoute`,
`MasteryCard`, `MasteryChart`, `NextActionCard`, `RecentEvidenceList`, `StatsRow`
and the other structural primitives. **This is the only component system — do not
introduce a second one.** The parallel shadcn/ui kit (`src/components/ui/`,
`components.json`, `@base-ui/react`, `cn`, `class-variance-authority`) was retired
in commit `580880c`/`199242a`: its consumers were repointed to these components and
the kit was deleted. Reintroducing shadcn requires a new owner decision, recorded in
`docs/superpowers/specs/2026-09-17-accounts-and-web-app-design.md` §8.

If a primitive you need does not exist, compose it from the set above — and give it a
colocated `*.test.tsx` suite, as every component here has. The rationale, including
which primitives were intentionally unused, is in
[`docs/superpowers/specs/2026-10-08-web-app-utility-pages-addendum.md`](../../docs/superpowers/specs/2026-10-08-web-app-utility-pages-addendum.md)

Icons are imported per-icon (`@phosphor-icons/react/BookOpen`) instead of from
the barrel, so the bundler never walks a re-export of ~1,500 icons.

## Project structure

```
apps/web/
├── src/
│   ├── components/       # UI primitives + feature components, most with a .test.tsx
│   ├── pages/            # Route components (Login, Signup, Dashboard, ComingSoon)
│   ├── lib/
│   │   ├── api-client.ts # fetch wrapper, ApiError, retryability
│   │   ├── auth-store.ts # Zustand persisted session
│   │   ├── session.ts    # signIn / signUp orchestration
│   │   ├── queries.ts    # TanStack Query hooks
│   │   └── validation.ts # Zod schemas + error flattening
│   ├── design/tokens.css # Tailwind 4 @theme tokens
│   ├── App.tsx           # Route tree
│   └── main.tsx
└── vite.config.ts        # Vite build/dev only
```
Tests run from the **root** `vitest.config.ts`, which declares two projects: a
`node` environment for the packages and `apps/api`, and a `jsdom` environment
for `apps/web`. `apps/web/vite.config.ts` is deliberately *not* the vitest
config — a per-app `test` block there would only ever apply to that one app.

## Running it

```bash
npm install          # from the repo root — this is a workspace
npm run dev --workspace @lpa/web
```

Typecheck and test also run from the repo root (`npm run typecheck`,
`npm test`); both cover every workspace, not just this app.

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `http://localhost:8080` | API origin. Read once in `api-client.ts`. Matches the API's own default (`LPA_API_PORT`). |
| `VITE_APP_NAME` | `NovaLearn` | Display name only. |

Copy `apps/web/.env.example` to `apps/web/.env` to override either.

## Notes for the next person

- **`GET /v1/learners/{id}/state` returns 404 for a learner with no evidence.**
  That's the normal first-run state, not a failure: `useLearnerStateQuery`
  folds the 404 into an empty state so the 404-vs-error decision lives in one
  place and the page can branch on `domains.length`.
- **`next-action` is a mutation, not a query.** It writes a server-side
  decision, so it fires only when the user asks for a recommendation — never on
  mount. Tests assert this.
- **Login is two requests.** `POST /v1/auth/login` returns no learner id, and
  every learner-scoped query needs one, so `signIn` follows up with
  `GET /v1/auth/me`. A failed `/me` clears the session rather than leaving a
  half-authenticated app behind.
- **Signup returns no session either**, so `signUp` creates the account and then
  signs in with the same credentials.

## Testing

Tests are colocated as `*.test.tsx` / `*.test.ts` next to the code they cover and
run under Vitest + Testing Library with jsdom. The dashboard's tests stub
`fetch` rather than mocking the query layer, so they exercise the real hooks —
including the 404-means-empty behaviour and the requirement that a failing
evidence feed degrades one card instead of the whole page.