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
| 10 | algorithmic-thinking | 13 | 101 | | | | |
| 11 | project-design | 19 | 103 | | | | |


## Where the current course stands
`deep-learning-d2l` is complete: 81 lessons, all chapters written, and its quality pass brought the average from 766 to 921
words (no lesson under 800). The next course is `algorithmic-thinking`, then `project-design`.
Chapters may have up to 9 lessons for mirror courses (owner decision, commit `4ff1cb4`).

After deep-learning-d2l (and its quality pass) come `algorithmic-thinking` and `project-design`; their datasets and embeddings are ready and verified.
Task files: `docs/workbuddy/courses/algorithmic-thinking.md`, `docs/workbuddy/courses/project-design.md`.

## Known debts
- Lesson length (target 900): security-101 averages 645. A separate expansion pass is owed, after all courses are done.
  data-science (718), ai-for-beginners (912) and deep-rl (942) were measured during this batch; rust-book is 929.
  deep-learning-d2l was 766 before its quality pass and is 921 now.
- mcp-for-beginners chapters 1-19 have lessons between 630 and 780 words; the same expansion pass is owed there.

## Decision pending from the owner
`security-101` is built and catalogued but deliberately not on a track (`PENDING_PLACEMENT` in
`packages/content/src/academy/graph.ts`). When the owner decides its track, remove it from that set, add it to `TRACKS`, and
remove the same subtraction from `graph.test.ts`, `planner.test.ts`, `plan-service.test.ts`, `diagnostic-service.test.ts`.
