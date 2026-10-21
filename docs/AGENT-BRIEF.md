# AGENT-BRIEF.md — shared brief for the parallel workers (read together with CLAUDE.md)

You are one of 10 workers improving the **academy assessor** of a personal, local learning platform (one learner, no sign-in,
no billing, Persian UI by default, 21 courses / 183 skills where skill = chapter). Each worker has its own git worktree and
branch and owns a distinct task. The owner is not watching: report facts with evidence, never guesses.

## Rules (they override your habits)
1. Read `CLAUDE.md` first (one component system in `apps/web/src/components/`, design tokens only, no new paid service or provider,
   tests offline with no keys, `npm run verify` is the gate). New UI components and pages need a colocated test.
2. **Setup in your worktree first:** `npm ci --prefer-offline --no-audit --no-fund` (about 1 minute). Run every command from the worktree root.
   Vitest is run from the root only (`npx vitest run <file>` or `--project web`). A full `npm run verify` takes about 1-2 minutes.
3. Commit small logical commits on YOUR branch. **Never push, never merge, never touch another worktree.** The orchestrator merges.
4. Your task is green only when `npm run verify` is green on your branch. If you cannot make it green, say so plainly; never narrow the command.
5. Do NOT edit: `.env`, `data/` (git-ignored; generated datasets, vectors, lessons), `packages/content/src/academy/courses/*.ts` (generated),
   `packages/content/src/academy/lab-skill-map.ts` (generated), the accounts backend, `COURSE-BUILD.md`, `PLATFORM-INTEGRATION.md`, or other workers' files.
6. **Shared hot files are append-only for you** (git merges them with the `union` driver, which keeps both sides' added lines):
   `apps/web/src/lib/i18n/en.ts`, `apps/web/src/lib/i18n/fa.ts` (add keys at the END of the object, both languages, same keys),
   `apps/web/src/lib/queries.ts` (add new hooks/types at the END of the file), `apps/web/src/App.tsx` (add one lazy import line and one route line),
   `apps/api/src/academy/routes.ts` (add your handler block next to the others and ONE import line). Never reformat or reorder anything in them.
   Prefix every new i18n key with your task prefix (given in your task) so keys never collide.
7. i18n: every user-visible string goes through `t()` with a key in BOTH `en.ts` and `fa.ts` (Persian is the default UI; the type system
   fails the build if a key exists in one only). Persian text must be natural Persian, never Finglish. Keep RTL in mind (logical classes: `ms-`/`me-`/`text-start`).
8. Determinism: the assessor core is deterministic and offline. No model calls in tests; fakes only. A model call in product code must degrade to a
   deterministic answer and say so (CLAUDE.md section 4). No paid services; no secrets in code.
9. `data/` is not in your worktree. If you need to READ course lessons or datasets, read them from the main checkout by absolute path
   `D:\Projects\learning-platform-AI\data\academy\<course>\...` (read-only).
10. Windows: write files with the Write/Edit tools; avoid shell heredocs with quotes/backticks (they get mangled). The repo checks out CRLF; keep each file's existing line endings.

## Where things are (verified)
- Skills = chapters: `packages/content/src/academy/skills.ts` (`ACADEMY_SKILLS`, `skillOfLesson`, `skillsOfExercise`); lab to skill map `lab-skill-map.ts`.
- Mastery model (Bayesian knowledge tracing with guess/slip, forgetting, spaced stability): `packages/content/src/academy/mastery.ts`
  (`applyEvidence`, `effectiveMastery`, `statusOf`, `reviewDueAt`; evidence kinds: quiz{correct,sure}, lab{passed,hints,solution_viewed}, explain{score}, teacher_confusion, lesson_completed).
- Prerequisite graph, tracks, learner profile, study order: `graph.ts`. Adaptive placement test: `placement.ts`. Planner (today plan, roadmap): `planner.ts`.
- API services (all learner-scoped under `/v1/learners/{id}/academy/...`): `apps/api/src/academy/{mastery-service,placement-service,plan-service,report-service,teacher,routes}.ts`;
  personal store (persisted by the file snapshot; arrays only) `apps/api/src/coach/store.ts`. Exercise runs: `apps/api/src/coach/{practice,routes}.ts`.
- Web: pages in `apps/web/src/pages/`, components in `apps/web/src/components/`, data hooks in `apps/web/src/lib/queries.ts`.
- Measured facts you may rely on: placement simulation 86-92% fully placed; 8 quiz items separate knowers from guessers (96% detected, 0.3% false alarms), 4 items do not;
  the question bank was repaired (correct option is the longest in 35.6% of items, chance 25%). Full status: `docs/assessment-validation.md`.

## Your final message (and nothing else)
Branch name; the commit list (hash + subject); the last lines of `npm run verify` (files/tests passed); what you could not finish or verify; anything the
orchestrator must do while merging (for example a conflict you expect). No claims without evidence.
