# Control file for the Freebuff course rebuild

Freebuff writes the "Batch report" sections. Claude writes the "Review" sections. The owner changes `Status`.
Status values: `NOT_STARTED`, `IN_PROGRESS`, `WAITING_FOR_CLAUDE`, `FIXES_NEEDED`, `APPROVED`, `BLOCKED`.

## Course table

| # | Course | Lessons in new format | Status | Branch | Last commit |
|---|--------|-----------------------|--------|--------|-------------|
| 0 | programming-foundations (pilot: c1-l2, c1-l3, c3-l2) | 6/24 (c1-l1, c1-l2, c1-l3, c3-l1, c3-l2, c5-l1) | WAITING_FOR_CLAUDE (fixes applied in c544e85) | freebuff/programming-foundations | c544e85 |
| 1 | programming-foundations (rest) | 12/24 (+ c3-l3, c4-l1, c4-l2) | WAITING_FOR_CLAUDE | freebuff/programming-foundations | e5d4b79 |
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

### programming-foundations pilot fixes (2026-10-25)
Fixes done, nothing else:
1. c3-l2: a third `worked_examples` entry now names `strong` and `em` (a `p` with both tags). `sections` untouched.
2. c1-l2 variant `c`: the arbitrary ordering (Date, Topic, Done) is replaced by a `short-answer` about comparing yourself with someone ahead and with your own past.
3. Every `short-answer` keyword in the labs file is now a short stem with no ZWNJ and no space: `روز`, `مستند`, `جست` replaced `هر روز`, `مستندات`, `جست‌وجو`; the other keywords (`کلاینت`, `سرور`, `درخواست`, `پاسخ`, `404`, `500`, `فلات`, `پیشرفت`, `طبیعی`, `کلید`, `حذف`, `عمومی`) already were single stems.
4. c3-l2 variant `c`: new surface — a document whose `title` contains «کتاب», and whose body has an `h1` plus a `p` containing both `strong` and `em`.
Commit: `c544e85` on `freebuff/programming-foundations`
check-labs (last line): `6 lab(s) checked, 0 problem(s)` (6 because batch 1 is in the next commit)
check-model-lessons: the three pilot ids are still absent; 18 lessons were left at that commit
git diff --stat (names only):
```
 packages/content/src/academy/courses/programming-foundations.ts |  8 +++++
 packages/content/src/academy/labs/programming-foundations.ts    | 41 +++++++++++++---------
```
Note: `npm run verify` was not run separately on `c544e85`; it was run on the batch-1 tree that contains these files (below), and `check-labs` was green on the fix commit itself.

### programming-foundations batch 1 (2026-10-25)
Lessons: `programming-foundations-c2-l1`, `programming-foundations-c2-l2`, `programming-foundations-c2-l3`
Commit: `3eec1b6` on `freebuff/programming-foundations`
check-labs (last line): `9 lab(s) checked, 0 problem(s)`
check-model-lessons (last line): `check-model-lessons programming-foundations: 15 lesson(s) not in the new format` (no c1 or c2 id in the list)
verify: 129 files, 926 tests, tsc clean
```
 Test Files  129 passed (129)
      Tests  926 passed (926)
```
git diff --stat (names only):
```
 packages/content/src/academy/courses/programming-foundations.ts | 142 ++++++++++++++
 packages/content/src/academy/labs/programming-foundations.ts    | 218 ++++++++++++++++++++-
```
Unsure about:
1. Chapter 2 is tool/concept material, so its three labs have **no** `code` tasks: main is `ordering`, variants are `ordering`/`short-answer`. Every shell command the tasks rely on (`pwd`, `ls`, `cd`, `mkdir`, `cat`, `>`/`>>`, `sudo apt`, `git config`, version flags, `chmod`) is named in that lesson's own text or worked examples.
2. Three `ordering` tasks were rewritten to depend on each other, not on convention: `pwd → mkdir → cd → ls` (the lesson itself says looking at the path is the first step), `نوشتن → اجرا → خروجی`, `به‌روزرسانی → نصب → بررسی`, `نصب → بررسی → تنظیم`.
3. `next` for c2-l3 points to c3-l1 (the next lesson in course order); chapter 2 had no `next` values at all.
4. Concept ids are new for this course: `command-line`, `working-directory`, `relative-path`, `absolute-path`, `command-flag`, `output-redirection`, `shell-history`, `shell-script`, `dev-toolchain`, `browser-devtools`, `code-editor`, `version-check`, `system-path`, `git-identity`, `editor-extension`, `linux-environment`, `wsl`, `virtual-machine`, `dual-boot`, `package-manager`, `file-permission`, `home-directory`. The cumulative sets of the later reference labs (`c3-l1`, `c3-l2`, `c5-l1`) were extended to include them, because `check-labs` demands the cumulative set.
Questions: none.

#### Review of pilot fixes + batch 1 (c2-l1..c2-l3) (2026-10-25, Claude)
Gates re-run by Claude: check-labs `9 lab(s) checked, 0 problem(s)`; check-model-lessons 15 left. Scope correct (course .ts, labs file, docs). The four pilot fixes are done. c2 lessons: correct commands, concepts really appear in the lesson text, `next` is true, labs are all ordering/short-answer as required. Honest note about c544e85 accepted.
Verdict: FIXES_NEEDED (two real defects, then continue with batch 2 in the same session)
Fixes:
1. SPOILER: the prompt of many `ordering` tasks lists the steps already in the solution order, so the learner only copies the list. Affected: webLab main, mindsetLab main, helpLab main, terminalLab main and variant b, toolsLab main, linuxLab main, and any other ordering task in the file. Rewrite each prompt so the steps are described in a SCRAMBLED order (or as a situation), and the learner must work out the order. Keep the token glosses. The solution and `order` stay the same.
2. ZWNJ in ordering tokens: linuxLab main uses the token `به‌روزرسانی` (contains a zero-width non-joiner). A learner who types it without the ZWNJ fails the exact match. Replace with a token that has no ZWNJ (English `update install check`, or Persian without ZWNJ). Check every `order` array in the file for ZWNJ (U+200C) and fix.
3. toolsLab main: configuring git identity (`تنظیم`) can happen before the version check, so its order is not forced. Change the three steps to a forced chain (for example: install, check version, run first command), or switch it to a short-answer.

### programming-foundations batch 1 review fixes + batch 2 (c3-l3, c4-l1, c4-l2) (2026-10-25)
Two commits in this round, one per part of the brief.

**Part 1 — the three review fixes.** Commit `9ce26a8` (`fix(programming-foundations): batch 1 review fixes`):
1. Every `ordering` prompt in the labs file now describes the steps in scrambled order or as a situation, never in solution order: webLab main and variant c, mindsetLab main, helpLab main and variant c, terminalLab main and variant b, toolsLab main, linuxLab main. The Persian token glosses and the `order`/`solution` values are unchanged.
2. Every `order` array was checked for U+200C; the only offender (linuxLab main, `به‌روزرسانی`) was replaced by the English tokens `update install check`, and its `solution` string now reads `update install check`.
3. toolsLab main is a forced chain now: `نصب → بررسی → اجرا` (install, check version, run first command); the version check cannot precede the install and the first real command cannot precede both.
Gates on exactly that tree (the two files were checked out at `9ce26a8` and the gates re-run today):
```
--- check-labs at 9ce26a8 ---
9 lab(s) checked, 0 problem(s)
 Test Files  129 passed (129)
      Tests  926 passed (926)
VERIFY_EXIT=0
```
(`npm run verify` again with `npm_config_cache` and `TMP/TEMP/TMPDIR` on `D:`, because `C:` is full.)

**Part 2 — batch 2 lessons.** Lessons: `programming-foundations-c3-l3` (links, images, lists), `programming-foundations-c4-l1` (intro to CSS and selectors), `programming-foundations-c4-l2` (cascade, inheritance, specificity).
Commit: `e5d4b79` on `freebuff/programming-foundations`
check-labs (last line): `12 lab(s) checked, 0 problem(s)`
check-model-lessons (last line): `check-model-lessons programming-foundations: 12 lesson(s) not in the new format` (no c3-l3, c4-l1 or c4-l2 id in the list)
verify: 129 files, 926 tests, tsc clean
```
 Test Files  129 passed (129)
      Tests  926 passed (926)
```
git diff --stat at commit time (names only):
```
 packages/content/src/academy/courses/programming-foundations.ts | 146 ++++++++++++++
 packages/content/src/academy/labs/programming-foundations.ts    | 383 +++++++++++++++++++++++++++-
```
2 files changed, 528 insertions(+), 1 deletion(-)

What was built:
1. All three lessons got `worked_examples` (3/2/2), `try_it` (4/4/4), `recap`, a true `next`, and new concept ids (`html-link`, `relative-url`, `absolute-url`, `anchor-link`, `html-image`, `alt-text`, `html-list`, `ordered-list`; `css-rule`, `css-declaration`, `css-selector`, `type-selector`, `class-selector`, `id-selector`, `css-variable`, `style-attachment`; `css-cascade`, `specificity`, `selector-weight`, `inheritance`, `important-flag`, `reset-value`). Every one of these is named in that lesson's own sections or worked examples.
2. Three new `html` labs (12 labs total). c3-l3 main builds an internal link, an external link, an image with `alt` and an `ol`; variants are an anchor link, an `ul` with all `li` inside it, and a decorative image with empty `alt` plus a descriptive link.
3. The two CSS labs read the `<style>` block of `sol.html`: selectors are matched exactly per comma-separated selector, declarations are split on `;` so whitespace, letter case and comments are free, and each test asserts one property value. A missing semicolon between two declarations is caught as a wrong value (verified below), which is the lesson's own pitfall.
4. c4-l2 tests compute selector weight (ids, classes, elements, compared left to right) so the cascade winner is checked as behaviour: main needs `#main` to out-weight `.note` and `.note` to out-weight `p`; variant c needs a `featured` rule that beats `p` without `!important` and without relying on order; variant b needs a descendant `section .card` that beats `.card`.
5. Rule 7 check: beyond the `starter`-fails/solution-passes pair that `check-labs` enforces, I ran 10 plausible wrong answers through each task's tests (script `data/tools/pf-batch2-negatives.mts`, git-ignored). Every one was rejected:
```
ok   links main: link text "اینجا" and alt "تصویر" only -> solution passes=true, wrong fails 2/4
ok   links variant b: one li outside the list -> solution passes=true, wrong fails 1/1
ok   links variant c: descriptive alt instead of empty -> solution passes=true, wrong fails 1/2
ok   selector main: inline style attribute instead of a style block -> solution passes=true, wrong fails 3/4
ok   selector variant a: class selector instead of id selector -> solution passes=true, wrong fails 2/2
ok   selector variant c: missing semicolon between two declarations -> solution passes=true, wrong fails 2/5
ok   cascade main: id selector replaced by a class selector -> solution passes=true, wrong fails 1/4
ok   cascade variant a: an extra colour rule for p -> solution passes=true, wrong fails 1/3
ok   cascade variant b: same-weight second rule, no descendant selector -> solution passes=true, wrong fails 1/3
ok   cascade variant c: equal-weight second rule relying on order -> solution passes=true, wrong fails 1/3
10 negative case(s) checked, 0 problem(s)
```
Unsure about:
1. The first version of the c3-l3 image test accepted `alt="تصویر"` (5 characters), which is exactly the bad example the lesson warns about; I raised the required length to ten characters and updated the prompt and criteria to match before committing.
2. No task asks the learner to use `!important` — the lesson calls it a last resort — but the two cascade variants assert it is absent, so a learner who reaches for it fails the task.
3. `css-variable` (c4-l1) and `reset-value` (c4-l2) are taught by the lesson text but are not exercised by any lab task; the lab covers rule, declarations and the three selector kinds instead.
Questions: none.

#### Review of batch 1 fixes + batch 2 (c3-l3, c4-l1, c4-l2) (2026-10-25, Claude)
Gates re-run by Claude: check-labs `12 lab(s) checked, 0 problem(s)`; check-model-lessons 12 left; no ZWNJ in any `order`; verify green (129 files, 926 tests; needs the D: temp-dir workaround because C: is full). Scope correct. All three ordering/ZWNJ/forced-chain fixes done. The CSS reader (parses the style block, tolerant of spaces and semicolons, specificity weights) and the negative tests are excellent work.
Verdict: APPROVED (batch 1 fixes and batch 2)
Claude correction (my own mistake, already committed): the reference lesson I called `c5-l1` (JS variables) was actually Flexbox; I had put the JS content on the wrong lesson. It is now on `c6-l1` (the real JS variables lesson) and `c5-l1` is back in the old format. The labs file now has `C6L1` where `C5L1` was. IMPORTANT for Freebuff: when you add `c4-l3` and `c5-l1..c5-l3`, rebuild the cumulative chain so `C6L1` starts from the last lesson before it (`C5L3`), not from `C4L2`. Always derive each lesson's `allowed_concepts` from the previous lesson in COURSE ORDER, and check the lesson TITLE of every id before you write (do not trust ids you did not open).
Notes (no action): `css-variable` and `reset-value` are taught but not exercised by any task: acceptable. Exact colour values such as `#b00` are demanded by the prompt, so a learner who writes `red` fails on purpose.
