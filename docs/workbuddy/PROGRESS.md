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

**Not started: ai-for-beginners, deep-rl, rust-book.** The session ran out of working capacity after four courses; there is
no error and nothing is half-written for them (no syllabus, no lessons, no catalog entries). To resume, start with
`ai-for-beginners`:

```
npx tsx scripts/academy/make-syllabus.mts ai-for-beginners --skeleton
npx tsx scripts/academy/show-lesson-sources.mts ai-for-beginners <lesson-id>   # per lesson
npx tsx scripts/academy/check-lessons.mts ai-for-beginners
```

then `build-course`, `validate`, the catalog entry from `data/pending/catalog-new-courses.patch`, `TRACKS.ai` + a hard
edge on `python-c2..c4` from chapter 3 (per the task file), `npm run verify`, commit.

### Lesson length notes (the 900-word target)

- data-science: average 718 words, 25 of 26 lessons are 601-882. The sources are mostly 3-8 KB, so this is a real gap, not
  a "short source" exception; a separate expansion pass is still owed.
- kubernetes-hard-way: average 877, min 731, max 1121. Two lessons are under 900 because the labs they cover are short
  command lists (the smoke test + cleanup chapter, and the etcd/control-plane chapter whose labs are mostly file copies);
  the four labs were still covered in full.

### Placement decision pending from the owner

`security-101` is built and catalogued but deliberately **not** on a track (`PENDING_PLACEMENT` in
`packages/content/src/academy/graph.ts`), so the study order after `programming-foundations` is unchanged (`html-css`).
When the owner decides its track, remove it from that set and add it to `TRACKS`; the tests that subtract it
(`graph.test.ts`, `planner.test.ts`, `plan-service.test.ts`, `diagnostic-service.test.ts`) then need the same removal.

