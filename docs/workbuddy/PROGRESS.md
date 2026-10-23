# WorkBuddy progress (update after every committed course)

| # | course | chapters | lessons | commit | check-lessons | validate | verify |
|---|---|---|---|---|---|---|---|
| 1 | missing-semester | 9 | 19 | b8d6fa0 | OK — 19 lessons, 9 chapters | all checks passed | green |
| 2 | security-101 | 8 | 24 | 9677f38 | OK — 24 lessons, 8 chapters | all checks passed | green |
| 3 | data-science | 6 | 26 | d95b6e9 | OK — 26 lessons, 6 chapters | all checks passed | green |
| 4 | kubernetes-hard-way | 5 | 5 | 35ab90b | OK — 5 lessons, 5 chapters | all checks passed | green |
| 5 | ai-for-beginners | 7 | 28 | | | | |
| 6 | deep-rl | 13 | 33 | | | | |
| 7 | rust-book | 23 | 81 | | | | |

Not part of this batch: mcp-for-beginners, deep-learning-d2l.

In progress (not committed, no catalog entry yet): **data-science** — syllabus filled (6 chapters, 26 lessons: the skeleton
split chapter 1 into 7 lessons, which the gate rejects, so the owner chose to merge the two statistics lessons into
c1-l6) and 16 lessons written: c1-l1 .. c1-l6, c2-l1 .. c2-l6, c3-l1 .. c3-l4. Remaining: c3-l5, c4-l1 .. c4-l4,
c5-l1 .. c5-l4, c6-l1. Resume with `npx tsx scripts/academy/check-lessons.mts data-science` (its last lines list the
missing lesson files).

Placement decision pending from the owner: `security-101` is built and catalogued but deliberately **not** on a track
(`PENDING_PLACEMENT` in `packages/content/src/academy/graph.ts`), so the study order after `programming-foundations`
is unchanged (`html-css`). When the owner decides its track, remove it from that set and add it to `TRACKS`; the tests
that subtract it (`graph.test.ts`, `planner.test.ts`, `plan-service.test.ts`, `diagnostic-service.test.ts`) then need
the same removal.
