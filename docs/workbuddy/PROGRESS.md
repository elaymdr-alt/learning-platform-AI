# WorkBuddy progress (update only in a course commit)

| # | course | chapters | lessons | commit | check-lessons | validate | verify |
|---|---|---|---|---|---|---|---|
| 1 | missing-semester | 9 | 19 | b8d6fa0 | OK | passed | green |
| 2 | security-101 | 8 | 24 | 9677f38 | OK | passed | green |
| 3 | data-science | 6 | 26 | d95b6e9 | OK | passed | green |
| 4 | kubernetes-hard-way | 5 | 5 | 35ab90b | OK | passed | green |
| 5 | ai-for-beginners | 7 | 28 | | | | |
| 6 | deep-rl | 13 | 33 | | | | |
| 7 | rust-book | 23 | 81 | | | | |

Not part of this batch: mcp-for-beginners, deep-learning-d2l.

## Where the current course stands
`ai-for-beginners`: chapters 1-4 are written (15 of 28 lessons, no quality errors). Missing: chapter 5 (9 lessons),
chapter 6 (3), chapter 7 (1). `npx tsx scripts/academy/check-lessons.mts ai-for-beginners` lists them.
Chapters may have up to 9 lessons for mirror courses (owner decision, commit `4ff1cb4`).
Six already-written lessons are under 700 words (`c3-l2`, `c3-l3`, `c3-l4`, `c4-l1`, `c4-l7`, `c4-l8`): expand them with the
unused passage material before the course is committed.

## Known debts
- Lesson length (target 900): data-science averages 718 words (25 of 26 lessons 601-882); security-101 averages 645.
  A separate expansion pass is owed for both, after all courses are done.

## Decision pending from the owner
`security-101` is built and catalogued but deliberately not on a track (`PENDING_PLACEMENT` in
`packages/content/src/academy/graph.ts`). When the owner decides its track, remove it from that set, add it to `TRACKS`, and
remove the same subtraction from `graph.test.ts`, `planner.test.ts`, `plan-service.test.ts`, `diagnostic-service.test.ts`.
