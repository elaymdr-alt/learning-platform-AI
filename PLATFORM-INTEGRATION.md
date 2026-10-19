# PLATFORM-INTEGRATION.md — two work packages (instructions for an AI agent)

The owner will say: "read PLATFORM-INTEGRATION.md and do it". Do exactly what is written here.
Before anything, read `CLAUDE.md` in full: it overrides your habits. Key rules from it: personal LOCAL platform for one learner
(no sign-in, billing, e-mail, notifications — ever); ONE hand-written component system in `apps/web/src/components/`
(no shadcn, no new UI libs; every component gets a colocated `*.test.tsx`); design values only from `design-system/novalearn/MASTER.md`
tokens (no raw hex/px); no new AI provider or paid service (ADR-0011/0012: the tutor is model-assisted, never model-dependent, and says
so when it falls back); tests must pass offline with no keys. The gate is `npm run verify` (tsc + vitest) from the repo root.

## 0. Working rules
- Create and work on a branch: `git switch -c workbuddy-integration`. Commit small, logical commits there. Never push, never merge into main.
- A work package is done only when `npm run verify` is GREEN on your branch. Paste the final summary line of verify (files/tests passed) in your report. If it is red, say so plainly and fix it; never narrow the command.
- Do not touch: `.env`, `data/` contents (datasets/lessons are generated), `packages/content/src/academy/courses/*` (generated course files), the accounts backend.
- UI language is Persian (RTL) by default; all new user-visible strings go through the existing i18n files in both `fa` and `en`.
- Report facts only: counts, commit hashes, verify output. Never say "done" without evidence.

## PACKAGE 1 — One system, one teacher everywhere

### Goal
The 20 academy courses must feel like one coherent platform, and the AI teacher must be reachable from EVERY page: the learner can ask a question at any moment, like a personal mentor sitting next to them, and the answer is ALWAYS in Persian.

### 1.1 Understand what exists (read first, do not rewrite blindly)
- Web: `apps/web/src/App.tsx` (routes), `components/AppShell.tsx`, pages: `CoursesPage`, `SyllabusPage`, `AcademyLessonPage` (has an inline "ask" box with citations), `TutorPage`, `TodayPage`, `PracticePage`, `ExercisePage`, `DashboardPage`, `ProgressPage`.
- API: `apps/api/src/academy/routes.ts` + `retrieval.ts` (RAG over `data/academy/<course>/` using local Ollama bge-m3 vectors), `apps/api/src/coach/tutor.ts` + `routes.ts` (Socratic tutor, explain-back grader, deterministic fallback).
- Content: `packages/content/src/academy/` (catalog, generated courses), `packages/content/src/exercises/` (labs).
Write down for yourself how a lesson page, the tutor and the RAG ask endpoint currently fit together before changing anything.

### 1.2 Global teacher (the main deliverable)
Build a persistent "Ask the teacher" (از استاد بپرس) entry on every page, inside `AppShell`: a floating button (bottom-start, RTL-aware, keyboard accessible, with `aria-label`) that opens a side/bottom panel with the chat. Requirements:
1. **Context-aware.** The panel knows where the learner is: route, and when relevant the course id, lesson id/title, the exercise id (and the learner's current code if on an exercise page), the current quiz question. Send this context with each question. A learner on a lesson page asks "اینو ساده‌تر بگو" and the teacher knows what "this" is.
2. **Grounded (RAG).** Answers about course topics must be built from retrieved dataset passages of the relevant course (reuse `retrieval.ts`; when no course is in context, search the course(s) best matching the question). Show citations as links to the source URLs. If nothing relevant is retrieved, say so honestly instead of inventing.
3. **Always Persian.** The system prompt must force Persian replies (technical terms in English in parentheses once, never Finglish). Add a deterministic guard: if the model reply is mostly non-Persian, retry once with a stronger instruction; if it still fails, show a short Persian message saying the answer could not be produced instead of showing English text.
4. **Teacher behaviour.** Patient senior mentor: short answers (up to 150 words unless asked for more), asks one guiding question when the learner is stuck (Socratic) but gives the direct answer when the learner explicitly asks for it, links the concept to finance/trading analogies when natural (the learner has 7 years of finance experience). Never reveals a lab solution on the first ask; on an exercise page hints come progressively.
5. **Conversation memory.** Keep the last turns per learner+page in the existing local persistence (the learner is the fixed `lrn_local-owner`; use the existing snapshot mechanism, no new database). A "new conversation" button clears it.
6. **Quick actions** (click-first UX, the owner prefers clicking over typing): chips like «ساده‌تر توضیح بده»، «یک مثال بزن»، «سؤال امتحانی بپرس»، «اشتباه رایج چیست؟» that send a pre-written Persian question with the context.
7. **Failure modes.** When the model/provider is unavailable the panel must say so in Persian and still offer a deterministic answer from the lesson's own key_points/pitfalls (as the existing tutor does) — never a blank screen, never a swallowed error (see CLAUDE.md section 4).
8. Reuse and unify: `TutorPage` and the inline lesson ask box should use the same underlying chat component/endpoint instead of separate implementations. Remove duplication, keep behaviour.
9. Tests: unit tests for the component and for the API handler (context passing, Persian guard retry logic with a fake provider, citations present, fallback path). All offline.

### 1.3 Coherence across the platform
- Navigation: a clear main menu: امروز (Today) · دوره‌ها (Courses) · تمرین (Practice/labs) · پیشرفت (Progress) · استاد (Teacher). Remove dead or duplicate entries.
- Each lesson page links to: its labs (already supported through `labs` in the syllabus API), the next lesson, and the "ask the teacher" panel with this lesson pre-selected.
- Today page: a short, simple plan (continue the current lesson, one lab, one review) — not a wall of cards. Keep it minimal.
- Progress: completed lessons/labs per course visible on the courses page (progress bar per course).
- Consistency pass: loading/empty/error states, RTL alignment, mobile width (360 px), keyboard focus. Fix only what you find broken; do not redesign the design system.

## PACKAGE 2 — 80 new hands-on labs

### Goal
Add 80 NEW exercises (labs) in the same style as the existing ones in `packages/content/src/exercises/labs-*.ts` (read 3-4 of them fully first: description, concept, starter, tests, hints, solution). There are 36 exercises there now; do not modify them.

### 2.1 Distribution
4 labs per course x 20 courses = 80. Each lab belongs to one course (`course: '<course id>'`, `track: 'lab'`), with progressive difficulty: levels 2, 3, 4, 5 (one of each per course). The 20 course ids: ai-agents, llm-prompting, rag, ml-foundations, python, programming-foundations, dsa, git, html-css, javascript, typescript, react, ui-ux, fastapi, nodejs, sql, api-security, mobile, android-kotlin, system-design.
Each lab must teach a concept that really appears in that course's lessons (`data/academy/<course>/lessons/*.json` — read the lesson titles to align) and should be a small realistic task, not a toy trick.

### 2.2 What the runner can execute (hard limits)
`language` is `python` (stdlib only, runs on local Python), `typescript` (runs on Node; code must `export` what tests use as `sol`), or `html` (checked by tests). Nothing else runs. So:
- sql → Python with the stdlib `sqlite3` (in-memory DB): write queries/schema, tests assert results.
- git → Python simulation of the concept (a tiny commit graph, merge-base, three-way merge decision) — pure logic, no real git.
- android-kotlin / mobile → model the core ideas in TypeScript or Python (state reducers, navigation stack, lifecycle state machine, list diffing, data parsing) — no real Kotlin/React Native execution.
- system-design → Python/TypeScript implementations of building blocks (LRU cache, rate limiter, consistent hashing, retry with backoff).
- react → pure TypeScript logic of the concept (reducers, dependency comparison, state updates) or `html` where suitable.
- ui-ux → `html` labs (semantic structure, accessible forms, ARIA, responsive rules) checked by tests.
- ai-agents / llm-prompting / rag / ml-foundations → fake the model deterministically so labs run offline (tokenizer, chunker, cosine search, prompt template builder, tool-calling loop, precision/recall).
- api-security → Python: input validation, signature check with `hmac`, rate limit, injection-safe query building, header/CORS policy checks.

### 2.3 Quality bar (every lab)
- Persian title starting with «آزمایشگاه:», Persian `description` (clear task + exact function signature), Persian `concept` (the deeper idea), Persian `hints` (3 progressive hints), a `starter` that FAILS at least one test, a `solution` that passes ALL tests.
- 4-6 tests per lab, each with a Persian `name`, testing behaviour and edge cases (not only the happy path); deterministic, offline, fast (under 2 s).
- No reliance on randomness, time, network, files or environment. No third-party packages.
- `id` unique: `lab-<course>-<n>` (n = 2..5); `skill_id` and `domain_slug` must reuse values that already exist in the content packages (see how existing labs declare them and follow the rules in `exercises.test.ts`); do NOT invent a skill id that does not exist.
- Put them in new files `labs-<group>-3.ts` (e.g. `labs-ai-3.ts`, `labs-backend-3.ts`, `labs-web-3.ts`, `labs-core-3.ts`) and register them in `packages/content/src/exercises/index.ts`.

### 2.4 Proof (mandatory)
1. `npx tsx scripts/check-exercises.mts` must prove: every new solution passes all its tests AND every starter fails. Paste the summary lines.
2. `npm run verify` green.
3. Report: table course | the 4 lab ids | check-exercises result.
Commit per group of about 20 labs (e.g. "content(labs): 20 labs for the AI courses, proven").

## Order of work
1. Package 1 first (global teacher + coherence), `npm run verify` green, commits on the branch.
2. Then Package 2, check-exercises + verify green, commits.
3. Final report: branch name, commit list, verify summary, check-exercises summary, and a plain list of anything you could not finish or are unsure about. Do not merge.
