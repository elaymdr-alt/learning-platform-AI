# WorkBuddy: build the mirrored courses (read this, then work until all of them are committed)

You build academy courses that are the same course as the upstream one: same modules, same order, written in Persian from
the upstream text, with your own model. This repository has no key for you and none is needed.

Remaining courses, in this order (`docs/workbuddy/PROGRESS.md` says which are done and where the current one stands):
`ai-for-beginners`, `deep-rl`, `rust-book`. Each has a short task file in `docs/workbuddy/courses/`.
Do not build `mcp-for-beginners` or `deep-learning-d2l`.

## Work without stopping
- Go through the courses one after another and through every lesson of a course in one run. Do not ask questions, do not
  pause between lessons or courses, do not write a report until the end.
- Your work is safe if the session ends: lesson files live in the git-ignored `data/academy/<c>/lessons/`, and
  `check-lessons` lists what is still missing. A new session just runs it and continues.
- Commit **once per course**, when it is complete. Do not commit progress notes per lesson or per chapter.
  Update `PROGRESS.md` only in the course commit (or, if you must stop, in one final note commit).

## Hard rules
1. No model API calls from scripts, no network calls, no keys. Never run `write-lessons-beat.mts`, `translate-*`,
   `generate-*`, or `make-syllabus.mts` without `--skeleton`. Do not read or edit `.env`.
2. Lesson format and quality rules: `COURSE-BUILD.md` sections 0, 3, 4, 5 (and 7 for the genai-apps layout). `CLAUDE.md` sections 3-6 apply.
3. Work in `D:\Projects\learning-platform-AI` on `main`. Never push. Never commit `data/`.
4. `npm run verify` must be green before every commit. Never narrow the command.
5. Add only your own files to git (`git add <files>`, never `-A`). Other sessions have uncommitted work in the tree
   (audio upload, `apps/api`, `apps/web`); do not touch or commit it.
6. Do not change quality thresholds (words per lesson, quiz rules, Persian ratio, real source urls) and do not weaken or delete tests.
   If a test fails only because this course was added (a hard-coded count or order), update that test exactly and say so in the commit message.
7. Do not touch `PENDING_PLACEMENT` or the track of `security-101` (the owner decides).
8. If an obstacle concerns only the structure of mirrored courses (chapter or lesson counts, number of sources), pick the
   smallest fix that keeps the upstream layout, apply it to mirror courses only, in its own commit with the reason.
9. Windows: write files with the Write/Edit tools; avoid shell heredocs with quotes or backticks.

Stop and report only if: `verify` is red and cannot be fixed without breaking rule 6, or the build/validate step tries to call a model.

## Steps for one course `<c>`
0. If `packages/content/src/academy/courses/<c>.ts` is committed, the course is done: next one.
1. Skeleton: `npx tsx scripts/academy/make-syllabus.mts <c> --skeleton` (skip if `data/academy/<c>/syllabus.json` exists).
   Keep structure, ids and `chunk_ids`. Replace every `TODO-FA`: chapter `title`/`summary` (one sentence), lesson `title`
   (a technical term once in English in parentheses) and `objective` (one sentence). Leave `queries` as `[]`.
2. For each lesson with no file yet: `npx tsx scripts/academy/show-lesson-sources.mts <c> <lesson-id>`, then write
   `data/academy/<c>/lessons/<lesson-id>.json` (format: `COURSE-BUILD.md` section 3C: `id, title, objective, minutes,
   sections[{heading, paragraphs[], bullets[]?, code{language, code}?}], key_points[4-6], pitfalls[3-4 with fixes], pro_tip,
   sources[{title, url}] (urls copied exactly from the passages), quiz[4]`).
   - Write only from the printed passages; code and commands exactly as given; fluent Persian, never Finglish.
   - 4-5 sections, **target 900-1200 words**. Use all of the passage: the example, the code walk-through, the compiler
     error and why. Below 700 words means you left material out: add it before moving on.
   - Quiz: 4 scenario questions, 4 distinct options of similar length, `answer_index` spread over 0-3 across the course.
3. `npx tsx scripts/academy/check-lessons.mts <c>` until its last line says OK.
4. `npx tsx scripts/academy/build-course.mts <c>`, then `npx tsx scripts/academy/validate.mts <c>` (`all checks passed`).
5. Register: the course's block from `data/pending/catalog-new-courses.patch` into `catalog.ts`; its track and edge as the task file says.
6. `npm run verify` green, then commit:
   `git add packages/content/src/academy/courses/<c>.ts packages/content/src/academy/courses/index.ts packages/content/src/academy/catalog.ts packages/content/src/academy/graph.ts docs/workbuddy/PROGRESS.md` (+ any test you had to update)
   `git commit -m "content(academy): <c> course mirrored from upstream (<N> chapters, <M> lessons), checked"`

## Final report (once, when all three are committed)
A table: course | chapters | lessons | commit | average words per lesson | check-lessons | validate | verify.
A course without a commit hash is not done; list unfinished ones with the exact error.
