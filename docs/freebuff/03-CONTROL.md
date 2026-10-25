# Control file for the Freebuff course rebuild

Freebuff writes the "Batch report" sections. Claude writes the "Review" sections. The owner changes `Status`.
Status values: `NOT_STARTED`, `IN_PROGRESS`, `WAITING_FOR_CLAUDE`, `FIXES_NEEDED`, `APPROVED`, `BLOCKED`.

## Course table

| # | Course | Lessons in new format | Status | Branch | Last commit |
|---|--------|-----------------------|--------|--------|-------------|
| 0 | programming-foundations (pilot: c1-l2, c1-l3, c3-l2) | 6/24 (c1-l1, c1-l2, c1-l3, c3-l1, c3-l2, c5-l1) | FIXES_NEEDED | freebuff/programming-foundations | 893b58b |
| 1 | programming-foundations (rest) | | NOT_STARTED | freebuff/programming-foundations | |
| 2 | missing-semester | | NOT_STARTED | | |
| 3 | git | | NOT_STARTED | | |
| 4 | python | | NOT_STARTED | | |
| 5 | html-css | | NOT_STARTED | | |
| 6 | javascript | | NOT_STARTED | | |
| 7 | dsa | | NOT_STARTED | | |
| 8 | algorithmic-thinking | | NOT_STARTED | | |
| 9 | sql | | NOT_STARTED | | |
| 10 | fastapi | | NOT_STARTED | | |
| 11 | api-security | | NOT_STARTED | | |
| 12 | nodejs | | NOT_STARTED | | |
| 13 | system-design | | NOT_STARTED | | |
| 14 | project-design | | NOT_STARTED | | |
| 15 | security-101 | | NOT_STARTED | | |
| 16 | kubernetes-hard-way | | NOT_STARTED | | |
| 17 | typescript | | NOT_STARTED | | |
| 18 | react | | NOT_STARTED | | |
| 19 | ui-ux | | NOT_STARTED | | |
| 20 | data-science | | NOT_STARTED | | |
| 21 | ml-foundations | | NOT_STARTED | | |
| 22 | ai-for-beginners | | NOT_STARTED | | |
| 23 | smol-course | | NOT_STARTED | | |
| 24 | llm-prompting | | NOT_STARTED | | |
| 25 | genai-apps | | NOT_STARTED | | |
| 26 | rag | | NOT_STARTED | | |
| 27 | ai-agents | | NOT_STARTED | | |
| 28 | mcp-for-beginners | | NOT_STARTED | | |
| 29 | deep-learning-d2l | | NOT_STARTED | | |
| 30 | deep-rl | | NOT_STARTED | | |
| 31 | rust-book | | NOT_STARTED | | |
| 32 | mobile | | NOT_STARTED | | |
| 33 | android-kotlin | | NOT_STARTED | | |

## How a round works

1. Freebuff does one batch (max 3 lessons), runs the gates, commits, sets the course row to `WAITING_FOR_CLAUDE`, fills a "Batch report" below, then stops.
2. The owner brings Claude. Claude reads the batch against `01-INSTRUCTIONS.md` §6, runs the gates itself, then writes a "Review" under the batch: `APPROVED` or numbered fixes. Claude changes the status to `APPROVED` or `FIXES_NEEDED`. Claude does not write lesson content in this process; it only checks (and may reject).
3. On `FIXES_NEEDED` Freebuff fixes the listed items only, re-runs the gates, appends a new batch report. On `APPROVED` Freebuff starts the next batch (or next course after the whole course is approved and the owner has merged).
4. A question or blocker: set `BLOCKED`, write the question under the course. Do not continue that course.

## Batch report template (copy for each batch)

```
### <course> batch <n> (<date>)
Lessons: <ids>
Commit: <hash> on <branch>
check-labs (last line): <paste>
check-model-lessons (last line): <paste>
verify: <files> files, <tests> tests, tsc <clean|errors>
git diff --stat (names only): <paste>
Unsure about: <list or none>
Questions: <list or none>
```

## Review template (Claude)

```
#### Review of <course> batch <n> (<date>)
Gates re-run by Claude: <results>
Verdict: APPROVED | FIXES_NEEDED
Fixes: 1. ... 2. ...
```

## Batch reports and reviews

### Understanding check (freebuff/programming-foundations, 2026-10-25)
یک درس نمونه همان درس قبلی است با فیلدهای تازه: دو مثال حل‌شده که هر کدام یک مسئله را قدم‌به‌قدم حل می‌کنند، سه تمرین کوچک با جواب پنهان، خلاصه‌ی دو جمله‌ای، یک جمله‌ی درست درباره‌ی درس بعد، و شناسه‌ی مفاهیمی که این درس برای اولین بار می‌آموزد.
یک آزمایشگاه درس‌محور شامل مقدمه، یک مثال حل‌شده‌ی متفاوت با مثال درس، تمرین اصلی، دقیقاً سه تمرین هم‌سطح A/B/C، و برای هر تمرین معیارها، دو تا سه راهنمای فارسی از اشاره تا نزدیک جواب و یک حل مرجع؛ تمرین کدی `starter` دارد که رد می‌شود و `solution` دارد که قبول می‌شود.
`allowed_concepts` فهرست تجمعی شناسه‌ی همه‌ی مفاهیم از اولین درس دوره تا همین درس است؛ `check-labs` اگر یکی کم باشد خطا می‌دهد و هیچ تمرینی نباید ایده‌ای بیرون از این فهرست بخواهد.
گیت‌ها به ترتیب: `npm run academy:check-labs` (باید `0 problem(s)` بدهد)، `npx tsx scripts/academy/check-model-lessons.mts programming-foundations` (درس‌های این دسته دیگر نباید لیست شوند) و `npm run verify` از ریشه‌ی مخزن (tsc و vitest سبز).
هرگز دست نمی‌زنم به: `main`، فایل‌های commit‌نشده‌ی دیگران، موتور آزمایشگاه و داور، وب و API، migration‌ها، `tokens.css`، catalog، graph، `learning-path.ts`، `quiz`، audio، `.env` و کلیدها، `package.json`، و هیچ فایلی بیرون از فایل `.ts` همین دوره، فایل labs آن، `labs/index.ts` و مستندات.

### programming-foundations batch 0 / PILOT (2026-10-25)
Lessons: `programming-foundations-c1-l2`, `programming-foundations-c1-l3`, `programming-foundations-c3-l2`
Commit: `893b58b` on `freebuff/programming-foundations`
check-labs (last line): `6 lab(s) checked, 0 problem(s)`
check-model-lessons (last line): `check-model-lessons programming-foundations: 18 lesson(s) not in the new format` (the three pilot ids are no longer listed)
verify: 129 files, 926 tests, tsc clean
```
 Test Files  129 passed (129)
      Tests  926 passed (926)
```
git diff --stat (names only):
```
 packages/content/src/academy/courses/programming-foundations.ts | 116 ++++++++++++
 packages/content/src/academy/labs/programming-foundations.ts    | 204 ++++++++++++++++++++-
```
Unsure about:
1. `npm run verify` could not start at first: npm writes to `C:`, which has 541 MB free, and it failed with `npm error code ENOSPC`. I ran the same command with `npm_config_cache`, `npm_config_logs_dir` and `TMP/TEMP/TMPDIR` pointed at the git-ignored `data/tools/` on `D:`; exit 0. `tsc --noEmit` and `vitest run` were also run directly from the repo root (exit 0, same 129/926), so the green result is not an artifact of the wrapper.
2. I changed `allowed_concepts` of the three reference labs (`c1-l1`, `c3-l1`, `c5-l1`): c1-l2 and c1-l3 now teach concepts that come before them in the course, and `check-labs` requires the cumulative set. Their tasks, tests, solutions and hints are untouched; only the concept constants changed (`C1/C3/C5` became cumulative `C1L1/C1L2/C1L3/C3L1/C3L2/C5L1`).
3. `c3-l2`'s lesson section names the two emphasis elements only as «عنصر معنایی»; the tags `strong`/`em` are named in the lab's worked example. If the reviewer wants the tags named in the lesson text too, that is a section edit and needs a decision.
4. The lab for c1-l2 uses English ordering tokens (`Notice`, `Ask`, `Shrink`, `Test`) because the ordering judge matches tokens exactly; each token is glossed in Persian in the prompt. Same for `Goal/Action/Expected/Actual` and `Type/Message/Location`.
Questions: none.

#### Review of programming-foundations batch 0 / PILOT (2026-10-25, Claude)
Gates re-run by Claude: check-labs `6 lab(s) checked, 0 problem(s)`; check-model-lessons 18 left. Commit scope correct (only the course .ts and the labs file; 116 pure additions in the course file). Honest report, good Persian, good worked examples.
Verdict: FIXES_NEEDED (small; do them, then continue with batch 1 in the same session)
Fixes:
1. c3-l2: the lab asks for `strong` and `em`, but the lesson never names these tags (only the lab's worked example does). A lab may not use an idea the lesson did not teach. Add `strong` and `em` to one `worked_examples` entry of the lesson (a short example with both tags inside a `p`). Do not edit `sections`.
2. c1-l2 variant `c` (Date, Topic, Done) is an arbitrary order: any order is a fine log. An ordering task must have ONE defensible order. Replace it with an ordering whose order is forced by the content (for example the steps of shrinking a problem: Copy, Remove, Run, Ask) or with a `short-answer`.
3. Keywords are brittle: `هر روز` fails on `روزانه`, `جست‌وجو` fails on `جستجو`. Use short stems that survive spelling and inflection, with no ZWNJ and no spaces (examples: `روز`, `جست`, `پایدار`, `مستند`, `انجمن`). Check every `short-answer` in the lab file.
4. c3-l2 variant `c` is nearly the same task as `main` (a whole document again). Change its surface: for example ask for a document whose `body` has a `h1` and a `p` containing both `strong` and `em`, and a `title` that contains the word «کتاب». Keep it the same level.
Not a fix, noted: the `ENOSPC` on `C:` is real. The owner must free space on `C:`; the `data/tools/tmp` workaround is accepted for now.
