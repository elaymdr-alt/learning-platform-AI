# PROJECT-CONTROL.md — control file for the remaining work

> **برای صاحب پروژه (فارسی):** این فایل «پیشخوان کنترل» است. Cline بعد از هر میکروتسک همین‌جا وضعیت را
> علامت می‌زند و commit می‌کند. متن پرامپت‌های اجرایی در `CLINE-TASKS.md` است. اگر Cline متوقف شد،
> بخش «BLOCKED / NEEDS OWNER» را ببینید. هر commit با شناسه‌ی تسک شروع می‌شود، مثلاً `[E3.2]`، پس با
> `git log --oneline` پیشرفت را می‌بینید.

**Audience: Cline** (or any coding agent). You execute micro-tasks one by one. This file is your
single source of truth about *what is done*, *what is next*, and *how to behave*.

Last updated by a human: 2026-10-13 (baseline: commit `858e061`, `npm run verify` green, 71 files / 606 tests).

---

## 1. How to work (the loop)

1. Read this file fully, then `CLAUDE.md` (project rules — they override anything here).
2. Pick the **first row** in §5 whose status is `TODO` and whose `needs` are all `DONE`.
3. Open `CLINE-TASKS.md`, find the section with the same ID, and do **exactly** that micro-task. Nothing more.
4. Run the **gate** (§3). It must be green.
5. Update this file (§4 "Close-out protocol"), commit, then go to step 2.
6. **Stop** (do nothing further, write a short final message) when any of these is true:
   - no `TODO` row is left whose needs are `DONE`;
   - you hit a **stop condition** (§6);
   - the same task failed the gate twice after honest fixes (mark it `BLOCKED`, §4.3).

Never batch two tasks into one commit. Never start a task whose `needs` are not `DONE`.

## 2. Facts you must know (verified on this machine)

- Repo: npm workspaces monorepo, Windows 11, Node 24, TypeScript strict. Shell is Git Bash/PowerShell.
- **Run everything from the repository root** (`D:\Projects\learning-platform-AI`). Vitest has ONE config at
  the root with two projects: `node` (backend `*.test.ts`) and `web` (jsdom, `apps/web/**`).
  Running vitest inside `apps/web` fails with `document is not defined`.
- Single web test file: `npx vitest run --project web apps/web/src/path/File.test.tsx`
  Backend: `npx vitest run --project node packages/x/src/file.test.ts`
- Typecheck: `npx tsc --noEmit`. **The gate is `npm run verify`** (typecheck + all tests).
- Frontend = Vite + React 19 + Tailwind 4 + TanStack Query + zustand + react-router 7.
  Hand-written components in `apps/web/src/components/` (Button, Card, Badge, Tabs, Table, Switch,
  Spinner, EmptyState, ErrorBanner, TextField, Avatar, Separator, StatsRow, MasteryCard, MasteryChart,
  NextActionCard, RecentEvidenceList, LanguageSwitcher). Every component has a colocated `*.test.tsx`.
- **Design rules (CLAUDE.md §1–2):** no shadcn/base-ui/cva/cn; no raw hex or px in components; use
  Tailwind utilities generated from `apps/web/src/design/tokens.css` (`bg-card`, `text-muted-foreground`,
  `font-heading`, `p-5`…). Gold (`text-accent`) is ONE accent per screen. Use logical utilities
  (`ms-`, `pe-`, `start-`, `text-start`), never `left/right/ml/mr/pl/pr/text-left/text-right`.
- **i18n (mandatory for every visible string):** `apps/web/src/lib/i18n/en.ts` is the key catalogue,
  `fa.ts` must define the same keys (tsc fails otherwise). Use `const { t, rich, label, dateLocale } = useI18n()`.
  Numerals stay Latin (0-9) in Persian. Server enum labels live in `lib/i18n/labels.ts` (`label('domain', slug)`).
  Sign-in/sign-up pages stay English-only. `apps/web/src/pages/persian.test.tsx` renders pages in Persian and
  fails if a complete English catalogue sentence leaks: **add every new page there**.
- API client: `apiFetch<T>(path, init)` in `apps/web/src/lib/api-client.ts` (adds the bearer token, throws
  `ApiError` with `status/code/message/retryable`). Server-state hooks live in `apps/web/src/lib/queries.ts`;
  `currentLearnerId()` there returns the signed-in learner. Query keys: `['learner-state', id]`, `['recent-evidence', id]`.
- Backend routes (`apps/api/src/app.ts`): `GET /v1/domains`; `GET /v1/learners/{id}/state|evidence|plan|reviews|session-plan`;
  `POST /v1/learners/{id}/enroll|evidence|next-action|next-step`; `POST /v1/learners/{id}/activities/{activityId}/answer`.
  `next-step` returns `{decision, activity, presentation, context?}`; presentation `kind` is
  `explanation | worked_example | question | unavailable` (types in `packages/learning-flow/src/presentation.ts`).
  A question is answered with `{response: string}`; **material activities (explanation/worked_example) cannot be
  answered** — the learner reads, then you call `next-step` again.
- Content: `packages/content/src/`. Hand-written courses use the builder in `authoring.ts`
  (`defineCourse`, `sa()`, `mc()`); templates: `courses/ai.ts`. Machine drafts live in `generated/` and are
  superseded by any pack in `courses/` (see `packs.ts`). Check content with `npx tsx scripts/check-content.mts [slug]`.
- **Deterministic scorer rules (matter when writing questions):** it compares *words*: lower-case, punctuation
  stripped, words of one letter and the stop words `the a an of to and or is it that this in on for with as be by`
  ignored; a response is *correct* at ≥ 0.85 overlap. So an expected answer must be 1–4 distinctive words, never a
  single letter/digit (`5` is dropped — write `five` or `50`), never code-only text (`->`, `x[0]`); and a
  multiple-choice distractor must not contain all of the correct answer's words.
- Model access: a local **9router** (OpenAI-compatible) at `http://localhost:20128/v1`, combo `learning`, free models.
  Config is in the git-ignored `.env` (never print or commit its key). Start it if needed:
  `9router -n -H 127.0.0.1 --skip-update` (keep the terminal open). Approval artefact: `config/approvals.json`
  (git-ignored). Tests must NEVER call the network or need a key (CLAUDE.md §4).
- Windows pitfalls: write files with your editor tool, not with shell heredocs containing quotes/backticks;
  long-running commands go in the background; line endings are normalised by git (ignore CRLF warnings).

## 3. The gate (must be green before every commit)

```
npm run verify
```
Expect: `Test Files … passed`, `Tests … passed`, no `error TS`. Also, for UI tasks: `cd apps/web && npx vite build`
must succeed (run it from `apps/web`, it is the only command that is). If a task changes content, also run
`npx tsx scripts/check-content.mts` (must print `0 problem(s)`).
Never narrow the command to the part that passes. If you cannot make it green, say so (BLOCKED).

## 4. Close-out protocol (after EVERY task)

4.1 **Update this file** (it is part of the same commit):
   - in §5 change the task's status `TODO` → `DONE` and fill the `date` column (YYYY-MM-DD);
   - append one line to §7 (Progress log): `date | task id | one-sentence result | tests: N files / M tests`;
   - refresh the test counts in `CLAUDE.md` §5 if `npm run verify` shows different numbers
     (`<N> files / <M> tests`; the web-only counts come from `npx vitest run --project web`).
4.2 **Commit** (never push, never amend, never `--no-verify`):
```
git add -A
git status --short            # confirm: no .env, no config/approvals.json, no *.log, no dist/
git commit -m "[E3.2] short imperative summary

Optional body: what and why, in 1-4 lines.

Co-Authored-By: Cline <noreply@cline.bot>"
```
   The subject MUST start with the task id in square brackets. One task = one commit.
4.3 **If blocked** (gate red twice, missing information, an owner decision is needed): do NOT commit broken code.
   `git restore .` and delete new untracked files you created for this task (`git clean -fd` only for those paths),
   set the row to `BLOCKED`, add a line to §6 "BLOCKED / NEEDS OWNER" explaining exactly what is needed, commit
   only this file with message `[CONTROL] block E3.2: <reason>`, then continue with the next unblocked task
   (or stop if none).

## 5. Task table (order = execution order)

Status: `TODO` | `DONE` | `BLOCKED` | `OWNER` (needs an owner decision; skip until decided).

| ID | Epic | Task | needs | status | date |
|---|---|---|---|---|---|
| E1.1 | API layer | Types + `useDomainsQuery` | — | DONE | 2026-10-13 |
| E1.2 | API layer | `useEnrollMutation` | E1.1 | DONE | 2026-10-13 |
| E1.3 | API layer | `usePlanQuery` | E1.1 | DONE | 2026-10-13 |
| E1.4 | API layer | `useNextStepMutation` | E1.1 | DONE | 2026-10-13 |
| E1.5 | API layer | `useSubmitAnswerMutation` | E1.4 | DONE | 2026-10-13 |
| E2.1 | Explore | i18n keys for Explore | E1.1 | DONE | 2026-10-13 |
| E2.2 | Explore | `DomainCard` component | E2.1 | DONE | 2026-10-13 |
| E2.3 | Explore | `ExplorePage` + route | E2.2, E1.2 | DONE | 2026-10-13 |
| E2.4 | Explore | Persian coverage test for Explore | E2.3 | DONE | 2026-10-13 |
| E3.1 | Learn | i18n keys for the learning session | E1.5 | DONE | |
| E3.2 | Learn | `ExplanationView` + `WorkedExampleView` | E3.1 | DONE | |
| E3.3 | Learn | `QuestionView` | E3.1 | DONE | |
| E3.4 | Learn | `FeedbackPanel` | E3.1 | DONE | |
| E3.5 | Learn | `LearnPage` state machine + route | E3.2, E3.3, E3.4 | DONE | |
| E3.6 | Learn | Entry points from dashboard and Explore | E3.5, E2.3 | DONE | |
| E3.7 | Learn | Persian coverage + full-cycle test | E3.6 | DONE | |
| E4.1 | Placement | Placement mode banner in `LearnPage` | E3.5 | DONE | |
| E4.2 | Placement | `PlacementSummary` | E4.1 | DONE | |
| E4.3 | Placement | Placement tests (en + fa) | E4.2 | DONE | |
| E5.1 | Journal | Backend `GET /v1/learners/{id}/decisions` | — | DONE | |
| E5.2 | Journal | `useJournalQuery` | E5.1 | DONE | |
| E5.3 | Journal | i18n keys for Progress/Journal | E5.2 | DONE | |
| E5.4 | Journal | `JournalTimeline` component | E5.3 | DONE | |
| E5.5 | Journal | `ProgressPage` replaces the coming-soon route | E5.4 | DONE | |
| E5.6 | Journal | Persian coverage for Progress | E5.5 | DONE | |
| E6.1 | AI mentor | Backend `explain` service (gateway + deterministic fallback) | — | DONE | |
| E6.2 | AI mentor | Backend route `POST …/activities/{id}/explain` | E6.1 | DONE | |
| E6.3 | AI mentor | Web hook + "Explain this" in `FeedbackPanel` | E6.2, E3.4 | DONE | |
| E6.4 | AI mentor | Docs: ADR-0012 mentor guardrails | E6.3 | DONE | |
| E7.1 | Content | Persian content design note (scorer + tokeniser) | — | OWNER | |
| E7.2 | Content | Hand-write `programming-and-algorithms` | — | DONE | |
| E7.3 | Content | Hand-write `data-science` | — | DONE | |
| E7.4 | Content | Hand-write `git-and-github` | — | DONE | |
| E7.5 | Content | Hand-write `software-architecture` | — | TODO | |
| E7.6 | Content | Hand-write `system-design` | — | TODO | |
| E7.7 | Content | Hand-write `databases` | — | DONE | |
| E7.8 | Content | Hand-write `backend-and-api` | — | TODO | |
| E7.9 | Content | Hand-write `web-development` | — | DONE | |
| E7.10 | Content | Hand-write `frontend` | — | TODO | |
| E7.11 | Content | Hand-write `data-engineering` | — | TODO | |
| E7.12 | Content | Hand-write `linux` | — | TODO | |
| E7.13 | Content | Hand-write `networking` | — | TODO | |
| E7.14 | Content | Hand-write `cybersecurity` | — | TODO | |
| E7.15 | Content | Hand-write `devops` | — | TODO | |
| E7.16 | Content | Hand-write `docker-and-kubernetes` | — | TODO | |
| E7.17 | Content | Hand-write `cloud-computing` | — | TODO | |
| E7.18 | Content | Hand-write `problem-solving` | — | TODO | |
| E7.19 | Content | Hand-write `critical-thinking` | — | TODO | |
| E7.20 | Content | Hand-write `research-and-learning-skills` | — | TODO | |
| E7.21 | Content | Hand-write `research-and-paper-reading` | — | TODO | |
| E7.22 | Content | Hand-write `technical-english` | — | TODO | |
| E7.23 | Content | Hand-write `productivity-and-time-management` | — | TODO | |
| E7.24 | Content | Hand-write `communication-skills` | — | TODO | |
| E7.25 | Content | Hand-write `business-and-entrepreneurship` | — | TODO | |
| E7.26 | Content | Hand-write `financial-literacy` | — | TODO | |
| E8.1 | Hardening | `Card.tsx` off-token colours → tokens | — | DONE | |
| E8.2 | Hardening | In-process rate limit on `/v1/auth/*` | — | DONE | |
| E8.3 | Hardening | CI: add web build step | — | DONE | |
| E8.4 | Hardening | Route-level code splitting + auth-store import fix | — | DONE | |
| E8.5 | Hardening | One icon library | — | DONE | |
| E8.6 | Hardening | Root cleanup: specs and old reports | — | DONE | |
| E8.7 | Hardening | Refresh `docs/phase-status.md` | E6.4 | DONE | |
| E9.1 | Guardian | Worker job: missed-learning detection (records only) | E5.1 | DONE | |
| E9.2 | Guardian | Notification delivery (email) | E9.1 | CANCELLED | |

## 6. BLOCKED / NEEDS OWNER

Open decisions (do not decide these yourself — skip the task, keep going):

- **E7.1 Persian content.** The deterministic scorer's `normalise()` strips every non-ASCII letter, so a
  Persian answer cannot be scored. Translating lessons is easy; scoring Persian answers needs a Unicode-aware,
  *versioned* scoring formula (`scoring@2`) and a decision on whether questions are bilingual. Owner decides.
- **E9.2 Email/notifications.** Any email provider is a paid, secret-bearing dependency → needs
  `technology-decisions.ts` entry + ADR + owner approval (CLAUDE.md §3). Not before the owner approves.
- Free-tier model privacy: free models may retain prompts. Until the owner restricts the 9router combo to
  non-retaining models, **never send real learner personal data** to a model (E6 sends only course text and the
  learner's short answer; no name, no email, no ids).

(append new blockers below as `- **Exx.y** reason — date`)

## 7. Progress log (append-only, newest at the bottom)

| date | task | result | tests |
|---|---|---|---|
| 2026-10-13 | baseline | content for 34 domains (9 hand-written), bilingual UI, model gateway; handoff to Cline | 71 files / 606 tests |
| 2026-10-13 | E1.1 | `DomainSummary` و هوک `useDomainsQuery` به `queries.ts` اضافه شد؛ فایل تست `queries.test.tsx` با دو تست (مسیر موفق و خطای 500) ساخته شد | 72 files / 608 tests |
| 2026-10-13 | E1.2 | هوک `useEnrollMutation` به همراه interfaceهای آینهٔ `DomainPlan`/`PlanUnit`/`PrerequisiteStatus` و `EnrollInput` اضافه شد؛ دو تست (POST/body/URL/ invalidate کردن‌ها و برگشت طرح) افزوده شد | 72 files / 610 tests |
| 2026-10-13 | E1.3 | هوک `usePlanQuery` اضافه شد (گیت فعال بودن با slug، ۴۰۴ = «عضو نشده‌ای» با plan=null، خطاهای دیگر دوباره throw می‌شوند)؛ ۴ تست افزوده شد | 72 files / 614 tests |
| 2026-10-13 | E1.4 | تایپ‌های آینهٔ `ActivityContext`/`ActivityPresentation`/`StartedActivity`/`NextStepResult` و هوک `useNextStepMutation` اضافه شد؛ دو تست (چرخش کامل سوال و policy_hold) افزوده شد | 72 files / 616 tests |
| 2026-10-13 | E1.5 | تایپ‌های `AnswerFeedback`/`SkillMovement`/`AnswerResult` و هوک `useSubmitAnswerMutation` (با URL-encode کردن شناسهٔ فعالیت) اضافه شد؛ ۳ تست (encode/body/ invalidateها، حذف duration_seconds و خطای 400) افزوده شد | 72 files / 619 tests |
| 2026-10-13 | E2.1 | کلیدهای i18n صفحهٔ کاوش (`explore.*` — ۱۰ کلید) به `en.ts` و `fa.ts` اضافه شد؛ تعداد تست‌ها تغییری نکرد، `vite build` سبز است | 72 files / 619 tests |
| 2026-10-13 | E2.2 | کامپوننت `DomainCard` (نام ترجمه‌شده، badge «Enrolled»، دکمهٔ شروع یا لینک «Continue»)، همراه با ۵ تست (EN/FA، badge، button vs link، onEnroll، حذف دکمه در حین حواله) اضافه شد؛ `npm run verify` ۳۹ فایل / ۲۴۰ تست، `vite build` سبز است | 72 files / 619 tests |
| 2026-10-13 | E2.3 | صفحهٔ `ExplorePage` (h1، جست‌وجوی ترجمه‌شده، شمارش، ثبت‌نام → لینک Continue، مدیریت خطا/خالی/لودینگ) + روت `/app/explore` در `App.tsx` با ۵ تست؛ هاردکدهای EN در `DomainCard`/`Button` به i18n رفت؛ `App.test` و `persian.test` به‌روز شد | 74 files / 630 tests |
| 2026-10-13 | E2.4 | پوشش فارسی Explore در `persian.test.tsx` (نام‌ها، شمارش با اعداد لاتین، جست‌وجو، دکمه‌ها) + تست روت در `App.test.tsx`؛ بخشی از همان کامیت E2.3 | 74 files / 630 tests |
| 2026-10-13 | E3.1 | کلیدهای i18n جلسهٔ یادگیری (`learn.*` — ۲۹ کلید) به `en.ts` و `fa.ts` اضافه شد؛ تعداد تست‌ها تغییری نکرد | 74 files / 630 tests |
| 2026-10-13 | E3.2 | ویوهای فقط‌خواندنی `ExplanationView` و `WorkedExampleView` با ۲ تست (متن/نقطه‌ها، مثال/توضیح) اضافه شد؛ `npm run verify` ۷۵ فایل / ۶۳۲ تست، `vite build` سبز است | 75 files / 632 tests |

## 8. Definition of done (every task)

- Acceptance criteria in the task are met and tested (a test that would fail without your change).
- `npm run verify` green; `vite build` green for UI tasks; `check-content` clean for content tasks.
- No new dependency unless the task says so. No `any` casts to silence types. No `TODO` comments left behind.
- Every visible string exists in `en.ts` and `fa.ts`. No raw hex/px, no physical left/right utilities.
- This file updated and committed together with the work (§4).

| 2026-10-14 | stabilise | Cline left HEAD red (UTF-16 i18n files with corrupted Persian, emptied FeedbackPanel, off-plan components); restored UTF-8 catalogues + 25 keys, removed ProblemView/ProgressPanel/FeedbackPanel/REMAINING-TASKS.md; E3.1-E3.2 reopened | 76 files / 634 tests |
