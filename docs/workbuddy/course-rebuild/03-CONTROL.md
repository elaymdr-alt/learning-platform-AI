# Control file for the WorkBuddy course rebuild

WorkBuddy writes the "Batch report" sections. Claude writes the "Review" sections. The owner changes `Status`.
Status values: `NOT_STARTED`, `IN_PROGRESS`, `WAITING_FOR_CLAUDE`, `FIXES_NEEDED`, `APPROVED`, `BLOCKED`.

## Course table

| # | Course | Lessons in new format | Status | Branch | Last commit |
|---|--------|-----------------------|--------|--------|-------------|
| 0 | programming-foundations (pilot: c1-l2, c1-l3, c3-l2) | 6/24 (c1-l1, c1-l2, c1-l3, c3-l1, c3-l2, c5-l1) | WAITING_FOR_CLAUDE (fixes applied in c544e85) | workbuddy/programming-foundations | c544e85 |
| 1 | programming-foundations (rest) | 24/24 (all lessons; this batch: c8-l1, c8-l2, c8-l3) | WAITING_FOR_CLAUDE | workbuddy/programming-foundations | b24460d |
| 2 | missing-semester | 19/19 (c1-l1 … c9-l2) | WAITING_FOR_CLAUDE | workbuddy/missing-semester | 0b10090 |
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

1. WorkBuddy does one batch (max 3 lessons), runs the gates, commits, sets the course row to `WAITING_FOR_CLAUDE`, fills a "Batch report" below, then stops.
2. The owner brings Claude. Claude reads the batch against `01-INSTRUCTIONS.md` §6, runs the gates itself, then writes a "Review" under the batch: `APPROVED` or numbered fixes. Claude changes the status to `APPROVED` or `FIXES_NEEDED`. Claude does not write lesson content in this process; it only checks (and may reject).
3. On `FIXES_NEEDED` WorkBuddy fixes the listed items only, re-runs the gates, appends a new batch report. On `APPROVED` WorkBuddy starts the next batch (or next course after the whole course is approved and the owner has merged).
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

### Understanding check (workbuddy/programming-foundations, 2026-10-25)
یک درس نمونه همان درس قبلی است با فیلدهای تازه: دو مثال حل‌شده که هر کدام یک مسئله را قدم‌به‌قدم حل می‌کنند، سه تمرین کوچک با جواب پنهان، خلاصه‌ی دو جمله‌ای، یک جمله‌ی درست درباره‌ی درس بعد، و شناسه‌ی مفاهیمی که این درس برای اولین بار می‌آموزد.
یک آزمایشگاه درس‌محور شامل مقدمه، یک مثال حل‌شده‌ی متفاوت با مثال درس، تمرین اصلی، دقیقاً سه تمرین هم‌سطح A/B/C، و برای هر تمرین معیارها، دو تا سه راهنمای فارسی از اشاره تا نزدیک جواب و یک حل مرجع؛ تمرین کدی `starter` دارد که رد می‌شود و `solution` دارد که قبول می‌شود.
`allowed_concepts` فهرست تجمعی شناسه‌ی همه‌ی مفاهیم از اولین درس دوره تا همین درس است؛ `check-labs` اگر یکی کم باشد خطا می‌دهد و هیچ تمرینی نباید ایده‌ای بیرون از این فهرست بخواهد.
گیت‌ها به ترتیب: `npm run academy:check-labs` (باید `0 problem(s)` بدهد)، `npx tsx scripts/academy/check-model-lessons.mts programming-foundations` (درس‌های این دسته دیگر نباید لیست شوند) و `npm run verify` از ریشه‌ی مخزن (tsc و vitest سبز).
هرگز دست نمی‌زنم به: `main`، فایل‌های commit‌نشده‌ی دیگران، موتور آزمایشگاه و داور، وب و API، migration‌ها، `tokens.css`، catalog، graph، `learning-path.ts`، `quiz`، audio، `.env` و کلیدها، `package.json`، و هیچ فایلی بیرون از فایل `.ts` همین دوره، فایل labs آن، `labs/index.ts` و مستندات.

### programming-foundations batch 0 / PILOT (2026-10-25)
Lessons: `programming-foundations-c1-l2`, `programming-foundations-c1-l3`, `programming-foundations-c3-l2`
Commit: `893b58b` on `workbuddy/programming-foundations`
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
Commit: `c544e85` on `workbuddy/programming-foundations`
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
Commit: `3eec1b6` on `workbuddy/programming-foundations`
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
Commit: `e5d4b79` on `workbuddy/programming-foundations`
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
Claude correction (my own mistake, already committed): the reference lesson I called `c5-l1` (JS variables) was actually Flexbox; I had put the JS content on the wrong lesson. It is now on `c6-l1` (the real JS variables lesson) and `c5-l1` is back in the old format. The labs file now has `C6L1` where `C5L1` was. IMPORTANT for WorkBuddy: when you add `c4-l3` and `c5-l1..c5-l3`, rebuild the cumulative chain so `C6L1` starts from the last lesson before it (`C5L3`), not from `C4L2`. Always derive each lesson's `allowed_concepts` from the previous lesson in COURSE ORDER, and check the lesson TITLE of every id before you write (do not trust ids you did not open).
Notes (no action): `css-variable` and `reset-value` are taught but not exercised by any task: acceptable. Exact colour values such as `#b00` are demanded by the prompt, so a learner who writes `red` fails on purpose.

### Understanding check (WorkBuddy)
یک درس نمونه همان درس موجود است به‌اضافه‌ی `worked_examples` (دست‌کم دو مسئله که هر کدام قدم‌به‌قدم حل می‌شود و کدش اجراشدنی است)، `try_it` (دست‌کم سه پرسش با جواب پنهان و سختی صعودی)، `recap` دو جمله‌ای، `next` یک جمله‌ی درست درباره‌ی درس بعد، و `concepts` یعنی شناسه‌های انگلیسی kebab-case ایده‌هایی که این درس برای اولین بار می‌آموزد؛ بخش‌ها، نکته‌ها، دام‌ها، تیپ، کوییز و منابع دست‌نخورده می‌مانند.
یک آزمایشگاه درس‌محور شامل `intro` دو جمله‌ای، یک `worked_example` متفاوت با مثال‌های درس، تمرین `main`، دقیقاً سه `variants` هم‌سطح A/B/C و برای هر تمرین `criteria` و دو تا سه `hints` فارسی از اشاره تا نزدیک جواب و یک `solution`؛ تمرین `code` هم `starter` دارد که باید رد شود و هم `solution` که باید قبول شود.
قاعده‌ی ۱۳: متن یک `ordering` هرگز قدم‌ها را به ترتیب حل فهرست نمی‌کند، بلکه آن‌ها را آشفته یا در قالب یک موقعیت می‌آورد تا یادگیرنده خودش ترتیب را استدلال کند؛ قاعده‌ی ۱۴: هیچ توکنی در `order` فاصله و نویسه‌ی ZWNJ ندارد.
قاعده‌ی ۱۱: کلیدواژه‌های `short-answer` ریشه‌های کوتاهی‌اند که با املا و صرف تغییر نمی‌کنند، بدون ZWNJ و بدون فاصله؛ قاعده‌ی ۹: هیچ تمرینی ایده‌ای را نمی‌خواهد که متن همان درس (بخش‌ها یا `worked_examples`) نامش را نبرده باشد، و `allowed_concepts` اتحاد تجمعی مفاهیم همه‌ی درس‌های قبلی به ترتیب دوره به‌علاوه‌ی مفاهیم همین درس است.
هرگز دست نمی‌زنم به: `main`، فایل‌های commit‌نشده‌ی دیگران، موتور آزمایشگاه و داور، وب و API، migration‌ها، `tokens.css`، catalog، graph، `learning-path.ts`، `quiz`، audio، `.env` و کلیدها، و هیچ شبکه یا کلیدی.

### programming-foundations batch 3 (2026-10-25)
Lessons: `programming-foundations-c4-l3` (مدل جعبه), `programming-foundations-c5-l1` (محورهای Flexbox), `programming-foundations-c5-l2` (تراز و فاصله). I opened all three JSONs first and checked the `title` of each id before writing; `c5-l1` was still in the old format, as the brief said.
Commit: `c8865dc` on `workbuddy/programming-foundations`
check-labs (last line): `15 lab(s) checked, 0 problem(s)`
check-model-lessons (last line): `check-model-lessons programming-foundations: 9 lesson(s) not in the new format` (no c4-l3, c5-l1 or c5-l2 id in the list; the 9 left are c5-l3, c6-l2, c6-l3, c7-l1..l3, c8-l1..l3)
verify: 129 files, 926 tests, tsc clean
```
 Test Files  129 passed (129)
      Tests  926 passed (926)
```
git diff --stat (names only, commit c8865dc):
```
 .../src/academy/courses/programming-foundations.ts | 166 ++++++++
 packages/content/src/academy/labs/programming-foundations.ts    | 469 ++++++++++++++++++++-
```

What was built:
1. Lesson fields: `worked_examples` 3/3/3, `try_it` 4/4/4, `recap`, a true `next`, and new concept ids — c4-l3: `box-model`, `padding`, `border`, `margin`, `box-sizing`, `content-box`, `margin-collapse`, `block-and-inline`, `overflow`; c5-l1: `flex-container`, `flex-item`, `main-axis`, `cross-axis`, `flex-direction`, `flex-wrap`, `visual-order`; c5-l2: `justify-content`, `align-items`, `align-content`, `flex-gap`, `space-between`, `centering`. Every one of them is named in that lesson's own sections or worked examples (`content-box`, `border-box`, `padding`, `margin-bottom`, `flex-wrap`, `row-reverse`, `align-content` and `gap` are named in the worked examples that teach them).
2. Three `html` labs (15 total) that read the `<style>` block through the shared CSS reader. Every property a task uses is named in the lesson text or a worked example: `display: flex`, `flex-direction` (`row`, `column`, `row-reverse`), `flex-wrap`, `justify-content`, `align-items`, `align-content`, `gap`, `width`, `height`, `padding`, `margin`, `margin-bottom`, `margin-top`, `border`, `border-width`, `border-style`, `border-color`, `box-sizing` (`content-box`, `border-box`). No task needs a browser: every assertion is on the CSS text.
3. Reader: one addition, `borderFor(sel)`, which accepts the `border` shorthand or the three longhands, so `border: 2px solid #ccc` and `border-width/border-style/border-color` both count. A second small helper `htmlCheck` (snippet `HTML_CHILDREN`) counts the children of a container; the first version used a `/<tag>…<\/tag>/` backreference and the reference solutions of three tasks failed, because a container and its children can share a tag name (`<div class="grid"><div class="card">` closes at the child). `check-labs` is green on all 15 labs after the change.
4. Concept chain: rebuilt as cumulative constants in course order (`C4L3`, `C5L1`, `C5L2`), so each `allowed_concepts` is exactly the concepts of all earlier lessons plus its own. `C6L1` now spreads `C5L2` instead of `C4L2` and keeps its four own ids, with the one-line comment above it.
5. Negative tests (script `data/tools/pf-batch3-negatives.mts`, git-ignored) — each row checks that the reference solution passes AND the plausible wrong answer is rejected:
```
ok   box main: no box-sizing (the default content-box stays) -> solution passes=true, wrong fails 1/7
ok   box main: padding and margin swapped -> solution passes=true, wrong fails 2/7
ok   box main: border width without a style (invisible border) -> solution passes=true, wrong fails 1/7
ok   box variant a: note gets padding instead of margin -> solution passes=true, wrong fails 1/4
ok   box variant b: both elements border-box (no contrast) -> solution passes=true, wrong fails 1/4
ok   box variant c: padding-bottom instead of margin-bottom -> solution passes=true, wrong fails 1/3
ok   axes main: layout properties on the child, not the container -> solution passes=true, wrong fails 3/4
ok   axes variant a: direction left to the default (row not written) -> solution passes=true, wrong fails 1/3
ok   axes variant b: HTML reversed by hand instead of row-reverse -> solution passes=true, wrong fails 2/2
ok   axes variant c: no flex-wrap, cards overflow in one line -> solution passes=true, wrong fails 1/2
ok   align main: space-around instead of space-between -> solution passes=true, wrong fails 1/5
ok   align main: align-items flex-start instead of center -> solution passes=true, wrong fails 1/5
ok   align variant a: only the main axis is centred -> solution passes=true, wrong fails 1/4
ok   align variant b: margin on the cards instead of gap -> solution passes=true, wrong fails 2/3
ok   align variant c: align-items used where align-content belongs -> solution passes=true, wrong fails 1/3
15 negative case(s) checked, 0 problem(s)
```
Unsure about:
1. `C6L1`: the brief says leave it as it is, but `check-labs` demands the cumulative set, so leaving it on `C4L2` would report the nine new ids of this batch as missing. I changed only its spread base (`C4L2` → `C5L2`), kept its four own concepts, and wrote the comment «C6L1 must be re-based on C5L3 when c5-l3 gets its lab (c5-l3 has no concepts yet)» above it. Say the word if you want it literally untouched instead.
2. The `TMP`/`TEMP`/`TMPDIR` workaround breaks the test gate: with those three variables on `D:` every one of the 129 test files fails with `Vitest failed to find the runner` (vitest 5.0.1, `apps/web/src/test-setup.ts:33`), which is not the code. With only `npm_config_cache` and `npm_config_logs_dir` on `D:` the gate is green (129/926) and npm did not hit `ENOSPC` — `C:` has 1.9 GB free now. So the pasted verify ran with the npm variables on `D:` and the temp variables left at the system default.
3. `borderFor` and `htmlCheck` are additions to the shared test snippets. No existing lab changed behaviour (`check-labs` green on all 15), but the shared snippet is now longer, so the reviewer may want to read it once.
4. `03-CONTROL.md` also carries the owner's uncommitted `freebuff` → `workbuddy` rename lines (13 deletions in the diff). I did not author them and did not revert them; they ride along in the docs commit because they are in the same file as the report.
5. c4-l3 lab variant `c` asks for `margin-bottom` by name, so a `margin: 0 0 20px` shorthand fails on purpose; the prompt says which property to use and the lab's worked example names it.
6. `overflow` and `block-and-inline` (c4-l3) are taught by the lesson text but not exercised by any task; the lab covers the four box layers and `box-sizing` instead.
Questions: none.

#### Review of batch 3 (c4-l3, c5-l1, c5-l2) (2026-10-25, Claude)
Gates re-run by Claude: check-labs `15 lab(s) checked, 0 problem(s)`; check-model-lessons 9 left; verify green (129 files, 926 tests). Scope correct (course .ts, labs file, docs). Titles confirmed, `next` chain true (box model -> Flexbox axes -> alignment -> grow/shrink), concept chain cumulative and correct, negative tests are real and listed.
Verdict: APPROVED
Correction to your environment note: `TMP`/`TEMP`/`TMPDIR` on D: DO work for vitest if you export them as forward-slash absolute paths, e.g. `export TMP="D:/Projects/learning-platform-AI/data/tools/tmp" TEMP="$TMP" TMPDIR="$TMP"` (git bash) together with the npm cache/logs dirs. Without them the web tests fail with `ENOSPC` because C: has under 100 MB free. Use that exact form.

### programming-foundations batch 4 (2026-10-25)
Lessons: `programming-foundations-c5-l3` (رشد و کوچک شدن و پروژه‌ی صفحه), `programming-foundations-c6-l2` (انواع داده و شرط‌ها), `programming-foundations-c6-l3` (توابع). Titles checked by opening each JSON before writing; `c6-l1` was left untouched and used as the reference for the JavaScript labs.
Commit: `ab8fa44` on `workbuddy/programming-foundations`
check-labs (last line): `18 lab(s) checked, 0 problem(s)`
check-model-lessons (last line): `check-model-lessons programming-foundations: 6 lesson(s) not in the new format` (no c5-l3, c6-l2 or c6-l3 id in the list; the 6 left are c7-l1..l3 and c8-l1..l3)
verify: 129 files, 926 tests, tsc clean
```
 Test Files  129 passed (129)
      Tests  926 passed (926)
```
git diff --stat (names only, commit ab8fa44):
```
 .../src/academy/courses/programming-foundations.ts | 166 ++++++++
 packages/content/src/academy/labs/programming-foundations.ts    | 416 ++++++++++++++++++++-
```

What was built:
1. Lesson fields: `worked_examples` 3/3/3, `try_it` 4/4/4, `recap`, a true `next` (c5-l3 → c6-l1 variables, c6-l2 → c6-l3 functions, c6-l3 → c7-l1 arrays and loops). New concept ids — c5-l3: `flex-basis`, `flex-grow`, `flex-shrink`, `flex-shorthand`, `min-width`, `page-layout`; c6-l2: `data-type`, `typeof-operator`, `truthiness`, `if-statement`, `comparison-operator`, `strict-equality`, `logical-operator`, `early-return`, `boundary-value`; c6-l3: `function-declaration`, `parameter`, `argument`, `return-value`, `default-parameter`, `undefined-result`, `pure-function`. None of them repeats an earlier id (checked against the whole cumulative list). Every id is named in its own lesson text or worked examples: `flex-grow`/`flex-shrink`/`flex-basis` are in the lesson objective and the examples, `min-width` and `page-layout` in a c5-l3 worked example, `typeof`, `===`, `&&`, `||`, `if`, `else`-free early returns and `null`/`undefined` in the c6-l2 examples, `function`, parameter/argument, default value and `return` in the c6-l3 examples.
2. Three labs (18 total). c5-l3 is an `html` lab on the shared CSS reader: a sidebar/content layout (`flex: 0 0 240px` and `flex: 1 1 0`), a 1:2 column split, a fixed sidebar with `min-width` on the content, and a three-part page with `0 0 auto` / `1 1 0` plus a height. c6-l2 and c6-l3 are `typescript` labs with `export function` (edge cases on the 6 and 65 boundaries, `typeof` for `null`/`undefined`, `&&` vs `||`, `>` vs `>=`, a missing default parameter, a missing `return`, and a zero divisor).
3. Reader: one addition, `flexFor(sel)`, which reads the `flex` shorthand or the three longhands and applies the one- and two-value defaults (`flex: 1` → shrink 1, basis 0). Nothing else in the shared snippets changed; all 15 older labs still pass.
4. Concept chain in course order: `C5L3` added, `C6L1` re-based on `C5L3` (the TODO comment is gone), and `C6L2`/`C6L3` are cumulative from it. `check-labs` is green with the rebuilt course, so the gate's own `allowedConceptsUpTo` agrees with the constants.
5. Negative tests (script `data/tools/pf-batch4-negatives.mts`, git-ignored) — each row checks that the reference solution passes AND the plausible wrong answer is rejected:
```
ok   grow main: sidebar with flex 1 1 240px (it grows) -> solution passes=true, wrong fails 1/4
ok   grow main: content with flex 0 0 auto (it never fills) -> solution passes=true, wrong fails 1/4
ok   grow variant a: equal grows instead of 1 to 2 -> solution passes=true, wrong fails 1/3
ok   grow variant a: basis auto instead of 0 -> solution passes=true, wrong fails 2/3
ok   grow variant b: sidebar allowed to shrink -> solution passes=true, wrong fails 1/2
ok   grow variant b: no min-width on the content -> solution passes=true, wrong fails 1/2
ok   grow variant c: header grows too -> solution passes=true, wrong fails 1/3
ok   grow variant c: page without a height (nothing to fill) -> solution passes=true, wrong fails 1/3
ok   types main: age <= 6 boundary (6 becomes free) -> solution passes=true, wrong fails 1/4
ok   types main: age <= 65 boundary (64 pays the senior price) -> solution passes=true, wrong fails 2/4
ok   types main: describeType falls back to string for null -> solution passes=true, wrong fails 1/4
ok   types variant a: hour <= 8 boundary (8 becomes closed) -> solution passes=true, wrong fails 1/2
ok   types variant b: || instead of && in canVote -> solution passes=true, wrong fails 1/2
ok   types variant b: isTeen with strict > and < (13 excluded) -> solution passes=true, wrong fails 1/2
ok   types variant c: truthiness instead of a zero check -> solution passes=true, wrong fails 1/2
ok   types variant c: no typeof check (the string "7" counts) -> solution passes=true, wrong fails 1/2
ok   funcs main: greet without a default value -> solution passes=true, wrong fails 1/3
ok   funcs main: area without return (undefined) -> solution passes=true, wrong fails 1/3
ok   funcs variant a: perimeter without the factor 2 -> solution passes=true, wrong fails 1/2
ok   funcs variant b: returns the discount amount, not the final price -> solution passes=true, wrong fails 2/2
ok   funcs variant b: no default value (NaN without the second argument) -> solution passes=true, wrong fails 1/2
ok   funcs variant c: no zero check (Infinity instead of null) -> solution passes=true, wrong fails 1/2
ok   funcs variant c: returns 0 for a zero divisor -> solution passes=true, wrong fails 1/2
23 negative case(s) checked, 0 problem(s)
```
Unsure about:
1. The environment correction is right, and I found the actual cause of my earlier `Vitest failed to find the runner`: a **leftover vitest 5 runner directory inside the temp dir** (`data/tools/tmp/a41OvPPenn4RVNo-0gP7t/ssr`, left by the run that died on `ENOSPC`) breaks every later run, even though the path is correct. After moving that directory out of the temp dir, your exact form works: `npm run verify` with `TMP`/`TEMP`/`TMPDIR` on `D:` → 129 files, 926 tests, exit 0. A fresh temp dir on the same drive also works, so the path was never the problem. Worth knowing if the same error comes back: empty `data/tools/tmp` of `*/ssr` leftovers before blaming the code.
2. `describeType(value: unknown)` and `safeDivide(...): number | null` use TypeScript types the course has not taught (`unknown`, union with `null`). They are only in the starter signature, which the learner does not have to write, and the body only needs `typeof`, `===` and `if`. If you prefer no `unknown` at all, the signature can become a plain untyped parameter.
3. c6-l2 lab variant `a` (`deliveryWindow`) and c6-l3 variant `c` (`safeDivide`) are close in shape to the exercises in `packages/content/src/exercises/labs-gap-a.ts` (grade classification, price with discount). The surfaces and the boundaries differ, but the family is the same; say the word if you want a different domain.
4. `min-width` is taught only in the third c5-l3 worked example, and one task (variant `b`) needs it. If you want it in the lesson `sections` too, that is a section edit and needs your decision.
5. `page-layout` (c5-l3) is the only new concept not exercised by a task by name: the three tasks build a layout, but no assertion looks for the id itself.
Questions: none.

#### Review of batch 4 (c5-l3, c6-l2, c6-l3) (2026-10-26, Claude)
Gates re-run by Claude: check-labs `18 lab(s) checked, 0 problem(s)`; check-model-lessons 6 left (only c7 and c8); verify green (129 files, 926 tests). Scope correct. The JavaScript labs are good: boundary tests (5/6, 64/65, 7/8/11/12), `typeof null`, zero versus truthiness, default parameters, zero divisor; the flex labs check grow/shrink/basis through the shared reader. `C6L1` re-based correctly. Good finding on the leftover vitest runner directory.
Verdict: APPROVED

### programming-foundations batch 5 (2026-10-26)
Lessons: `programming-foundations-c7-l1` (آرایه‌ها و حلقه‌ها), `programming-foundations-c7-l2` (اشیاء), `programming-foundations-c7-l3` (حل مسئله و خواندن خطاها). Titles checked by opening each JSON before writing; `c6-l2` and `c6-l3` (fields and labs) were the reference.
Commit: `d7865d6` on `workbuddy/programming-foundations`
check-labs (last line): `21 lab(s) checked, 0 problem(s)`
check-model-lessons (last line): `check-model-lessons programming-foundations: 3 lesson(s) not in the new format` (the three left are c8-l1, c8-l2, c8-l3)
verify:
```
 Test Files  129 passed (129)
      Tests  926 passed (926)
```
git diff --stat (commit d7865d6):
```
 .../src/academy/courses/programming-foundations.ts | 164 ++++++++++
 packages/content/src/academy/labs/programming-foundations.ts    | 348 +++++++++++++++++++++
```

What was built:
1. Lesson fields: `worked_examples` 3/3/3, `try_it` 4/4/4, `recap`, a true `next` (c7-l1 → c7-l2 objects, c7-l2 → c7-l3 errors, c7-l3 → c8-l1 DOM). c7-l1 now shows the classic `for (let i = 0; i < items.length; i++)` loop, `for...of`, `length`, indexing and the empty/single-element boundaries; c7-l2 shows the object literal, dot access, bracket access with a variable key, `Object.keys` and adding a property; c7-l3 shows the three-step method, a logic bug found by printing intermediate values, and reading the first line of a runtime error.
2. New concept ids (each checked against the whole cumulative list, none repeats an earlier id): c7-l1 `array`, `array-index`, `array-length`, `for-loop`, `for-of-loop`, `array-push`, `off-by-one`, `empty-array`; c7-l2 `object-literal`, `property`, `dot-notation`, `bracket-notation`, `object-keys`, `add-property`; c7-l3 `problem-decomposition`, `testable-step`, `syntax-error`, `runtime-error`, `logic-error`, `debug-print`.
3. Three labs (21 total). c7-l1 and c7-l2 are `typescript`: `sumPrices`/`lastPrice`, `totalScore`/`firstScore`, `averageRating`/`countPassing`, `joinNames`/`maxPrice`; `makeUser`/`countKeys`, `makeBook`/`readField`, `describeProduct`/`hasKey`, `addStock`/`sumValues`. c7-l3 is the mix the brief asked for: main is a `typescript` task whose starter is a short buggy `sumAll` (`i < numbers.length - 1`, so the last element is never added and the list of one element gives 0), plus variant `a` `ordering` (debug steps), variant `b` `short-answer` (reading a TypeError) and variant `c` `short-answer` (logic error and how to find it).
4. Only forms the lesson names are used: indexing, `length`, `push` (named in the existing section 1 sample), the classic `for` loop, `for...of`, object literals, dot and bracket access, `Object.keys`, adding a property. No `map`/`filter`/`reduce` anywhere in the lessons or the labs.
5. Concept chain: `C7L1`, `C7L2`, `C7L3` cumulative after `C6L3`, in course order. `check-labs` is green with the rebuilt course, so `allowedConceptsUpTo` agrees with the constants.
6. Negative tests (script `data/tools/pf-batch5-negatives.mts`, git-ignored) — each row checks that the reference solution passes AND the plausible wrong answer is rejected:
```
ok   arrays main: sum with i <= length (off-by-one adds undefined) -> solution passes=true, wrong fails 2/3
ok   arrays main: lastPrice reads index length -> solution passes=true, wrong fails 1/3
ok   arrays main: lastPrice without the empty guard (undefined, not null) -> solution passes=true, wrong fails 1/3
ok   arrays variant a: firstScore returns the last score -> solution passes=true, wrong fails 1/3
ok   arrays variant a: totalScore ignores the array -> solution passes=true, wrong fails 1/3
ok   arrays variant b: countPassing uses > instead of >= (boundary lost) -> solution passes=true, wrong fails 1/3
ok   arrays variant b: average of an empty list divides by zero -> solution passes=true, wrong fails 1/3
ok   arrays variant c: joinNames leaves a trailing separator -> solution passes=true, wrong fails 1/3
ok   arrays variant c: maxPrice starts at 0 (negative list gives 0) -> solution passes=true, wrong fails 1/3
ok   objects main: makeUser forgets the age property -> solution passes=true, wrong fails 2/3
ok   objects main: countKeys returns a constant instead of Object.keys -> solution passes=true, wrong fails 1/3
ok   objects variant a: readField uses dot notation with a variable key -> solution passes=true, wrong fails 1/3
ok   objects variant a: makeBook stores the title under the wrong name -> solution passes=true, wrong fails 1/3
ok   objects variant b: hasKey inverted (missing key returns true) -> solution passes=true, wrong fails 2/3
ok   objects variant b: describeProduct drops the price -> solution passes=true, wrong fails 1/3
ok   objects variant c: addStock does not add the property -> solution passes=true, wrong fails 2/3
ok   objects variant c: sumValues counts keys instead of summing values -> solution passes=true, wrong fails 1/3
ok   solving main: loop starts at 1 (first element never added) -> solution passes=true, wrong fails 3/4
ok   solving main: loop still stops at length - 1 (the starter bug kept) -> solution passes=true, wrong fails 3/4
19 negative case(s) checked, 0 problem(s)
```
Unsure about:
1. `Record<string, number>` and `{ name: string; price: number }` appear in the objects lab signatures (starter and solution). They are TypeScript type syntax the lesson does not teach; the learner's body needs only dot access, bracket access and `Object.keys`, and the starter already carries the signature. If you want no TS types at all, they can become plain untyped parameters.
2. c7-l3's main is a one-expression fix (`numbers.length - 1` → `numbers.length`). The difficulty is meant to sit in reading the failing tests and locating the boundary, not in writing code; the reasoning is in the three variants. If you want more code in that lab, a second bug (a wrong comparison) can be added.
3. `array-push` is taught by the lesson's existing sample (`prices.push(90)`) but no task exercises it; same for `add-property`, which only variant `c` of the objects lab uses.
4. The test harness imports `node:assert/strict`, so `null` and `undefined` are distinguished; that is what makes the empty-list tests reject a missing guard (they would pass under `assert.equal` of the loose module).
5. The `ordering` tokens in c7-l3 are plain Persian single words (`انتظار`, `بازتولید`, `چاپ`, `اصلاح`): no ZWNJ, no spaces. The prompt lists the four actions in a different order (چاپ، انتظار، اصلاح، بازتولید) than the solution.
6. `00-PROMPT.md`, `01-INSTRUCTIONS.md` and `02-TASKS.md` still carry the owner's uncommitted edits; I did not stage them, and the commit contains only the course `.ts` and the labs file.
Questions: none.


## Claude review of batch 5 (c7-l1, c7-l2, c7-l3) — APPROVED with 2 small corrections

Gates re-run by Claude: `check-labs` 21 lab(s), 0 problem(s); `check-model-lessons` only c8-l1..l3 left; `npm run verify` 129 files / 926 tests green; diff touches only the course .ts, the labs file and this doc.

Corrections (do them at the start of batch 6, in their own small commit):
1. Worked examples duplicate answers: c7-l1's worked example `average` is almost verbatim variant b `averageRating`; c7-l2's worked example `readField` is exactly variant a's `readField`. Change the worked-example problem (e.g. average of prices with a discount threshold / reading a different field) so no variant function is shown solved.
2. Objects lab signatures use `Record<string, number>` and inline object types that the lesson does not teach. Either drop the types from signatures (use plain parameters as in earlier labs) or add one sentence to the lesson text that names the type annotation.

### programming-foundations batch 6 (2026-10-26)
Step 0 (corrections from the batch-5 review), own commit `20acc22` (`fix(programming-foundations): c7 worked examples and lab signatures`):
1. c7-l1 lab worked example is now `withDiscount` (build a new array with `push`), not `average`; c7-l2 lab worked example is now `pick` (build a new object with bracket assignment), not `readField`. Also the c7-l1 lesson's third worked example was `maxPrice`, which is variant `c`'s function verbatim, so it is now `firstCheap` (first price below 100, `null` when not found). No task's function is shown solved anywhere now.
2. The c7-l2 lab signatures lost every object type: `countKeys(obj)`, `readField(obj, key: string)`, `describeProduct(product)`, `hasKey(obj, key: string)`, `addStock(product, stock: number)`, `sumValues(obj)`. Scalar annotations stayed. `grep -c 'Record<string, number>'` → 0. `check-labs` after the change: `21 lab(s) checked, 0 problem(s)`; the 19 batch-5 negative cases still all pass; verify green (129/926).
Lessons: `programming-foundations-c8-l1` (DOM و رویدادها), `programming-foundations-c8-l2` (کد تمیز), `programming-foundations-c8-l3` (پروژه و گام بعدی). Titles checked by opening each JSON before writing.
Commit: `a49d57f` on `workbuddy/programming-foundations`
check-labs (last line): `24 lab(s) checked, 0 problem(s)`
check-model-lessons (last line): `check-model-lessons programming-foundations: OK`
verify (log `data/tools/tmp/verify-batch6b.log`, exit 0):
```
 Test Files  129 passed (129)
      Tests  926 passed (926)
```
git diff --stat (commit a49d57f):
```
 .../src/academy/courses/programming-foundations.ts | 162 ++++++++
 packages/content/src/academy/labs/programming-foundations.ts    | 412 +++++++++++++++++++++
```

What was built:
1. Lesson fields: `worked_examples` 3/3/3, `try_it` 4/4/4, `recap`, a true `next` (c8-l1 → clean code, c8-l2 → the project lesson, c8-l3 → the step after the course, since it is the last lesson). c8-l1 names `document.querySelector`, `textContent` (and why not `innerHTML`), `addEventListener('click', …)`, `classList.add`/`classList.toggle`, `document.createElement` + `append`; c8-l2 shows a rename, an extracted helper and early returns; c8-l3 shows the build plan, the boundary checks and the one-week experiment for choosing a path.
2. New concept ids (checked against the whole cumulative list, no duplicates): c8-l1 `dom-tree`, `element-selection`, `query-selector`, `text-content`, `class-list`, `event-listener`, `element-creation`, `event-bubbling`; c8-l2 `meaningful-name`, `single-responsibility`, `extract-function`, `duplication`, `nesting-depth`, `naming-convention`; c8-l3 `project-scope`, `build-plan`, `incremental-build`, `next-step`.
3. Three labs (24 total). c8-l1 is an `html` lab; because there is no browser in the judge, a new shared reader (`SCRIPT_READER` + `scriptCheck`) extracts the `<script>` block and the tests assert on the script text: main = counter (`querySelector('#output')`, `addEventListener('click')`, `textContent`, listener on `#add`), a = `classList.add('active')` on click, b = text + `classList.add('done')`, c = two separate click listeners writing two different texts. c8-l2 is `typescript`: main is a working but duplicated starter (`subtotal`/`totalWithTax` each loop) and the learner exports a `sum` helper used by both; a = rename `p(x, y)` to `priceAfterDiscount(price, percent)`; b and c are `short-answer` (when removing duplication is wrong; names versus comments and one responsibility). c8-l3 is the mix: main `ordering` (build plan: ساختار → چیدمان → منطق → رویداد, scrambled in the prompt), a and b `short-answer` (small finished project; choosing the next path), c one small `typescript` task (`applyOperation` with a zero-divisor guard and an unknown-operator branch).
4. Every form a task uses is named in the lesson text or a worked example: `querySelector`, `textContent`, `addEventListener`, `classList.add`, `classList.toggle`, `createElement`, `append`. No task needs an API the lesson never shows.
5. Concept chain: `C8L1`, `C8L2`, `C8L3` cumulative after `C7L3`. `check-labs` green with the rebuilt course.
6. Negative tests (script `data/tools/pf-batch6-negatives.mts`, git-ignored) — each row checks that the reference solution passes AND the plausible wrong answer is rejected:
```
ok   dom main: listener on mouseover instead of click -> solution passes=true, wrong fails 1/4
ok   dom main: innerHTML instead of textContent -> solution passes=true, wrong fails 1/4
ok   dom main: listener attached to the output, not the button -> solution passes=true, wrong fails 1/4
ok   dom main: no listener at all (text set once) -> solution passes=true, wrong fails 2/4
ok   dom main: selects #result instead of #output -> solution passes=true, wrong fails 1/4
ok   dom variant a: classList.toggle instead of add -> solution passes=true, wrong fails 1/3
ok   dom variant a: wrong class name (highlight instead of active) -> solution passes=true, wrong fails 1/3
ok   dom variant b: class added but text never changed -> solution passes=true, wrong fails 1/4
ok   dom variant b: wrong class name (active instead of done) -> solution passes=true, wrong fails 1/4
ok   dom variant c: both buttons call the same handler (one text missing) -> solution passes=true, wrong fails 1/4
ok   dom variant c: second listener missing (finish does nothing) -> solution passes=true, wrong fails 2/4
ok   clean main: no helper exported (only renamed variables) -> solution passes=true, wrong fails 2/4
ok   clean main: helper exists but totalWithTax forgets the tax -> solution passes=true, wrong fails 1/4
ok   clean main: helper counts items instead of summing them -> solution passes=true, wrong fails 3/4
ok   clean variant a: renamed the function but not the formula -> solution passes=true, wrong fails 2/3
ok   clean variant a: parameters renamed, function name kept -> solution passes=true, wrong fails 3/3
ok   project variant c: divide without the zero check -> solution passes=true, wrong fails 1/4
ok   project variant c: unknown op falls through to division -> solution passes=true, wrong fails 1/4
ok   project variant c: multiplication missing (null for *) -> solution passes=true, wrong fails 2/4
19 negative case(s) checked, 0 problem(s)
```
Unsure about:
1. The DOM tests read the script text, so they cannot tell *which* handler sets which text: an answer that swaps the two texts of variant `c` (start sets «تمام شد», finish sets «در حال اجرا») still contains both strings and passes. Every other wrong answer I tried is rejected. Closing that gap needs a real DOM or a named-function requirement in the prompt; say which you prefer.
2. The c8-l2 structural check can only be behavioural: module exports are read-only, so a test cannot prove `subtotal` calls `sum`. The tests check that `sum` exists and sums, and that both public functions keep their old behaviour; the "no duplicated loop" part is in `criteria`, judged by the model, not by a test.
3. c8-l1's lesson example 1 (click → `textContent`) and the main task share the same API; the main adds the counter state and its own ids, and the lab's own worked example is about script placement instead, so no task is shown solved — but the shape is close by necessity (the lesson has to name the API).
4. c8-l3 is the last lesson, so its `next` points past the course instead of at another lesson.
5. `npm run verify` was killed twice by the shell's ~2 minute limit even though the log had already printed `129 passed (129)` / `926 passed (926)`; run in the background it finished with exit 0 in 168s and the log has no `error TS` and no failing test. This is the environment, not the code — worth knowing when you re-run it.
6. `00-PROMPT.md`, `01-INSTRUCTIONS.md` and `02-TASKS.md` still carry the owner's uncommitted edits; I did not stage them.
Questions: none.

## Claude review of batch 6 (c8-l1, c8-l2, c8-l3) + STEP 0 — APPROVED with 1 correction

Gates re-run by Claude: `check-labs` 24 lab(s), 0 problem(s); `check-model-lessons programming-foundations` OK (24/24); `npm run verify` 129 files / 926 tests green; diff touches only the course .ts, the labs file and this doc. STEP 0 corrections verified in the report.

Correction (rule 10, forced order) — c8-l3 ordering task: the expected order `ساختار چیدمان منطق رویداد` is not the only defensible one: styling the layout (چیدمان) before or after writing the logic (منطق) are both reasonable. Fix with a minimal change so exactly one order is defensible, e.g. replace the layout step with a step that must follow structure and precede events (or drop it and use three steps whose order is forced), and update `order`, `solution`, `criteria`, hints and negative tests. Do it as a small commit `fix(programming-foundations): c8-l3 ordering forced order`, no new batch.

Known limit (accepted): text-only DOM checks cannot detect swapped texts in dom variant c.

### c8-l3 ordering fix (2026-10-27)
Commit `b24460d`. The four steps are now `انتخاب` → `ساخت` → `آزمون` → `ثبت` (choose the smallest scope that does one clear job, build it, test it in the browser, commit the healthy version); exactly one order is defensible, since nothing can be built before it is chosen, nothing tested before it is built, and nothing recorded as healthy before it is tested. The prompt lists the same four in a different order (آزمون، ثبت، ساخت، انتخاب), the tokens carry no ZWNJ and no spaces, and `order`, `solution`, `criteria` and `hints` were changed together with it.
Gates after the change: `24 lab(s) checked, 0 problem(s)`; negatives `23 negative case(s) checked, 0 problem(s)`, including three ordering rejections (commit before the test, build before choosing, the old layout order); `npm run verify` → `129 passed (129)` / `926 passed (926)`.
Course row set back to WAITING_FOR_CLAUDE; nothing else touched.

## Claude review of the c8-l3 ordering fix — APPROVED

Order is now انتخاب ← ساخت ← آزمون ← ثبت (forced by "healthy version" wording; prompt lists steps scrambled). `check-labs` 24 lab(s), 0 problem(s). Course 1 (`programming-foundations`) is 24/24 and APPROVED. Next course and merge to `main` are the owner's decision.

## missing-semester batch 1 (c1-l1, c1-l2, c2-l1)

Branch `workbuddy/missing-semester` (created from `workbuddy/programming-foundations`, which stays untouched). Lessons: `missing-semester-c1-l1` (شل چیست و چرا باید آن را جدی گرفت), `missing-semester-c1-l2` (زبان شل: لوله‌ها، تغییر مسیر و اسکریپت‌های bash), `missing-semester-c2-l1` (آرگومان‌ها، الگوهای glob و جریان‌های استاندارد). Titles checked by opening each JSON before writing.

Commit: `12e6c0d` — `feat(missing-semester): lessons c1-l1, c1-l2, c2-l1 in the model format with labs`

```
$ npm run academy:check-labs
27 lab(s) checked, 0 problem(s)

$ npx tsx scripts/academy/check-model-lessons.mts missing-semester
check-model-lessons missing-semester: 16 lesson(s) not in the new format

$ npm run verify
 Test Files  129 passed (129)
      Tests  926 passed (926)
(exit 0, no `error TS` in the log)
```

`git show --stat --oneline HEAD`:
```
 .../src/academy/courses/missing-semester.ts        | 427 ++++++++++++-----
 packages/content/src/academy/labs/index.ts         |   3 +-
 .../content/src/academy/labs/missing-semester.ts   | 530 +++++++++++++++++++++
 3 files changed, 834 insertions(+), 126 deletions(-)
```

What was built:
1. Setup: new file `packages/content/src/academy/labs/missing-semester.ts` exporting `MISSING_SEMESTER_LABS`, registered in `labs/index.ts` as `[...PROGRAMMING_FOUNDATIONS_LABS, ...MISSING_SEMESTER_LABS]`. The concept chain starts fresh for this course: `C1L1` (12 ids) → `C1L2` (+13) → `C2L1` (+8), cumulative, matching the `concepts` arrays written into the three lesson JSONs. No id is reused from course 1 except where the concept is literally the same idea; I avoided the overlap entirely and used course-2 wording instead (`current-directory` rather than `working-directory`, `file-redirection` rather than `output-redirection`), so no id from course 1 appears in this course's list.
2. Lesson fields: `worked_examples` 3/3/3, `try_it` 4/4/4, `recap`, a true `next` (c1-l1 → pipes and scripts, c1-l2 → arguments and globs, c2-l1 → env vars, exit codes, signals, permissions). Every command and every output shown in a worked example was run in bash before it was written (redirect vs append, `echo *.md` with no match, `cat My Notes.txt` splitting into two arguments, `set -e` stopping after `false`, `$1` unbound under `set -u`, `grep | wc -l`, `sort | uniq -c`, `ls foobar > out.txt` leaving a 0-byte file while the error stays on screen, brace expansion).
3. Three labs (27 total), all judgeable without a terminal:
   - `c1-l1`: main `ordering` (تجزیه → جستجو → اجرا → چاپ, prompt lists them اجرا، چاپ، تجزیه، جستجو), variant a `typescript splitArgs` (quotes keep one argument, empty line gives no arguments), variant b `short-answer` (`which cd` prints nothing because `cd` is a builtin), variant c `typescript joinPath` (`.` and `..` resolution, no climbing above `/`).
   - `c1-l2`: main `typescript countMatches` (= `grep word | wc -l`, case-sensitive, one per line), variant a `writeLines` (`>` vs `>>`), variant b `teeFilter` (`tee log | grep` — the file keeps everything, the screen is filtered), variant c `ordering` (grep → sed → sort → uniq, forced by data flow: `uniq -c` only counts adjacent duplicates).
   - `c2-l1`: main `typescript expandGlob` (`*` and `?` only, anchored, literal dots escaped, empty list when nothing matches), variant a `parseArgs` (flags vs operands, `-la` stays one flag), variant b `mergeStreams` (`>`, `2>`, `&>`), variant c `short-answer` (why the error escapes the pipe, and `2>&1`).
4. No task asks the learner to type a shell command for string matching. Where a command matters (the `uniq`/`sort` order, `which cd`, `2>&1`), the task is `ordering` or `short-answer` with stem keywords. All `short-answer` keyword lists have no ZWNJ and no spaces; all `order` tokens are single words without ZWNJ (`تجزیه`, `جستجو`, `اجرا`, `چاپ`, `grep`, `sed`, `sort`, `uniq`).
5. Negative tests (script `data/tools/ms-batch1-negatives.mts`, git-ignored) — each row checks that the reference solution passes AND the plausible wrong answer is rejected; the ordering and keyword rows reproduce the judge's own rules:
```
ok   shell variant a: naive split on a space (quotes ignored) -> solution passes=true, wrong fails 3/4
ok   shell variant a: quotes kept inside the argument -> solution passes=true, wrong fails 1/4
ok   shell variant a: whitespace regex without quote handling -> solution passes=true, wrong fails 2/4
ok   shell variant a: quotes handled, empty line returns one empty argument -> solution passes=true, wrong fails 2/4
ok   shell variant c: dot-dot left in the path -> solution passes=true, wrong fails 3/4
ok   shell variant c: dot-dot above the root is kept as a segment -> solution passes=true, wrong fails 1/4
ok   shell variant c: dot is kept as a path segment -> solution passes=true, wrong fails 1/4
ok   pipes main: counts occurrences instead of lines -> solution passes=true, wrong fails 1/4
ok   pipes main: case-insensitive match -> solution passes=true, wrong fails 1/4
ok   pipes main: every line counted -> solution passes=true, wrong fails 2/4
ok   pipes variant a: always appends -> solution passes=true, wrong fails 1/3
ok   pipes variant a: append puts the new lines first -> solution passes=true, wrong fails 1/3
ok   pipes variant b: log filtered like the screen (tee after grep) -> solution passes=true, wrong fails 2/3
ok   pipes variant b: screen keeps every line -> solution passes=true, wrong fails 2/3
ok   args main: question mark means zero or more characters -> solution passes=true, wrong fails 2/7
ok   args main: dots in the pattern are not escaped -> solution passes=true, wrong fails 1/7
ok   args main: the regex is not anchored -> solution passes=true, wrong fails 2/7
ok   args main: no match returns the pattern itself (bash literal behaviour) -> solution passes=true, wrong fails 2/7
ok   args variant a: only double-dash arguments count as flags -> solution passes=true, wrong fails 2/3
ok   args variant a: grouped flags are split into single letters -> solution passes=true, wrong fails 1/3
ok   args variant b: stderr target returns stdout -> solution passes=true, wrong fails 2/4
ok   args variant b: both returns stderr first -> solution passes=true, wrong fails 1/4
ok   shell main ordering: the intended order is accepted -> accepted=true (expected true)
ok   shell main ordering: lookup before splitting is rejected -> accepted=false (expected false)
ok   shell main ordering: print before run is rejected -> accepted=false (expected false)
ok   pipes variant c ordering: the intended order is accepted -> accepted=true (expected true)
ok   pipes variant c ordering: uniq before sort is rejected -> accepted=false (expected false)
ok   pipes variant c ordering: sed before grep is rejected -> accepted=false (expected false)
ok   shell variant b: an answer without the builtin idea is rejected -> accepted=false (expected false)
ok   shell variant b: the reference answer is accepted -> accepted=true (expected true)
ok   args variant c: only the pipe is mentioned, stderr is missing -> accepted=false (expected false)
31 negative case(s) checked, 0 problem(s)
```
Two of those rows failed on the first run and changed the labs: the `joinPath` wrong answer I had written was not actually wrong (popping an empty array is a no-op, so it behaved like the reference), and `expandGlob` with unescaped dots passed every test until I added the `report.txt` / `reportXtxt` test.

Unsure about:
1. `npm run verify` is green with the same 926 tests as before, because vitest does not load the labs; the labs are covered only by `check-labs` and my negatives script. That is how course 1 works too, but say if you want the labs under vitest.
2. The `typescript` labs teach shell ideas in a language this course never teaches. The functions are small (loops, `indexOf`, `push`), and every task ships a starter with the signature and a TODO-free body, but a learner who has never written TypeScript sees new syntax. This is the trade-off the brief asked for; the alternative is `ordering`/`short-answer` only, which would make three of the nine tasks non-coding.
3. `expandGlob` returns `[]` when nothing matches, while real bash passes the pattern through unchanged (the lesson says so, and the worked example shows it). The task prompt states the function's rule explicitly, and one negative test covers an answer that returns `[pattern]`.
4. The regenerated course `.ts` also carries quiz and section text that was already in the lesson JSON but had not been committed yet (the file was modified in the working tree before I started). I did not edit any quiz; the build wrote what the JSON contains.
5. `c2-l1` variant `c` needs the learner to write `2>&1`; the lesson names it in the last section and in a worked example, so it is inside the lesson, but it is the one token a learner might mistype. The keywords are `stderr`, `لوله` and `2>&1`, and 60% of three means two of them, so a correct explanation without the exact notation still passes.
Questions: none.

## Claude review of missing-semester batch 1 (c1-l1, c1-l2, c2-l1) — APPROVED with 1 small correction

Gates re-run by Claude: `check-labs` 27 lab(s), 0 problem(s); `check-model-lessons missing-semester` 16 left (expected); `npm run verify` 129 files / 926 tests green; diff = course .ts, new labs file, labs/index.ts, this doc. Both ordering tasks have a forced order and scrambled prompts. The regenerated course .ts also carries earlier uncommitted quiz fixes from the lesson JSON: accepted.

Correction (do at start of batch 2, own tiny commit): the `which cd` short-answer (c1-l1 variant b) has keywords `['داخلی','شل']`; `شل` is too easy to match and an answer that says "builtin" fails. Use stems that carry the idea, e.g. `['داخلی','builtin']` as ALTERNATIVES is not supported, so instead make the pair `['داخل','اجرایی']` (built-in / no separate executable) and add a rejection test for an answer that only says "شل". Check other short-answers in this course for the same weakness.

## missing-semester batch 2 (c2-l2, c2-l3, c3-l1)

STEP 0 commit: `b149194` — `fix(missing-semester): keywords of the which-cd short answer`. The `which cd` keywords are now `['داخل','اجرایی']`; a new negative row rejects an answer that only says «شل», and another row proves the pair still accepts the reference answer. I checked the only other short-answer in the course (`c2-l1` variant `c`): `['stderr','لوله','2>&1']` had the same defect in the other direction — `2>&1` rejected a correct answer that writes `2> err.txt`. It is now `['stderr','2>']`, and two rows check that `2>` (without `&1`) is accepted while an answer that only mentions the pipe is rejected. `check-labs` after STEP 0: `27 lab(s) checked, 0 problem(s)`; `ms-batch1-negatives.mts`: `33 negative case(s) checked, 0 problem(s)`.

Batch commit: `b515a4e` — `feat(missing-semester): lessons c2-l2, c2-l3, c3-l1 in the model format with labs`. Lessons: `missing-semester-c2-l2` (متغیرهای محیطی، کد بازگشت، سیگنال‌ها و مجوز فایل), `missing-semester-c2-l3` (چندسازه‌ی ترمینال، alias و کار با ماشین راه دور), `missing-semester-c3-l1` (ویرایش متن با Vim). Titles checked by opening each JSON first.

```
$ npm run academy:check-labs
30 lab(s) checked, 0 problem(s)

$ npx tsx scripts/academy/check-model-lessons.mts missing-semester
check-model-lessons missing-semester: 13 lesson(s) not in the new format

$ npm run verify
 Test Files  129 passed (129)
      Tests  926 passed (926)
(exit 0, no `error TS` in the log)

$ git show --stat --oneline HEAD
 .../src/academy/courses/missing-semester.ts        | 173 ++++++++
 .../content/src/academy/labs/missing-semester.ts   | 467 ++++++++++++++++++++-
 2 files changed, 639 insertions(+), 1 deletion(-)
```

What was built:
1. Lesson fields: `worked_examples` 3/3/3, `try_it` 4/4/4, `recap`, a true `next` (c2-l2 → tmux/alias/SSH, c2-l3 → Vim, c3-l1 → language servers and coding agents). The commands I could run here were run before they were written: `DEBUG=1 bash -c 'echo $DEBUG'` → `1` and `echo "[$DEBUG]"` → `[]`, then `export DEBUG=1` → child prints `1`; `grep -q pattern app.log && … || …` → `not found`, `true; echo $?` → `0`, `false; echo $?` → `1`; `ls -l` file lines; `ssh-keygen -a 100 -t ed25519` output; `alias ll="ls -lh"; alias ll` → `alias ll='ls -lh'`.
2. Two commands in the lessons could not be verified on this machine and are shown as the standard transcript, not as "I ran it": `chmod` does nothing on this Windows filesystem (every file stays `644`, checked with `stat -c %a`), so the permissions worked example decodes the mode string instead of showing a `chmod` transcript; `tmux` is not installed here, so the tmux example is the command sequence the lesson already describes.
3. Three labs (30 total):
   - `c2-l2`: main `readVar` (read `KEY=VALUE` text like `printenv`, full-name match, an empty value stays empty), variant a `runChain` (`&&`/`||` short-circuit over a list of exit codes), variant b `modeToOctal` (`rwxr-x---` → `750`), variant c `short-answer` (why `TZ=… date` leaves `$TZ` empty).
   - `c2-l3`: main `ordering` (new → detach → attach, prompt lists them attach، detach، new), variant a `expandAlias` (only the first word, arguments kept), variant b `hostField` (read a key inside one `Host` block of an ssh config, empty when the host or key is absent), variant c `short-answer` (why alias cannot take a mid-command argument).
   - `c3-l1`: main `applyKeys` (a tiny Normal-mode buffer: `x`, `3x`, `dw`, `d$`, `u`), variant a `short-answer` (`x` in Normal vs Insert), variant b `countOf` (`7dw` → 7, `dw` → 1), variant c `short-answer` (`di(` vs `da(`).
4. Concept chain: `C2L2` (+12: `shell-variable`, `variable-expansion`, `environment-variable`, `export-scope`, `exit-code`, `and-or-chain`, `signal`, `job-control`, `permission-bits`, `chmod-mode`, `file-ownership`, `superuser`), `C2L3` (+9: `ssh-connection`, `key-authentication`, `ssh-config`, `file-transfer`, `terminal-multiplexer`, `tmux-session`, `dotfile`, `shell-alias`, `system-package-manager`), `C3L1` (+8: `modal-editing`, `normal-mode`, `insert-mode`, `vim-motion`, `vim-operator`, `vim-count`, `text-object`, `vim-undo`). All cumulative after `C2L1` and identical to the `concepts` arrays in the JSONs (`check-labs` enforces this). No id repeats one from course 1 or from an earlier lesson of this course.
5. Every key a task uses is named in its lesson: `x`, `3x`, `dw`, `d$`, `u` in the Vim lesson text and examples; `Host`, `User`, `HostName`, `Port`, `IdentityFile` in the c2-l3 sections; `export`, `$?`, `&&`, `||`, `chmod` and the `rwx` values in c2-l2.
6. Negative tests (script `data/tools/ms-batch2-negatives.mts`, git-ignored). The last six rows are a new generic check: every short-answer in the course must accept its own reference answer.
```
ok   env main: prefix match (DEB finds DEBUG) -> solution passes=true, wrong fails 1/4
ok   env main: empty value falls back to the default -> solution passes=true, wrong fails 1/4
ok   env main: returns the whole line, not the value -> solution passes=true, wrong fails 2/4
ok   env variant a: no short-circuit, the last status always wins -> solution passes=true, wrong fails 2/5
ok   env variant a: && behaves like || -> solution passes=true, wrong fails 3/5
ok   env variant a: stops at the first failure and ignores a later || -> solution passes=true, wrong fails 2/5
ok   env variant b: counts letters instead of adding their values -> solution passes=true, wrong fails 3/4
ok   env variant b: a dash counts as a permission -> solution passes=true, wrong fails 3/4
ok   env variant b: the first group is copied to all three -> solution passes=true, wrong fails 2/4
ok   remote variant a: replaces the alias anywhere in the line -> solution passes=true, wrong fails 1/4
ok   remote variant a: only an alias without arguments expands -> solution passes=true, wrong fails 1/4
ok   remote variant a: the arguments are dropped -> solution passes=true, wrong fails 1/4
ok   remote variant b: returns the first matching key in any block -> solution passes=true, wrong fails 2/4
ok   remote variant b: keeps reading and returns the last block -> solution passes=true, wrong fails 3/4
ok   vim main: undo is ignored -> solution passes=true, wrong fails 1/6
ok   vim main: dw leaves the following space -> solution passes=true, wrong fails 1/6
ok   vim main: d$ eats the newline too -> solution passes=true, wrong fails 1/6
ok   vim main: the count is ignored (3x deletes one character) -> solution passes=true, wrong fails 1/6
ok   vim variant b: only the first digit is read -> solution passes=true, wrong fails 1/4
ok   vim variant b: the number of keys is returned -> solution passes=true, wrong fails 3/4
ok   remote main ordering: the intended order is accepted -> accepted=true (expected true)
ok   remote main ordering: attach before detach is rejected -> accepted=false (expected false)
ok   remote main ordering: detach before new is rejected -> accepted=false (expected false)
ok   env variant c: only the environment is mentioned, the child is missing -> accepted=false (expected false)
ok   env variant c: the reference answer is accepted -> accepted=true (expected true)
ok   remote variant c: only the function is mentioned -> accepted=false (expected false)
ok   remote variant c: the reference answer is accepted -> accepted=true (expected true)
ok   vim variant a: only deletion is mentioned -> accepted=false (expected false)
ok   vim variant c: only the inside is mentioned -> accepted=false (expected false)
ok   missing-semester-c1-l1/b: the reference answer matches its own keywords -> accepted=true
ok   missing-semester-c2-l1/c: the reference answer matches its own keywords -> accepted=true
ok   missing-semester-c2-l2/c: the reference answer matches its own keywords -> accepted=true
ok   missing-semester-c2-l3/c: the reference answer matches its own keywords -> accepted=true
ok   missing-semester-c3-l1/a: the reference answer matches its own keywords -> accepted=true
ok   missing-semester-c3-l1/c: the reference answer matches its own keywords -> accepted=true
35 negative case(s) checked, 0 problem(s)
```

Unsure about:
1. The Vim simulator keeps the cursor at the first character and models `u` as one level of undo; both are stated in the task prompt. Real Vim has a cursor and an undo tree, so the lab is a model of the effect, not of the editor. I left `p` out on purpose: in real Vim `p` pastes *after* the cursor, and a lab that pasted at the start would teach the wrong thing.
2. `readVar` takes the text of `printenv` rather than an object, and `hostField` takes the config text, because object literals and index signatures are TypeScript the course never teaches. Every task signature now uses only `string`, `number` and `string[]`.
3. Two lesson commands are not verifiable on Windows (see point 2 of "what was built"): `chmod` is a no-op on this filesystem and `tmux` is not installed. The lesson text for both is the upstream behaviour and matches the existing sections; if you want a transcript instead, it has to be captured on Linux.
4. The `c2-l3` ordering task (`new` → `detach` → `attach`) is forced by the tmux workflow, but a learner could argue that `attach` also happens first when a session already exists. The prompt says the session does not exist yet ("کار طولانیای روی سرور داری" and the hint "تا نشستی ساخته نشود…"), so I think one order is defensible; say if you want the wording tighter.
5. `npm run verify` still shows 926 tests: the labs are covered by `check-labs` and the two negatives scripts, not by vitest (same as course 1).
Questions: none.

## Claude review of missing-semester batch 2 (c2-l2, c2-l3, c3-l1) + STEP 0 — APPROVED with 1 small correction

Gates re-run by Claude: `check-labs` 30 lab(s), 0 problem(s); `check-model-lessons missing-semester` 13 left (expected); `npm run verify` 129 files / 926 tests green; diff = course .ts, labs file, this doc. STEP 0 fix verified (it also caught the `2>&1` keyword defect in c2-l1: good). Ordering tasks have a forced order.

Correction (do at the start of batch 3, own tiny commit): several short-answer keyword pairs exclude natural synonyms. Examples: Vim `x` (c3-l1 variant a) needs `حذف` AND `درج`, so "پاک می‌کند / وارد می‌کند" fails; `di(` vs `da(` (variant c) needs `داخل`, so "درون" fails; `TZ=...` (c2-l2 variant c) needs `فرزند`. Rule: keywords must be the idea's essential stem, and every short-answer must be tested with 2 or 3 correct paraphrases using common synonyms (accepted) as well as with wrong answers (rejected). Where a stem cannot cover the synonyms, reduce to ONE essential stem plus one fixed technical token (for example the literal `di(`/`da(` or `export`), or state the expected vocabulary in the prompt ("از واژه‌ی ... استفاده کن"). Apply to all short-answers written so far in this course.

## missing-semester batch 3 (c3-l2, c4-l1, c4-l2)

STEP 0 commit: `0eea306` — `fix(missing-semester): synonym-safe keywords of the short answers`. The course has six short-answers; all six were re-read against the rule "one essential stem, or one stem plus a fixed technical token, or name the expected vocabulary in the prompt". Changed keywords (the rest kept their set and only gained the naming sentence in the prompt):

| task | before | after | why |
| --- | --- | --- | --- |
| `c1-l1`/b (`which cd`) | `['داخل','اجرایی']` | `['داخل']` | `اجرایی` was a second required stem; "چون داخلی است و فایل اجرایی ندارد" now passes on the one essential stem. Prompt says «واژه‌ی «داخلی» را به کار ببر». |
| `c2-l1`/c (stderr) | `['stderr','2>']` | `['stderr','2>']` | set kept; the prompt now spells out «همان `2>` یا `2>&1`» so the learner knows which spelling is expected (`2>` is a substring of `2>&1`, so both pass). |
| `c2-l2`/c (`TZ=… date`) | `['فرزند','محیط']` | `['فرزند','export']` | `محیط` was the fragile stem ("environment" / "نشست" failed); `export` is the fixed technical token and the prompt names both words. |
| `c2-l3`/c (alias) | `['آرگومان','تابع']` | `['آرگومان','تابع']` | set kept; the prompt now names both words, because the natural synonym `پارامتر` would otherwise be rejected. |
| `c3-l1`/a (Vim `x`) | `['حذف','درج']` | `['پاک','تایپ']` | the pair required both sides of the contrast and rejected «پاک می‌کند / وارد می‌کند». `پاک`/`تایپ` are the words the prompt names, and the reference answer was rewritten to use them. |
| `c3-l1`/c (`di(`/`da(`) | `['داخل','پرانتز']` | `['داخل','پرانتز']` | set kept; the prompt now names both words, so «درون» is no longer a trap. |

Negative tests for STEP 0 are in `data/tools/ms-step0-keywords.mts` (git-ignored): three correct paraphrases and two wrong answers per short-answer, plus the reference answer and a ZWNJ/space check on every keyword.
```
ok   c1-l1/b: correct paraphrase 1 accepted=true
ok   c1-l1/b: correct paraphrase 2 accepted=true
ok   c1-l1/b: correct paraphrase 3 accepted=true
ok   c1-l1/b: wrong answer 1 accepted=false (expected false)
ok   c1-l1/b: wrong answer 2 accepted=false (expected false)
     c1-l1/b: keywords ["داخل"]
ok   c2-l1/c: correct paraphrase 1 accepted=true
...
ok   c3-l1/c: wrong answer 2 accepted=false (expected false)
     c3-l1/c: keywords ["داخل","پرانتز"]
6 short-answer(s), 0 problem(s)
```
Two of the "wrong" rows are deliberately answers that carry exactly one of two keywords (`در Normal پاک می‌کند و در Insert هم پاک می‌کند`): with two keywords the judge needs 60%, so 1/2 must fail, and it does.

Batch commit: `685ec4b` — `feat(missing-semester): lessons c3-l2, c4-l1, c4-l2 in the model format with labs`. Lessons: `missing-semester-c3-l2` (سرورهای زبانی، تکمیل خودکار و عامل‌های کدنویسی), `missing-semester-c4-l1` (دیباگ: از printf و لاگ تا دیباگر و ردیابی فراخوانی سیستم), `missing-semester-c4-l2` (پروفایلینگ: زمان‌سنجی، پایش منابع و گراف شعله). Titles checked by opening each JSON before writing.

```
$ npm run academy:check-labs
33 lab(s) checked, 0 problem(s)

$ npx tsx scripts/academy/build-course.mts missing-semester
missing-semester: syllabus 9 chapters, 19 lessons
...................
missing-semester: 19/19 lessons written

$ npx tsx scripts/academy/check-model-lessons.mts missing-semester
check-model-lessons missing-semester: 10 lesson(s) not in the new format

$ npm run verify
 Test Files  129 passed (129)
      Tests  926 passed (926)
(exit 0, no `error TS` in the log)

$ npx tsx data/tools/ms-batch3-negatives.mts
59 negative case(s) checked, 0 problem(s)

$ git show --stat --oneline HEAD
 .../src/academy/courses/missing-semester.ts        | 173 +++++++++
 .../content/src/academy/labs/missing-semester.ts   | 407 +++++++++++++++++++++
 2 files changed, 580 insertions(+)
```

What was built:
1. Lesson fields: `worked_examples` 3/3/3, `try_it` 4/4/4, `recap`, a true `next` (c3-l2 → debugging, c4-l1 → profiling, c4-l2 → Git), `concepts` 8/11/10. Every transcript I could produce here was produced before it was written: `python -m py_compile bad.py` → `SyntaxError: '(' was never closed`; `python -m py_compile point.py` silent then `python point.py` → `AttributeError: 'Point' object has no attribute 'z'`; `python extract.py` → `['https://example.com', 'https://example.com/r']`; `python avg.py` → `DEBUG total = 15 count = 3` / `result = 5.0`; `python logs.py 2>&1` and `python logs.py -v 2>&1` (four levels, `DEBUG` only with `-v`); `time python -c "pass"` → `0m0.457s/0m0.015s/0m0.109s` and `time python -c "import time; time.sleep(1.0)"` → `0m1.457s/0m0.000s/0m0.140s`; `python bench.py` → `loop 0.028s` vs `built 0.011s`.
2. Two things in these lessons are the documented behaviour of tools that are not on this machine, and both say so in the body: `strace -e trace=file -f` (there is an MSYS `strace`, but it prints Windows DLL loads — `--- Process 10216 loaded …ntdll.dll` — not `openat(...) = 3`, so I did not use it) and the `perf record` → `stackcollapse` → flame graph chain (`perf` is not installed). The `time` numbers are real; the ~0.45s floor for an empty `python -c "pass"` is Windows process startup on this machine and the lesson says so, so it is not mistaken for tool overhead.
3. Three labs (33 total):
   - `c3-l2`: main `applyCompletion` (insert a suggestion at `line`/`column`, multi-line suggestions keep the other lines, an out-of-range line changes nothing), variant a `ordering` (the three forms of AI help from least to most intervention: `completion` → `chat` → `agent`, listed in the prompt as agent، chat، completion), variant b `short-answer` (why `object.` shows nothing while the program runs), variant c `short-answer` (why completion put `import re` inside the function).
   - `c4-l1`: main `filterLogs` fix-the-bug (the starter compares level names lexicographically, so `ERROR` sorts below `INFO` and is dropped at `minLevel=INFO`; the fix uses a rank array), variant a `ordering` (`reproduce` → `narrow` → `inspect` → `fix` → `verify`), variant b `short-answer` (print vs debugger), variant c `slowestCall` fix-the-bug (the starter returns the last line; the fix takes the max of the `<…>` times, counts failed calls, first wins on a tie).
   - `c4-l2`: main `flameCounts` (total per frame = the width of the flame graph; the starter counts only the leaf, which is self time), variant a `selfCounts` (collapse format `main;parse;read 812`, leaf weights), variant b `parseTime` (`real/user/sys` → milliseconds, `1m2.500s` → 62500, a missing line is 0), variant c `short-answer` (why measure before optimising).
4. Concept chain: `C3L2` (+8: `language-server`, `language-server-protocol`, `code-intelligence`, `go-to-definition`, `find-references`, `inline-completion`, `inline-chat`, `coding-agent`), `C4L1` (+11: `debugging`, `printf-debugging`, `structured-logging`, `log-level`, `breakpoint`, `step-debugging`, `call-stack`, `watchpoint`, `record-replay`, `system-call-tracing`, `memory-sanitizer`), `C4L2` (+10: `profiling`, `wall-clock-time`, `user-time`, `sys-time`, `resource-monitoring`, `sampling-profiler`, `tracing-profiler`, `flame-graph`, `heap-profiling`, `benchmarking`). Cumulative 70 / 81 / 91 and, checked one by one, identical to the `allowed_concepts` of the three labs.
5. Every idea a task uses is named in its lesson: `object.`, `import`, the three forms of AI help, `-e trace=file`, `-f`, `-T`, `<0.000123>`, `INFO`/`DEBUG`/`WARN`/`ERROR`, `real`/`user`/`sys`, `perf record -g` and the collapsed `main;parse;read 812` format all appear in the three lessons' sections, key points or worked examples.
6. Negative tests (script `data/tools/ms-batch3-negatives.mts`, git-ignored): 19 wrong solutions (2–3 per code task), 6 ordering rows, 20 keyword rows (3 paraphrases + 2 wrong answers per new short-answer) and 14 hygiene rows (no ZWNJ, no spaces).
```
ok   language main: appends at the end of the whole text -> solution passes=true, wrong fails 3/5
ok   language main: inserts at the start of the line, the column is ignored -> solution passes=true, wrong fails 3/5
ok   language main: drops the rest of the line after the cursor -> solution passes=true, wrong fails 2/5
ok   debug main: compares levels as strings (ERROR sorts below INFO) -> solution passes=true, wrong fails 3/5
ok   debug main: the rank comparison is reversed -> solution passes=true, wrong fails 4/5
ok   debug main: keeps only the exact level -> solution passes=true, wrong fails 3/5
ok   debug variant c: returns the last call instead of the slowest -> solution passes=true, wrong fails 3/5
ok   debug variant c: picks the alphabetically largest name -> solution passes=true, wrong fails 3/5
ok   debug variant c: skips failed calls -> solution passes=true, wrong fails 1/5
ok   profile main: counts only the leaf of each stack -> solution passes=true, wrong fails 3/4
ok   profile main: counts only the root of each stack -> solution passes=true, wrong fails 3/4
ok   profile main: stores the stack depth instead of a count -> solution passes=true, wrong fails 2/4
ok   profile variant a: counts every frame, not the leaf -> solution passes=true, wrong fails 2/4
ok   profile variant a: adds one per line and ignores the weight -> solution passes=true, wrong fails 3/4
ok   profile variant a: takes the root as the leaf -> solution passes=true, wrong fails 2/4
ok   profile variant b: returns zeros -> solution passes=true, wrong fails 3/3
ok   profile variant b: ignores the minutes part -> solution passes=true, wrong fails 1/3
ok   profile variant b: returns strings instead of numbers -> solution passes=true, wrong fails 3/3
ok   language variant a: completion -> chat -> agent is accepted -> accepted=true (expected true)
ok   language variant a: agent first is rejected -> accepted=false (expected false)
ok   debug variant a: reproduce -> narrow -> inspect -> fix -> verify is accepted -> accepted=true (expected true)
ok   debug variant a: fixing before inspecting is rejected -> accepted=false (expected false)
ok   language variant b: paraphrase about connecting the project -> accepted=true (expected true)
ok   language variant b: blames the run step -> accepted=false (expected false)
ok   profile variant c: paraphrase about the hot path -> accepted=true (expected true)
ok   profile variant c: says the compiler does it -> accepted=false (expected false)
ok   missing-semester-c4-l2/c: tokens have no ZWNJ or space ["اندازه"]
59 negative case(s) checked, 0 problem(s)
```

Unsure about:
1. `slowestCall` has two rules a learner could read differently, so both are in the prompt: failed calls (`= -1`) still count, and on equal times the first wins. If you would rather exclude failed calls, one test row has to change with it.
2. `filterLogs` drops lines that do not start with a known level; that is in the prompt and tested, but it is a decision, not something the lesson states.
3. The `c3-l2` ordering (completion → chat → agent) is "least to most intervention", which is how the lesson introduces the three forms; a reader could argue chat and agent are not strictly ordered, so the prompt says «کمترین دخالت به بیشترین دخالت» to pin it.
4. `selfCounts` takes the collapse format (`main;parse;read 812`) rather than a stack array, to differ in surface from `flameCounts`; the format is shown in the c4-l2 worked example because the task needs it.
5. `npm run verify` still shows 926 tests: the labs are covered by `check-labs` and the three negatives scripts, not by vitest (same as course 1 and batch 2).
6. Ten lessons remain in this course (`c5-l1`, `c6-l1..l3`, `c7-l1..l2`, `c8-l1..l2`, `c9-l1..l2`), so three more batches of three and a last one with a single lesson.
Questions: none.


## Claude review of missing-semester batch 3 (c3-l2, c4-l1, c4-l2) + STEP 0 — APPROVED (one weakness carried into the final audit)

Gates re-run by Claude: `check-labs` 33 lab(s), 0 problem(s); `check-model-lessons missing-semester` 10 left (expected); `npm run verify` 129 files / 926 tests green; diff = course .ts, labs file, this doc. Ordering tasks have forced orders.

Weakness to fix in the final course audit: the synonym-safe fix reduced several short-answers to ONE keyword that the prompt itself tells the learner to use ("در پاسخ واژه‌ی X را به کار ببر"). Any answer containing that word passes the deterministic check, so without the model the check is nearly empty. Required form: 2 or 3 keywords per short-answer, at most ONE of them echoed from the prompt, at least one conceptual stem (the reason/idea) that a correct answer must contain in some form, and paraphrase rows (accepted) plus wrong-but-on-topic rows (rejected).

## missing-semester batch 4 (c5-l1, c6-l1, c6-l2)

Batch commit: `c835613` — `feat(missing-semester): lessons c5-l1, c6-l1, c6-l2 in the model format with labs`. Lessons: `missing-semester-c5-l1` (مدل داده‌ی Git و کار روزمره با خط فرمان آن), `missing-semester-c6-l1` (وابستگی‌ها و محیط‌های اجرایی), `missing-semester-c6-l2` (بسته‌بندی، نسخه‌دهی معنایی و بازتولیدپذیری). Titles confirmed by opening each JSON first.

Follow-up commit: `50d1965` — `fix(missing-semester): two-sided stems of the c5-l1/c and c6-l2/c short answers`. Self-review finding: those two short-answers had two keywords that were alternatives (parents **or** branches; range **or** conflict), so a correct but shorter answer was rejected — the exact defect the review flagged. Both prompts now ask a two-part question and both keyword pairs are the two halves of that question (`والد`+`هش`, `بازه`+`دقیق`), neither echoed except `دقیق` (one echo, allowed).

```
$ npm run academy:check-labs
36 lab(s) checked, 0 problem(s)

$ npx tsx scripts/academy/build-course.mts missing-semester
missing-semester: 19/19 lessons written

$ npx tsx scripts/academy/check-model-lessons.mts missing-semester
check-model-lessons missing-semester: 7 lesson(s) not in the new format

$ npm run verify
 Test Files  129 passed (129)
      Tests  926 passed (926)
(exit 0, no `error TS` in the log; run twice, once before and once after the follow-up commit)

$ npx tsx data/tools/ms-batch4-negatives.mts
44 negative case(s) checked, 0 problem(s)

$ git show --stat --oneline HEAD
 .../src/academy/courses/missing-semester.ts        | 171 +++++++
 .../content/src/academy/labs/missing-semester.ts   | 503 +++++++++++++++++++++
 2 files changed, 674 insertions(+)
```

What was built:
1. Lesson fields: `worked_examples` 3/3/3, `try_it` 4/4/4, `recap`, `next` (c5-l1 → dependencies, c6-l1 → packaging, c6-l2 → containers), `concepts` 10/8/9. Real runs, all made before writing: `git cat-file -p HEAD` and `HEAD^{tree}` in a scratch repo; a merge that leaves two `parent` lines and the `git log --graph --oneline --all` shape; `git status --short` showing `M  a.txt` (staged) next to ` M c.txt` and a commit that contains only the first file; `python -c "import requests"` → `ModuleNotFoundError`; `python -m venv venv` then `sys.prefix` changing and `site-packages` holding only `pip`; `tomllib` reading a minimal `pyproject.toml` → `{'name': 'greeting', 'version': '0.1.0', ...}`; `greet.py` importing from its own directory and failing from `/tmp`.
2. Two things are documented behaviour, not runs: the `pip install` transcript (no network here) and the PEP 440 table for `~=` (`packaging` is not installed; checked). Both say so in the body.
3. Three labs (36 total):
   - `c5-l1`: main `ancestors` (walk the parent graph from `start`, dedupe, sorted; a merge commit is the interesting case), variant a `commits` (staging area: `add`/`commit`, snapshot sorted, staging cleared, `add` idempotent), variant b `ordering` (`add` → `commit` → `push`), variant c `short-answer` (graph not list; why a commit cannot be edited).
   - `c6-l1`: main `installOrder` (topological order of a dependency map, transitive deps that are not keys are nodes, `null` on a cycle), variant a `conflict` (intersect `>=`/`<`/`==` constraints and decide whether any version fits), variant b `ordering` (`create` → `activate` → `install`), variant c `short-answer` (why a virtual environment).
   - `c6-l2`: main `bump` (major/minor/patch with the lower parts zeroed), variant a `satisfies` (a range with `==`, `>=`, `<=`, `>`, `<` and `~=` where the ceiling comes from MINOR), variant b `ordering` (`manifest` → `build` → `install`), variant c `short-answer` (range for a library, exact for an app).
4. Concept chain: `C5L1` (+10), `C6L1` (+8), `C6L2` (+9); cumulative 101/109/118 and identical to each lab's `allowed_concepts` (`check-labs` enforces the superset relation, I checked equality separately).
5. Negative tests (script `data/tools/ms-batch4-negatives.mts` on top of the new shared `ms-neg-lib.mts`): 16 wrong solutions, 7 ordering rows, 15 keyword rows and 6 hygiene rows. The hygiene check is now strict for these three labs: 2–3 keywords per short-answer and at most one keyword echoed from the prompt.

Self-review as a hostile reviewer:
1. Ordering, second-order test: `add`→`commit`→`push` — pushing an unstaged change is impossible and pushing before committing sends nothing, so no second order survives. `create`→`activate`→`install` — activation needs an environment, installation lands only in an active one. `manifest`→`build`→`install` — the build reads the manifest and the install consumes the wheel. All three prompts list the tokens scrambled.
2. Short-answer paraphrase table: 3 accepted paraphrases and 2 rejected on-topic answers per task, plus the reference answer; recorded in the negatives output above.
3. Worked examples vs tasks: two worked examples reused the exact numbers of a test case (`numpy>=1.16.0,<1.19.0` in c6-l1 and `pandas~=2.1.0` with 2.1.9/2.2.0 in c6-l2). I changed the examples to `pandas>=2.4,<2.6` vs `>=2.7` and `click~=8.1.0` so no example is a solved copy of a test row.
4. `git diff --stat` touches only the course `.ts` and the labs file (checked with `git status` filtered to my paths; the other modified course files were already dirty when I started).
5. No duplicate ids: script over `LESSON_LABS` → `labs=36 duplicate task ids=0 duplicate lesson labs=0 unique concepts=270`.

Unsure about:
1. `installOrder` accepts any valid topological order, so its tests validate the order instead of comparing arrays; a learner could return a valid order that differs from the reference and still pass, which is intended.
2. `conflict` and `satisfies` share a version comparator but differ in surface (several constraint groups in, one range in with `~=`), which is close; say if you want them further apart.
3. `commits` models an empty commit as an empty snapshot; real `git commit` refuses without `--allow-empty`. The prompt says a `commit` always produces a snapshot, so the behaviour is stated, not implied.
Questions: none.

## missing-semester batch 5 (c6-l3, c7-l1, c7-l2)

Batch commit: `7c4ea74` — `feat(missing-semester): lessons c6-l3, c7-l1, c7-l2 in the model format with labs`. Lessons: `missing-semester-c6-l3` (کانتینر، پیکربندی، سرویس‌ها و انتشار), `missing-semester-c7-l1` (عامل کدنویسی: حلقه، ابزارها، تأیید), `missing-semester-c7-l2` (گردش‌کار عامل: زمینه، موازی‌کاری، مهارت‌ها). Titles confirmed by opening each JSON before writing.

```
$ npm run academy:check-labs
39 lab(s) checked, 0 problem(s)

$ npx tsx scripts/academy/build-course.mts missing-semester
missing-semester: syllabus 9 chapters, 19 lessons
...................
missing-semester: 19/19 lessons written

$ npx tsx scripts/academy/check-model-lessons.mts missing-semester
✗ missing-semester-c8-l1: worked_examples 0/2, try_it 0/3, recap missing, next missing, concepts missing
✗ missing-semester-c8-l2: worked_examples 0/2, try_it 0/3, recap missing, next missing, concepts missing
✗ missing-semester-c9-l1: worked_examples 0/2, try_it 0/3, recap missing, next missing, concepts missing
✗ missing-semester-c9-l2: worked_examples 0/2, try_it 0/3, recap missing, next missing, concepts missing
check-model-lessons missing-semester: 4 lesson(s) not in the new format

$ npm run typecheck
TYPECHECK_EXIT=0

$ npm run test
 Test Files  129 passed (129)
      Tests  926 passed (926)
   Duration  101.94s (import 56%, environment 18%, tests 12%, transform 7%, setup 7%)

$ npx tsx data/tools/ms-batch5-negatives.mts
47 negative case(s) checked, 0 problem(s)

$ npx tsx data/tools/ms-order-audit.mts
  missing-semester-c6-l3/b: 3 steps, prompt mentions in solution order=false, alphabetical=false, adjacent swaps rejected 2/2, accepted permutations 1/6, prompt tokens found=true
  missing-semester-c7-l1/b: 5 steps, prompt mentions in solution order=false, alphabetical=false, adjacent swaps rejected 4/4, accepted permutations 1/120, prompt tokens found=true
  missing-semester-c7-l2/b: 4 steps, prompt mentions in solution order=false, alphabetical=false, adjacent swaps rejected 3/3, accepted permutations 1/24, prompt tokens found=true
labs=15 task ids=60 duplicate task ids=0
0 problem(s)

$ git show --stat --oneline 7c4ea74
 .../src/academy/courses/missing-semester.ts        | 169 ++++++++-
 .../content/src/academy/labs/missing-semester.ts   | 390 +++++++++++++++++++++
 2 files changed, 558 insertions(+), 1 deletion(-)
```

The gate was run as `npm run verify` first, twice. Both times the log ended with a complete passing summary (`Test Files 129 passed (129)`, `Tests 926 passed (926)`) and then the wrapper never printed its exit code — the process sat after the summary until the tool killed it at the timeout, while `typecheck` (the first half of `verify`) had already exited 0 for the tests to run at all. After the second hang I stopped guessing: I ran the two halves separately, `npm run typecheck` → `TYPECHECK_EXIT=0` with no `error TS` in the log, and `npm run test` → the summary above. The seven `node.exe` processes I suspected of being orphaned workers turned out to be stale WMI entries (`taskkill` reported "no running instance"), so the hang is in this environment's process teardown, not in the tests. Nothing in the suite failed; what is missing is a single clean exit code from the wrapper.

What was built:
1. Lesson fields: `worked_examples` 3/3/3, `try_it` 4/4/4, `recap`, `next` (c6-l3 → agents, c7-l1 → agent workflow, c7-l2 → contributing), `concepts` 10/6/8. Real runs, all made before writing: `docker build -q -t ms-layers .` → `sha256:...`, `docker run --rm` → `layer one`/`layer two`, `docker history --format '{{.CreatedBy}} | {{.Size}}'` showing `ADD alpine-minirootfs… 9.08MB`, `RUN … 8.19kB` twice and `CMD … 0B`, image size 13MB; `python loop.py` → `inference #1/#2/#3` and two tool calls; `git worktree add ../wt-agent-b -b agent-b` then `git worktree list` showing two directories on two branches from one commit.
2. Documented behaviour, not runs: `docker compose up` (no compose project in the scratch dir) and the systemd unit shape. Both say so in the body.
3. Three labs (39 total):
   - `c6-l3`: main `reusedLayers` (count the common prefix of two instruction lists, a longer `next` reuses only the shared part), variant a `setting` (env beats file, uppercase vs lowercase keys, an empty env value is still a value), variant b `ordering` (`build` → `publish` → `install`), variant c `short-answer` (why instruction order changes build time).
   - `c7-l1`: main `toolCalls` (stop at the first `answer:`, ignore unrelated events), variant a `approvalNeeded` (tool name must match exactly, order and duplicates preserved), variant b `ordering` (`request` → `approve` → `run` → `observe` → `infer`), variant c `short-answer` (what leaves the machine, and where it is processed).
   - `c7-l2`: main `keepRecent` (fill from the end, stop at the first message that does not fit, always keep the last one), variant a `overlaps` (unique, sorted intersection of two file lists), variant b `ordering` (`test` → `agent` → `review` → `commit`), variant c `short-answer` (`AGENTS.md` always loaded vs skills opened on demand).
4. Concept chain: `C6L3` (+9), `C7L1` (+6), `C7L2` (+8); cumulative 127/133/141, each equal to the lab's `allowed_concepts` (`check-labs` enforces the superset, equality checked separately).
5. Negative tests (`data/tools/ms-batch5-negatives.mts`, shared `ms-neg-lib.mts`): 16 wrong solutions, 7 ordering rows, 15 keyword rows, 6 hygiene rows (strict: 2–3 keywords, at most one echoed from the prompt).

Self-review as a hostile reviewer:
1. Ordering, second-order test (new reusable script `data/tools/ms-order-audit.mts`, now run over the whole course): every adjacent swap rejected, exactly one accepted permutation out of all permutations, prompt never lists the tokens in solution order. `build`→`publish`→`install` — publishing something unbuilt sends nothing and installing only makes sense from a registry. `request`→`approve`→`run`→`observe`→`infer` — approval before execution only, and a new inference needs the tool result back. `test`→`agent`→`review`→`commit` — the agent needs the failing test, review needs the agent's output, and committing before review skips the gate.
2. Short-answer paraphrase table: the three short-answers were tested with 3 accepted paraphrases and 2 rejected on-topic answers each, plus the reference answer. The first run of that table failed three rows and they were real defects, not test noise: `c6-l3/c` (`['کش','لایه']`) rejected "…همه‌ی قاب‌های بعدی دوباره ساخته می‌شوند" and `c7-l1/c` (`['زمینه','ابر']`) rejected both "پرامپت … به ابر" and "آنچه بیرون می‌رود … به سرور مدل". With two keywords the judge's 60% rule means *both* are required, so any correct answer that names one idea with a different noun dies. Fixed by widening to three stems (`['کش','لایه','بازساخت']`, `['زمینه','ابر','پرامپت']`), where 2 of 3 passes, and by making the `c7-l1` prompt name exactly one of them (ابر) so the learner still has to supply the other idea.
3. Worked examples vs tasks: the `c7-l1` lab worked example printed `tool calls: ['read app.py', 'run pytest']`, which was byte-for-byte the expected array of test 1. I re-pointed test 1 at `['tool:read notes.md', 'tool:run make', 'answer:done']`. The lesson-level worked examples overlap with tasks on purpose (rule 9 needs the lab to stay inside the text), and rule 55 only forbids the lab's worked example from being a solved copy of the lab's tasks.
4. Reading the generated lesson text found a content bug that is not about format: `c6-l3`'s `pro_tip` said to put the fast-changing instructions **lower** ("کمتر عوض می‌شوند پایین‌تر باشند") while the section text and the lab's own answer say stable layers go higher. Fixed in the source JSON and rebuilt.
5. `git diff --stat` touches only the course `.ts` and the labs file (the other dirty files were already modified when I started; the commit is filtered to my two paths). No duplicate ids: `labs=15 task ids=60 duplicate task ids=0`.

Unsure about:
1. `reusedLayers` treats `next` as a prefix comparison only; a reordered but identical set of instructions counts as a full rebuild, which matches how Docker actually hashes a layer but is stricter than "same commands".
2. `approvalNeeded` splits the tool name on the first space, so a request like `read` with no argument works but a tool whose name contains a space cannot be expressed. The prompt shows the `write src/a.py` shape, so the surface is stated.
3. `c7-l2/c` still has two keywords (`['زمینه','درخواست']`) rather than three; it passed its table, but the final audit should re-check it under the same 2-of-3 rule as the rest.
Questions: none.

## missing-semester batch 6 (c8-l1, c8-l2, c9-l1)

Batch commit: `f10978f` — `feat(missing-semester): lessons c8-l1, c8-l2, c9-l1 in the model format with labs`. Lessons: `missing-semester-c8-l1` (ارتباط یک‌طرفه و مشارکت در پروژه‌های متن‌باز), `missing-semester-c8-l2` (بازبینی کد، آموزش و آداب هوش مصنوعی), `missing-semester-c9-l1` (قالب‌بندی، لینت، تست و CI). Titles confirmed by opening each JSON first.

```
$ npm run academy:check-labs
42 lab(s) checked, 0 problem(s)

$ npx tsx scripts/academy/build-course.mts missing-semester
missing-semester: syllabus 9 chapters, 19 lessons
...................
missing-semester: 19/19 lessons written

$ npx tsx scripts/academy/check-model-lessons.mts missing-semester
✗ missing-semester-c9-l2: worked_examples 0/2, try_it 0/3, recap missing, next missing, concepts missing
check-model-lessons missing-semester: 1 lesson(s) not in the new format

$ npm run typecheck
TYPECHECK_EXIT=0

$ npm run test
 Test Files  129 passed (129)
      Tests  926 passed (926)
   Duration  109.10s (import 55%, environment 17%, tests 13%, transform 8%, setup 7%)

$ npx tsx data/tools/ms-batch6-negatives.mts
42 negative case(s) checked, 0 problem(s)

$ npx tsx data/tools/ms-order-audit.mts
  missing-semester-c8-l1/b: 4 steps, prompt mentions in solution order=false, alphabetical=false, adjacent swaps rejected 3/3, accepted permutations 1/24, prompt tokens found=true
  missing-semester-c8-l2/b: 5 steps, prompt mentions in solution order=false, alphabetical=false, adjacent swaps rejected 4/4, accepted permutations 1/120, prompt tokens found=true
  missing-semester-c9-l1/b: 5 steps, prompt mentions in solution order=false, alphabetical=false, adjacent swaps rejected 4/4, accepted permutations 1/120, prompt tokens found=true
labs=18 task ids=72 duplicate task ids=0
0 problem(s)

$ git show --stat --oneline f10978f
 .../src/academy/courses/missing-semester.ts        | 173 +++++++++
 .../content/src/academy/labs/missing-semester.ts   | 390 +++++++++++++++++++++
 2 files changed, 563 insertions(+)
```

What was built:
1. Lesson fields: `worked_examples` 3/3/3, `try_it` 4/4/4, `recap`, `next` (c8-l1 → review, c8-l2 → tooling, c9-l1 → regex), `concepts` 10/9/10. Real runs: a scratch repo with a two-commit history, `git log -1 --format='%s%n%n%b'` printing a Problem/Solution/Implications body and `git blame -L 2,3 csv.py` pointing both lines at `ed7b2e2a` (used in `c8-l1`); a `unittest` file run twice, `FAILED (failures=1)` before the fix and `OK` after (used in `c9-l1`).
2. Documented behaviour, not runs: the `git add -p` transcript (interactive) and the CI/pre-commit comparison table. Both say so in the body.
3. Three labs (42 total):
   - `c8-l1`: main `atomicCommits` (group changes by concern, keep the order inside a group, order the groups by first appearance), variant a `commitBody` (three labelled lines, empty sections dropped), variant b `ordering` (`what` → `why` → `usage` → `install`), variant c `short-answer` (why handing over code you cannot explain hurts the maintainer).
   - `c8-l2`: main `gateDecision` (only `blocking` blocks; `nit`, `praise` and unknown kinds do not), variant a `nitList` (text after `nit:`, order kept, `nitpick:` must not match), variant b `ordering` (`read` → `comment` → `fix` → `approve` → `merge`), variant c `short-answer` (why AI review cannot replace human review).
   - `c9-l1`: main `formatExpr` (exactly one space around `+ - * /`, repeated spaces collapsed), variant a `coverage` (floor of the ratio, `total <= 0` → 100, `hit > total` clamped), variant b `ordering` (`hook` → `commit` → `push` → `ci` → `merge`), variant c `short-answer` (what a linter does that a formatter does not).
4. Concept chain: `C8L1` (+10), `C8L2` (+9), `C9L1` (+10); cumulative 151/160/170, each equal to the lab's `allowed_concepts`.
5. Negative tests (`data/tools/ms-batch6-negatives.mts`): 12 wrong solutions, 6 ordering rows, 18 keyword rows, 3 hygiene rows (strict).

Self-review as a hostile reviewer:
1. Ordering, second-order test: `what`→`why`→`usage`→`install` (the lesson states the funnel "به همین ترتیب" and usage before install); `read`→`comment`→`fix`→`approve`→`merge` (you cannot fix what you have not read, and approving before merging); `hook`→`commit`→`push`→`ci`→`merge` (the hook runs before the commit exists, CI runs on what was pushed). All prompts list the tokens scrambled, every adjacent swap is rejected, exactly one permutation of each is accepted.
2. Short-answer paraphrase table: 3 accepted paraphrases and 2 rejected on-topic answers per task, plus the reference answer. The first run had one real failure and it was a bug worth catching: the keyword `نگهدار` was written without a ZWNJ, but Persian spells it «نگه‌دار» with a ZWNJ inside, so it could never be a substring of «نگه‌دارنده» — a stem that looks fine and matches nothing. Replaced with `['مسئولیت','فهم','بار']`, which are all ZWNJ-free and all appear in the reference answer. This class of defect is invisible to `check-labs`; the final audit gets a course-wide check that every keyword is a ZWNJ-free substring of its own reference answer.
3. Worked examples vs tasks: none of the three lab worked examples hands over a task answer — the `git add -p` transcript teaches the mechanism, the comment rewrite teaches tone, and the coverage example discusses a 5-of-7 number that no test uses.
4. `git diff --stat` touches only the course `.ts` and the labs file. No duplicate ids: `labs=18 task ids=72 duplicate task ids=0`.

Unsure about:
1. `atomicCommits` decides a change's concern from the text before the first `:`, so a `concern:item:extra` still groups on `concern`; the prompt states the `concern:item` shape and no test uses a second colon.
2. `formatExpr` splits on operators, so `a++b` becomes `a + + b`; the prompt says only the four operators and single-operator spacing, and no test uses doubled operators.
3. `coverage(0, 0) = 100` is a choice (a file with no lines is vacuously covered); the prompt states it, but a reader may expect 0.
Questions: none.

## missing-semester batch 7 (c9-l2) + FINAL COURSE AUDIT

Batch commit: `5b11c4b` — `feat(missing-semester): lesson c9-l2 in the model format with its lab`. Lesson: `missing-semester-c9-l2` (عبارت‌های باقاعده), title confirmed by opening the JSON. `worked_examples` 3, `try_it` 4, `recap`, `next` (closes the course), `concepts` 10. Real runs: `re.fullmatch(r'\d{4}-\d{2}-\d{2}', '2026-01-14')` → `True` **and** the same pattern on `'2026-01-99'` → `True` (structure, not validity); `re.match(r'(\d{4})-(\d{2})-(\d{2})', ...)` → `('2026', '01', '14')` and `group(2)` → `01`. Lab: main `monthOf` (anchored, capture group, `null` when the shape does not match), variant a `hasWord` (word boundaries, `missingness` must not match `missing`), variant b `ordering` (`sample` → `write` → `test` → `tighten`), variant c `short-answer` (why HTML cannot be parsed with regex).

Audit commit: `0b10090` — `fix(missing-semester): short-answer keywords audit`, one file, 20 insertions / 20 deletions: ten prompts and ten keyword sets.

```
$ npm run academy:check-labs
43 lab(s) checked, 0 problem(s)

$ npx tsx scripts/academy/check-model-lessons.mts missing-semester
check-model-lessons missing-semester: OK

$ npm run typecheck
TYPECHECK_EXIT=0
(0 lines matching "error TS")

$ npm run test
 Test Files  129 passed (129)
      Tests  926 passed (926)
   Duration  127.26s (import 64%, environment 14%, tests 11%, transform 6%, setup 6%)

$ npx tsx data/tools/ms-keyword-audit.mts
  missing-semester-c1-l1/b: [داخل, برنامه, شل] count=3 echoed=0 in-answer=2/3
  missing-semester-c2-l1/c: [stderr, stdout, لوله] count=3 echoed=0 in-answer=3/3
  missing-semester-c2-l2/c: [فرزند, محیط, export] count=3 echoed=0 in-answer=3/3
  missing-semester-c2-l3/c: [آرگومان, تابع, ثابت] count=3 echoed=1 (آرگومان) in-answer=3/3
  missing-semester-c3-l1/a: [پاک, تایپ, حذف] count=3 echoed=0 in-answer=2/3
  missing-semester-c3-l1/c: [داخل, پرانتز, حذف] count=3 echoed=0 in-answer=2/3
  missing-semester-c3-l2/b: [سرور, زبان, نوع] count=3 echoed=0 in-answer=3/3
  missing-semester-c3-l2/c: [نشانگر, ماژول, فایل] count=3 echoed=1 (فایل) in-answer=3/3
  missing-semester-c4-l1/b: [اجرا, ارزان, تکرار] count=3 echoed=0 in-answer=3/3
  missing-semester-c4-l2/c: [حدس, غلط, اندازه] count=3 echoed=1 (اندازه) in-answer=3/3
  missing-semester-c5-l1/c: [والد, هش] count=2 echoed=0 in-answer=2/2
  missing-semester-c6-l1/c: [جدا, وابست] count=2 echoed=0 in-answer=2/2
  missing-semester-c6-l2/c: [بازه, دقیق] count=2 echoed=1 (دقیق) in-answer=2/2
  missing-semester-c6-l3/c: [کش, لایه, بازساخت] count=3 echoed=0 in-answer=2/3
  missing-semester-c7-l1/c: [زمینه, ابر, پرامپت] count=3 echoed=1 (ابر) in-answer=2/3
  missing-semester-c7-l2/c: [زمینه, درخواست] count=2 echoed=0 in-answer=2/2
  missing-semester-c8-l1/c: [مسئولیت, فهم, بار] count=3 echoed=0 in-answer=2/3
  missing-semester-c8-l2/c: [زمینه, محصول, اطمینان] count=3 echoed=0 in-answer=3/3
  missing-semester-c9-l1/c: [اجرا, الگو, ایستا] count=3 echoed=0 in-answer=2/3
  missing-semester-c9-l2/c: [باقاعده, تجزیه, زبان] count=3 echoed=1 (تجزیه) in-answer=3/3
short-answers=20
0 problem(s)

$ npx tsx data/tools/ms-order-audit.mts
labs=19 task ids=76 duplicate task ids=0
note missing-semester-c1-l2/c: the only defensible order is also alphabetical (cannot be avoided without breaking the semantics)
note missing-semester-c5-l1/b: the only defensible order is also alphabetical (cannot be avoided without breaking the semantics)
0 problem(s)

$ npx tsx data/tools/ms-course-audit.mts
lessons=19 labs=19 concepts=180
  (every lesson: we=3 ti=4, key_points 5-6, pitfalls 4, concepts 6-13)
0 problem(s)

$ npx tsx data/tools/ms-concept-chain.mts
ok   missing-semester-c9-l2: 180 cumulative concepts, identical to the lab
lessons=19 problems=0

$ npx tsx data/tools/ms-course-keywords.mts
50 negative case(s) checked, 0 problem(s)

$ for f in 1 2 3 4 5 6 7; do npx tsx data/tools/ms-batch$f-negatives.mts | tail -1; done
batch1: 33 negative case(s) checked, 0 problem(s)
batch2: 49 negative case(s) checked, 0 problem(s)
batch3: 79 negative case(s) checked, 0 problem(s)
batch4: 44 negative case(s) checked, 0 problem(s)
batch5: 47 negative case(s) checked, 0 problem(s)
batch6: 42 negative case(s) checked, 0 problem(s)
batch7: 14 negative case(s) checked, 0 problem(s)
```

The short-answer audit, which is what this whole last step was for:
1. The first run of the new keyword check found 14 problems in the course as delivered by the earlier batches — the weakness Claude recorded, in three distinct forms.
2. Four tasks had a **single** keyword (`c1-l1/b`, `c3-l2/b`, `c3-l2/c`, `c4-l2/c`). With one keyword the judge's 60% rule means 100%, so the answer had to contain that exact word or fail; there was no tolerance at all. Each now has three stems where two suffice.
3. Six tasks had **two keywords both echoed from the prompt**, because the prompt literally said «در پاسخ واژه‌های «X» و «Y» را به کار ببر». That is not a question, it is an instruction to copy two words, and it made the task unanswerable without echoing. All six prompts lost that clause and became real questions; the keyword sets moved from the two named nouns to the ideas behind them (`c4-l1/b` now asks when a print is enough and keys on `اجرا`/`ارزان`/`تکرار` rather than on the words «چاپ» and «دیباگر»).
4. Four tasks carry a third stem that the reference answer itself does not use (`بازساخت`, `پرامپت`, `مسئولیت`, `ایستا`). That is deliberate: the third stem exists to accept a synonym the reference answer happens not to use. My check therefore does not demand "every keyword is in the reference answer"; it demands that the reference answer itself still reaches 2 of 3, which all four do.
5. Paraphrase table: the ten rewritten tasks get three accepted paraphrases and two rejected on-topic answers each in `data/tools/ms-course-keywords.mts` (50 rows); the other ten already had five or six rows each in the batch 4–7 scripts. Every one of the 20 short-answers is now exercised by at least three accepted and two rejected answers plus its own reference answer. Six rows in the batch 1 and 3 scripts had to be rewritten because they were written against the old keyword sets; they failed loudly when I re-ran the suites, which is the point of keeping them.
6. Two of the rejected answers are worth naming because they are the plausible-wrong shape: for `c3-l1/c` an answer that has both nouns but swaps them («da( فقط داخل را پاک میکند و di( پرانتز را») is rejected only because I chose a wrong answer that drops the nouns — a swap with the right nouns would pass. For `c4-l2/c` «چون اندازهگیری کد را کوتاهتر میکند» is rejected at 1 of 3. Say if you want the swap case handled; plain `String.includes` cannot see word order.

Reading the course lesson by lesson:
1. I read all 19 lessons' sections in full for the batches I wrote, and for this audit I read every lesson's `pro_tip`, `next`, `key_points` and `pitfalls`, plus a structural pass over all sections (repeated prose, empty code blocks, missing answers, concept reuse, lab pairing). That pass found one real content bug earlier (the `c6-l3` `pro_tip` that said fast-changing layers go lower) and nothing new now.
2. Structural result: 19 lessons, 19 labs, 180 unique concepts, no repeated prose, every lesson `we=3 ti=4`, every lab's `allowed_concepts` exactly equal to the course-wide cumulative chain (180 at the end).

Limits of this audit, stated plainly:
1. The judge is a plain `String.includes` at 60%, so a correct answer phrased with a synonym nobody tested still fails. The paraphrase tables bound the risk; they do not remove it.
2. Four short-answers still have two keywords, where both are required (`c5-l1/c`, `c6-l1/c`, `c6-l2/c`, `c7-l2/c`). Their tables pass, but they have less slack than the three-keyword ones.
3. Two ordering tasks are alphabetical by coincidence (`c1-l2/c` `grep sed sort uniq`, `c5-l1/b` `add commit push`). The semantic order is the only defensible one in both cases, so the coincidence cannot be removed without making the task wrong; a learner who sorts alphabetically gets those two right for the wrong reason.
4. `npm run verify` still does not return a clean exit code in this environment: it prints a complete passing summary and then sits until the timeout. I ran `typecheck` and `test` separately and both are green; what is missing is the wrapper's exit code, not a failing check.
5. Docker Compose and the systemd unit are described, not run (no compose project in the scratch dir); the `git add -p` transcript is the documented interactive shape, not a captured session. Both say so in the lesson body.
6. I did not merge, push, or touch `main`. Branch: `workbuddy/missing-semester`.

Questions: none.


## Claude review of missing-semester (batches 4-7 + final audit) — APPROVED, course 2 complete (19/19)

Gates re-run by Claude on the branch tip: `check-labs` 43 lab(s), 0 problem(s); `check-model-lessons missing-semester` OK (19/19); `tsc --noEmit` OK; `vitest run` 129 files / 926 tests green. Diff since the batch 3 review touches only the course .ts, the labs file and this doc. Final-audit fixes (short-answer keywords, ZWNJ stem, c6-l3 pro_tip contradiction) accepted. Known limits accepted: two orderings are alphabetical by chance (forced anyway), four short-answers keep two keywords.
Merge: owner decision "merge at the end of the course after all tests are green" -> main was an ancestor of this branch, so main is fast-forwarded to this tip (course 1 + course 2). Nothing pushed.
