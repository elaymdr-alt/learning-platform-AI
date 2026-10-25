# Control file for the Freebuff course rebuild

Freebuff writes the "Batch report" sections. Claude writes the "Review" sections. The owner changes `Status`.
Status values: `NOT_STARTED`, `IN_PROGRESS`, `WAITING_FOR_CLAUDE`, `FIXES_NEEDED`, `APPROVED`, `BLOCKED`.

## Course table

| # | Course | Lessons in new format | Status | Branch | Last commit |
|---|--------|-----------------------|--------|--------|-------------|
| 0 | programming-foundations (pilot: c1-l2, c1-l3, c3-l2) | 3/24 done before pilot (c1-l1, c3-l1, c5-l1) | NOT_STARTED | freebuff/programming-foundations | |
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

(none yet)
