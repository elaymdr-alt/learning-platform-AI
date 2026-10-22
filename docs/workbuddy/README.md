# WorkBuddy: build the mirrored courses (read this first, then follow it exactly)

You build academy courses that are **the same course as the upstream one**: same modules in the same order, written in
Persian from the upstream text. You write everything yourself with your own model (DeepSeek v4.1 free), like the courses
you built before. This repository has no key for you to use and none is needed.

## Hard rules
1. **No model API calls from scripts and no network calls.** Never run `write-lessons-beat.mts`, `translate-*`, `generate-*`,
   or `make-syllabus.mts` without `--skeleton`. Do not read or edit `.env`. Do not create keys or accounts.
2. Read `CLAUDE.md` (sections 3 to 6) and `COURSE-BUILD.md` (sections 0, 3, 4, 5, 7). The lesson format and quality rules there apply unchanged.
3. Work in the main checkout `D:\Projects\learning-platform-AI` (the datasets in `data/` live only there) and commit on `main`.
   Commit only the files named in step 6. Never push. Never touch `data/` in git.
4. `npm run verify` must be green after every course. If you cannot make it green, say so plainly. Never narrow the command.
5. One course at a time, finished completely (committed) before the next. Update `docs/workbuddy/PROGRESS.md` after each course.
6. Windows: write files with the Write/Edit tools. Avoid shell heredocs with quotes or backticks.

## The courses, in this order
Each has a task file with its own numbers and notes. Embeddings and datasets already exist; do not fetch or embed.

1. `docs/workbuddy/courses/missing-semester.md`
2. `docs/workbuddy/courses/security-101.md`
3. `docs/workbuddy/courses/data-science.md`
4. `docs/workbuddy/courses/kubernetes-hard-way.md`
5. `docs/workbuddy/courses/ai-for-beginners.md`
6. `docs/workbuddy/courses/deep-rl.md`
7. `docs/workbuddy/courses/rust-book.md`

Do not build `mcp-for-beginners` or `deep-learning-d2l` (not ready).

## The steps for ONE course (`<c>` = the course id)

**0. Skip check.** If `packages/content/src/academy/courses/<c>.ts` is already committed, the course is done: go to the next.

**1. Skeleton (no model).**
`npx tsx scripts/academy/make-syllabus.mts <c> --skeleton`
This writes `data/academy/<c>/syllabus.json` with the upstream structure and the exact source chunks of every lesson (`chunk_ids`).
Do not change the structure, ids or `chunk_ids`. Replace every `TODO-FA` with Persian: chapter `title` and `summary` (one sentence),
lesson `title` (a technical term once in English in parentheses) and `objective` (one sentence: what the learner can do afterwards).
Leave `queries` as `[]`. The task file says how many chapters and lessons to expect; they must match.

**2. Every lesson, in order.**
`npx tsx scripts/academy/show-lesson-sources.mts <c> <lesson-id>` prints the numbered source passages of that lesson. Write only from them.
Then create `data/academy/<c>/lessons/<lesson-id>.json` in the format of `COURSE-BUILD.md` section 3C:
`id, title, objective, minutes, sections[{heading, paragraphs[], bullets[]?, code{language, code}?}], key_points[4-6], pitfalls[3-4 with fixes], pro_tip, sources[{title, url}], quiz[4]`.
- Fluent natural Persian; a technical term once in English in parentheses; never Finglish.
- 4 or 5 sections, 900 to 1400 words of continuous prose (if the source is very short, at least 550). Order: why it matters, mental model, details, a real example, an advanced note.
- Code and commands exactly as in the passages, with the real `language`. No fact, number or API that is not in the passages.
- `sources`: 2 to 5 entries with different urls, each url copied exactly from the printed passages.
- Quiz: 4 scenario questions testing understanding; 4 distinct options of similar length (wrong options are plausible misconceptions); spread `answer_index` over 0 to 3 across the whole course.
- Valid UTF-8 JSON only.
Do not stop until every lesson in the syllabus has its file. If you run out of room, finish the current lesson, stop, and say where to resume.

**3. Check.** `npx tsx scripts/academy/check-lessons.mts <c>` until its last line says OK. Fix the listed files; do not hide a problem.

**4. Build and validate.**
`npx tsx scripts/academy/build-course.mts <c>` then `npx tsx scripts/academy/validate.mts <c>` (must print `all checks passed`).
If either tries to call a model, stop and report.

**5. Register the course.**
- Add this course's entry to `packages/content/src/academy/catalog.ts`. The entries are in `data/pending/catalog-new-courses.patch`
  (take only this course's block). `catalog.ts` may contain only courses whose course file is built and committed.
- Add the course to `TRACKS` in `packages/content/src/academy/graph.ts` and, where the task file says so, an edge in `COURSE_EDGES`.
- `npm run verify` must be green. If a test hard-codes the number of courses or skills, update that test exactly (do not delete it).

**6. Commit.**
`git add packages/content/src/academy/courses/<c>.ts packages/content/src/academy/courses/index.ts packages/content/src/academy/catalog.ts packages/content/src/academy/graph.ts docs/workbuddy/PROGRESS.md` plus any test you had to update.
`git commit -m "content(academy): <c> course mirrored from upstream (<N> chapters, <M> lessons), checked"`

Then the next course.

## Report (at the end, or when you must stop)
A table: course | chapters | lessons | commit hash | check-lessons | validate | verify. List any unfinished course separately with the exact error.
A course without a commit hash is not done.
