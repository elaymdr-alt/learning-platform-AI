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

## State after the fourth course (2026-10-23, 03:35)

Committed: missing-semester, security-101, data-science, kubernetes-hard-way. `npm run verify` is green at `70934aa`.

**In progress: ai-for-beginners** (syllabus 7 chapters / 28 lessons, titles and objectives filled). Lessons written so far:
`c1-l1` .. `c3-l4` (chapters 1-3 complete) and `c4-l1`, `c4-l2`, `c4-l3`, `c4-l4`, `c4-l5`, `c4-l6`, `c4-l7`, `c4-l8` — 15 of 28 lessons (chapter 4 complete). Nothing is committed for the course and there is **no catalog
entry**, so the tree stays clean — the lesson files live only in the git-ignored `data/academy/ai-for-beginners/`.

Resume with:

```
npx tsx scripts/academy/check-lessons.mts ai-for-beginners   # lists the missing lesson files
```

Chapter sizes to expect (upstream layout, now allowed for mirror courses): c1 1, c2 2, c3 4, c4 8, c5 9, c6 3, c7 1.

**Blocker resolved by the owner (2026-10-23, 03:54):** the upstream skeleton gives chapter 4 (computer vision) **8 lessons**
and chapter 5 (NLP) **9 lessons**, but `check-lessons` capped a chapter at 6. The owner chose to keep the upstream structure
exactly and relax **only that dimension, only for mirror courses**: `check-lessons.mts` now allows up to **9 lessons per
chapter for a mirrored course** (non-mirror courses keep 2-6). No content threshold changed — words per lesson, the quiz
rules, the Persian ratio and "source url must exist in the dataset" are untouched, and no test was weakened. The change is
its own commit so it can be reviewed in isolation.

Resume with:

```
npx tsx scripts/academy/check-lessons.mts ai-for-beginners   # lists the missing lesson files
```

**Not started: deep-rl, rust-book.** No syllabus, no lessons, no catalog entries.

When `ai-for-beginners` has all 28 lessons: `build-course`, `validate`, the catalog entry from
`data/pending/catalog-new-courses.patch`, `TRACKS.ai` + a hard edge on `python-c2..c4` from chapter 3 (per the task file),
`npm run verify`, commit.

### Lesson length notes (the 900-word target)

- data-science: average 718 words, 25 of 26 lessons are 601-882. The sources are mostly 3-8 KB, so this is a real gap, not
  a "short source" exception; a separate expansion pass is still owed.
- kubernetes-hard-way: average 877, min 731, max 1121. Two lessons are under 900 because the labs they cover are short
  command lists (the smoke test + cleanup chapter, and the etcd/control-plane chapter whose labs are mostly file copies);
  the four labs were still covered in full.
- ai-for-beginners: the two lessons written so far are ~1000 and ~1100 words, at the target.


### Placement decision pending from the owner

`security-101` is built and catalogued but deliberately **not** on a track (`PENDING_PLACEMENT` in
`packages/content/src/academy/graph.ts`), so the study order after `programming-foundations` is unchanged (`html-css`).
When the owner decides its track, remove it from that set and add it to `TRACKS`; the tests that subtract it
(`graph.test.ts`, `planner.test.ts`, `plan-service.test.ts`, `diagnostic-service.test.ts`) then need the same removal.

