# WorkBuddy progress (update only in a course commit)

| # | course | chapters | lessons | commit | check-lessons | validate | verify |
|---|---|---|---|---|---|---|---|
| 1 | missing-semester | 9 | 19 | b8d6fa0 | OK | passed | green |
| 2 | security-101 | 8 | 24 | 9677f38 | OK | passed | green |
| 3 | data-science | 6 | 26 | d95b6e9 | OK | passed | green |
| 4 | kubernetes-hard-way | 5 | 5 | 35ab90b | OK | passed | green |
| 5 | ai-for-beginners | 7 | 28 | pending | OK | passed | green |
| 6 | deep-rl | 13 | 33 | | | | |
| 7 | rust-book | 23 | 81 | | | | |

Not part of this batch: mcp-for-beginners, deep-learning-d2l.

## Where the current course stands
`ai-for-beginners` is complete (28 lessons, average 912 words, no quality errors). Next: `deep-rl` — no syllabus yet,
0 of 33 lessons. Chapters may have up to 9 lessons for mirror courses (owner decision, commit `4ff1cb4`).

## Known debts
- Lesson length (target 900): security-101 averages 645. A separate expansion pass is owed, after all courses are done.
  data-science (718) and ai-for-beginners (912) were measured during this batch; ai-for-beginners has no lesson under 700.

## Decision pending from the owner
`security-101` is built and catalogued but deliberately not on a track (`PENDING_PLACEMENT` in
`packages/content/src/academy/graph.ts`). When the owner decides its track, remove it from that set, add it to `TRACKS`, and
remove the same subtraction from `graph.test.ts`, `planner.test.ts`, `plan-service.test.ts`, `diagnostic-service.test.ts`.
