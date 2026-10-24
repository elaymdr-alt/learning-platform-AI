# Lab (exercise) task for WorkBuddy — new courses

Labs are hands-on coding exercises that run on the owner's machine against real tests. This task: write labs for the new
courses `smol-course`, `web-dev-for-beginners`, `fullstack-open`, `langgraph-langsmith`
(`github-copilot-pair-programming` has no runnable code: no labs for it).

## 0. Rules
- Work only in `D:\Projects\learning-platform-AI` (Windows, bash). Do not read or edit `.env`. No network, no paid service.
- You touch ONLY these files: `packages/content/src/exercises/labs-gap-a.ts` (the lab bank, worker "a") and
  `packages/content/src/academy/lab-links-a.ts` (the links). Never edit `lab-skill-map.ts` or the other lab files.
- Another session (Claude Code) writes the lessons of these courses and registers each finished course in the catalog.
  Make labs only for a course that already has a commit `content(academy): <course> ...` in `git log`. Skip the others and
  say so in the report. Do not edit `catalog.ts`, `graph.ts`, `learning-path.ts`, `scripts/academy/*`.
- Commit once per course: `git add` only your two files, message `content(labs): <course> labs (<N> labs), checked`.
  Never push. Commit only when `npm run verify` is green (run it from `D:/Projects/learning-platform-AI`, capital `D:`).

## 1. Read first (10 minutes, then write)
1. `packages/content/src/exercises/types.ts` — the `Exercise` shape and the three languages (`python`, `typescript`, `html`).
2. Two or three entries of `labs-backend.ts`, `labs-ai.ts` and `labs-web.ts` — house style: Persian description, hints,
   a reference solution, tests that fail on the starter and pass on the solution.
3. `packages/content/src/academy/lab-links.ts` and one real entry of `lab-skill-map.ts`: a link says which academy
   chapter (`skill_id` there = chapter id such as `smol-course-c2`, taken from `data/academy/<course>/syllabus.json`) the lab trains.
4. `packages/content/src/exercises/exercises.test.ts` — an exercise `skill_id` must be a real skill of a pack in
   `packs.ts`, and `domain_slug` must be that pack's domain. Pick the closest existing skill; do NOT add packs or skills.
5. `apps/api/src/coach/node-runner.ts` — how code runs (Python stdlib only; TypeScript on Node 24 with types stripped, the
   learner `export`s what the tests read through `sol`; HTML is checked as text).

## 2. What a lab is
One lab = one `Exercise` object in `GAP_LABS_A` plus one link in `LAB_LINKS_A`.
- `id`: `lab-<course>-<topic>` (unique). `track: 'lab'`, `course: '<course id>'`, `level` 1-4, `language` as needed.
- `title`, `description`, `concept`, `hints` (2-3): Persian. Code, identifiers and tests stay in the code language.
- `starter` fails at least one test; `solution` passes all tests. Each test has a Persian `name`.
- Link: `{exercise_id, skill_id: '<chapter id>', extra_skill_ids: [], course, method: 'manual', confidence: 0.9, reason: '<one English sentence naming the lesson it trains>'}`.
- One lab trains one idea taught in the lesson of that chapter. Read the chapter's lessons in
  `data/academy/<course>/lessons/*.json` before writing, and use only what they teach.

## 3. What is runnable (this decides the labs)
Libraries are not installed: no `torch`, `transformers`, `langgraph`, `react`, `express`, no browser. So labs are
small pure-code exercises of the idea, never "call the library":
- `smol-course` (Python, about 4-6 labs): chat-template formatting of a message list, building a loss mask, a
  preference-pair dataset record, a tiny metric (accuracy / exact match), a data-cleaning step. Python stdlib only.
- `langgraph-langsmith` (Python, about 8-10 labs): implement a miniature state graph (nodes, edges, conditional edges, reducer for
  state keys, a checkpoint dict, an interrupt flag) in plain Python; a trace/span tree builder; a dataset-and-evaluator
  loop (run function over examples, aggregate scores); a pairwise comparison. The tests exercise the learner's mini-implementation.
- `web-dev-for-beginners` (HTML and TypeScript, about 8-10 labs): semantic HTML page checked as text, a form with labels,
  pure functions for data types / decisions / loops, a typing-game scorer, a collision check (rectangles), a state
  object updater for the bank app, a fetch-result parser (no real fetch: pass in a fake response object).
- `fullstack-open` (TypeScript on Node, about 10-12 labs): a reducer (Redux style) with actions, a pure Express-style
  route handler `(req, res)` tested with fake req/res objects, input validation, a JWT-less token check helper, a
  GraphQL-like resolver map over in-memory data, a TypeScript generic helper, a CI step planner. No real servers.
Aim: about 1 lab per chapter, mixed levels 1-4, none that needs the network or a package.

## 4. Check each lab before committing
1. `npx tsx scripts/check-exercises.mts` — every solution passes, every starter fails (needs the local Python). The
   output must end `0 problem(s)` for your labs.
2. `npm run verify` green.
3. Do not put a double-quote problem in test strings: if a test needs quotes, use backticks in the TypeScript file.

## 5. Report (docs/workbuddy/PROGRESS.md, one short section per course)
Course | labs | chapters covered | commit | check-exercises | verify. Say which courses you skipped (not yet committed).
