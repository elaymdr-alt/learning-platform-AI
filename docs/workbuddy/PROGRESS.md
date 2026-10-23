# WorkBuddy progress (update only in a course commit)

| # | course | chapters | lessons | commit | check-lessons | validate | verify |
|---|---|---|---|---|---|---|---|
| 1 | missing-semester | 9 | 19 | b8d6fa0 | OK | passed | green |
| 2 | security-101 | 8 | 24 | 9677f38 | OK | passed | green |
| 3 | data-science | 6 | 26 | d95b6e9 | OK | passed | green |
| 4 | kubernetes-hard-way | 5 | 5 | 35ab90b | OK | passed | green |
| 5 | ai-for-beginners | 7 | 28 | a1f67d2 | OK | passed | green |
| 6 | deep-rl | 13 | 33 | 4b0e9d2 | OK | passed | green |
| 7 | rust-book | 23 | 81 | a7bce06 | OK | passed | green |
| 8 | mcp-for-beginners | 22 | 104 | 02d75f1 | OK | passed | green |
| 9 | deep-learning-d2l | 15 | 81 | 7d39d0d | OK | passed | green |
| 10 | algorithmic-thinking | 13 | 101 | 03cd2b6 | OK | passed | green |
| 11 | project-design | 19 | 103 | | | | |


## Where the current course stands
`algorithmic-thinking` is complete: 13 chapters, 101 lessons, `check-lessons` OK, `validate` passed, `verify` green
(122 files, 880 tests). Average length is 1014 words of prose per lesson (1661 words counting code, quiz and the
key-point blocks); no lesson is under 700. Registered in `catalog.ts` from `data/pending/extra-courses.json`, on the
foundations track, with a hard edge on `dsa`'s first three chapters; it also sits in the `data-algorithms` stage of
`LEARNING_PATH` as an optional course (without that entry `learning-path.test.ts` fails: a catalogued course that is
on a track must appear in the path).

`project-design` is in progress: `data/academy/project-design/syllabus.json` is filled in (19 chapters, 103 lessons,
Persian titles and objectives — the generated skeleton's `TODO-FA` markers are gone), and 6 of 103 lessons are written
(`c1-l1`, `c2-l1`, `c2-l2`, `c3-l1`, `c4-l1`, `c4-l2`; prose average 690 words). `check-lessons project-design` therefore
still reports the 97 missing lessons. Nothing is committed yet: the syllabus and lessons live in `data/`, which is
git-ignored, and the course may only be committed once `check-lessons` is OK.
To resume: `npx tsx scripts/academy/show-lesson-sources.mts project-design project-design-c<N>-l<M>` for the passages of
one lesson (a small batch helper that prints several lessons at once is worth recreating), write the lesson, keep going
chapter by chapter, then build, validate, register the catalog block from `data/pending/extra-courses.json` (backend
track, soft edge after `programming-foundations-c7`), `npm run verify`, one commit.

## Known debts
- Lesson length (target 900): security-101 averages 645. A separate expansion pass is owed, after all courses are done.
  data-science (718), ai-for-beginners (912) and deep-rl (942) were measured during this batch; rust-book is 929.
  deep-learning-d2l was 766 before its quality pass and is 921 now.
- mcp-for-beginners chapters 1-19 have lessons between 630 and 780 words; the same expansion pass is owed there.

## Decision pending from the owner
`security-101` is built and catalogued but deliberately not on a track (`PENDING_PLACEMENT` in
`packages/content/src/academy/graph.ts`). When the owner decides its track, remove it from that set, add it to `TRACKS`, and
remove the same subtraction from `graph.test.ts`, `planner.test.ts`, `plan-service.test.ts`, `diagnostic-service.test.ts`.
