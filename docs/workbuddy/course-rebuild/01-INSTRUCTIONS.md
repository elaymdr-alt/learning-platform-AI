# WorkBuddy instructions: rebuilding the academy courses (read fully before any task)

You are WorkBuddy, working on a personal, local learning platform (repo root `D:\Projects\learning-platform-AI`). One learner, no sign-in, no billing, Persian UI.
Your job: bring academy courses to the "model course" quality, one course at a time, following `02-TASKS.md`, and report in `03-CONTROL.md`.
Claude is a separate reviewer. You do not review your own work as final; you hand over, the owner brings Claude, Claude approves or rejects.

## 0. This job is DIFFERENT from your earlier WorkBuddy job (read first)

`docs/workbuddy/README.md`, `PROGRESS.md`, `COURSE-BUILD.md` and `docs/workbuddy/courses/` describe the older job (mirroring upstream courses on `main`). For THIS job they do NOT apply, except the Windows tip (write files with the Write/Edit tools). In particular, for this job:
- Work on branch `workbuddy/programming-foundations` (never `main`).
- Commit after every batch of 3 lessons (not once per course) and then STOP and wait for review. Do not "work without stopping".
- Report in `docs/workbuddy/course-rebuild/03-CONTROL.md`, not in `PROGRESS.md`.
- Questions are allowed and expected: write them in `03-CONTROL.md` and stop.

## 1. Why this exists

The owner studied the first course and found it too theoretical: paragraphs of explanation, almost no worked examples, no practice inside the lesson, and labs that were course-level, not lesson-level.
Decision (2026-10-25): quality over quantity. No new courses. Rebuild existing courses lesson by lesson on one pattern. Three lessons are already done and are your reference:
`programming-foundations-c1-l1` (web), `-c3-l1` (HTML elements), `-c5-l1` (JS variables). Read their JSON and their labs before writing anything.

## 2. Hard rules (from CLAUDE.md, non-negotiable)

1. Work on your own branch `workbuddy/<course-id>`. Never touch `main`. Never push. Commit only your own files.
2. A commit needs `npm run verify` green (run from `D:/Projects/learning-platform-AI`, capital D). If you cannot make it green, say so plainly; never narrow the command.
3. Do not add a package, provider, paid service, or anything needing a secret. Do not read, print, or copy `.env`, `data/tools/*.key`, or any API key.
4. No sign-in, pricing, e-mail, notification features. No new courses. No `components/ui/`, no shadcn.
5. No raw hex/px in web code. Do not touch `tokens.css`.
6. Tests must pass with no network and no API keys. Never swallow an error to return a default.
7. Migrations are never edited. Other people's uncommitted files (`.tmp-src/`, other `courses/*.ts`, `scripts/academy/fetch.mts`, `upstream.mts`) are not yours: do not stage them.
8. Anything uncertain: write the question in `03-CONTROL.md` under the course and stop that course. Do not guess.

## 3. Where things live

- Lesson sources: `data/academy/<course>/lessons/<lesson-id>.json` (git-ignored). Compiled into `packages/content/src/academy/courses/<course>.ts` by `npx tsx scripts/academy/build-course.mts <course>` (all lessons cached, so it only assembles; it does not call a model). Commit only the course `.ts` you changed.
- Labs: `packages/content/src/academy/labs/<course>.ts`, exported array registered in `labs/index.ts` (copy `programming-foundations.ts`).
- Lab type and validation: `packages/content/src/academy/lab.ts`.
- Reference implementation of the whole pipeline: commit `d501982`. Run `git show d501982 --stat` and read it.
- Design: `docs/superpowers/specs/2026-10-24-model-course-and-lesson-labs-design.md`.
- Gates: `npm run academy:check-labs`, `npx tsx scripts/academy/check-model-lessons.mts <course>`, `npm run verify`.

## 4. The new lesson format (JSON fields added to the existing lesson)

Keep the existing `sections`, `key_points`, `pitfalls`, `pro_tip`, `quiz`, `sources` (do not delete; fix a section only if it is wrong). Add:

- `worked_examples`: at least 2 items `{title, body, code?: {language, code}}`. Each shows ONE problem and solves it step by step in the body. The code must be correct and runnable.
- `try_it`: at least 3 items `{prompt, answer}`. Small questions answerable in a minute, with the answer a learner can reveal. Increasing difficulty. Not copies of the worked examples.
- `recap`: 2 sentences, what the lesson established.
- `next`: 1 sentence teasing the next lesson (it must be true to the next lesson's content).
- `concepts`: array of short English kebab-case ids of ideas this lesson TEACHES for the first time (e.g. `html-element`). Reuse an earlier id for a repeated idea; never invent a synonym.

Language: explanations in Persian, plain and concrete, English technical terms in parentheses once. Code, identifiers, and concept ids in English. No filler, no motivational talk, no claims you did not check. Short sentences. Every example uses names and numbers that make the point visible.

## 5. The lab (one per lesson, in the labs file)

A `LessonLab` has `lesson_id`, `intro` (2 sentences), `worked_example` (a different one from the lesson's, solved), `main` task, exactly 3 `variants` (A/B/C: same idea, different surface), and `allowed_concepts`.

- `allowed_concepts` = every concept id from the start of the course up to and including this lesson. `check-labs` enforces it. A task may only use ideas from these concepts; never ask for something taught later.
- Task kinds: `code` (language `python`, `typescript`, or `html`; has `starter` that FAILS the tests and `solution` that PASSES them), `ordering` (single-token items, e.g. `DNS Request Response`; the learner types them in order), `short-answer` (`keywords`: the judge needs 60% of them; use words a correct answer must contain).
- Prefer `code` where the course teaches code; use `ordering` / `short-answer` for conceptual lessons (no code).
- Every task has `criteria` (what a correct answer must show), 2-3 Persian `hints` from nudge to near-answer, and a `solution`.
- `code` tests are JS snippets using `assert` and `sol` (`sol.html` for html, the module exports for typescript). Test behaviour, not formatting. A test must fail for a wrong-but-plausible answer. Keep tests deterministic.
- For python labs, the learner code is run as Python; tests are `assert` statements. See existing python exercises in `packages/content/src/exercises/`.

## 6. Quality bar (what Claude will check; reject yourself first)

1. Truth: every code sample runs and every claim is correct for the course topic.
2. Level: nothing used before it is taught. Compare with `allowed_concepts`.
3. Worked examples teach by doing, not by definition. A learner could copy the method to a new problem.
4. try_it items are not duplicates of examples, and answers are correct.
5. Lab variants really are the same idea at the same level, not easier or harder. Variants do not give away the main solution.
6. Hints do not contain the full answer until the last one.
7. Persian reads naturally; no machine-translation smell; no mixed-direction mess in a sentence (put English words in the middle of Persian text only when needed).
8. Nothing else changed: your diff touches only the course `.ts`, its labs file, `labs/index.ts`, and docs/control files.
9. A lab may use only ideas that the lesson TEXT (sections or worked_examples) names. If a task needs a term the lesson never shows, add it to a worked example, never to the lab only.
10. An `ordering` task has exactly one defensible order, forced by the content (steps that depend on each other). Never order things that are interchangeable.
11. `short-answer` keywords are short stems that survive spelling and inflection: no ZWNJ, no spaces, no full inflected words (use `روز` not `هر روز`; `جست` not `جست‌وجو`). The judge needs 60% of them.
12. Variants A/B/C must differ in surface (different elements, different data, different wording), not repeat the main task.
13. An `ordering` prompt must never list the steps in the solution order. Describe them scrambled or as a situation, so the learner reasons the order out.
14. `order` tokens contain no ZWNJ (U+200C) and no spaces. Use English words or plain Persian words without ZWNJ.

## 7. Procedure per lesson (repeat; one lesson at a time)

1. Read the lesson JSON and the two lessons around it (so `next` and `concepts` fit).
2. Write the new fields into the JSON (use a small script, e.g. `data/tools/pf-apply.mts` as the pattern; do not hand-edit with shell heredocs: Persian text breaks them; use the Write/Edit tools).
3. Write the lab in the labs file. Run `npm run academy:check-labs`. Fix until `0 problem(s)`.
4. Rebuild: `npx tsx scripts/academy/build-course.mts <course>`. Check `git diff --stat` shows only your course `.ts` (and nothing else beyond line-ending warnings).
5. Run `npx tsx scripts/academy/check-model-lessons.mts <course>`: your lessons must no longer be listed.
6. After a batch (see tasks), run `npm run verify`. Green -> commit with message `feat(<course>): lessons X..Y in the model format with labs`.
7. Update `03-CONTROL.md`, then stop and wait for review.

## 8. Do not do

- Do not rewrite the whole course in one go. Work in batches of at most 3 lessons per review.
- Do not generate lesson text by pasting model output unchecked. You may draft with a model, but you must run each code sample and read every sentence.
- Do not change the lab engine, the judge, the web pages, or the API. If something there is broken, write it in `03-CONTROL.md` as a question.
- Do not regenerate audio. Lesson narration stays as it is (it reads only sections, key points, pitfalls, tip).
- Do not edit `quiz`. A separate quiz-quality job exists.

## 9. Report format (end of each batch, written into 03-CONTROL.md)

Plain, factual, in this order: lessons done (ids), commit hash, output of `check-labs` (last line), output of `check-model-lessons` (last line), `npm run verify` result (files/tests counts), things you were unsure about, open questions. No claims without the command output pasted.
