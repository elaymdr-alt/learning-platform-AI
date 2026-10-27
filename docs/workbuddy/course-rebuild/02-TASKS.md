# WorkBuddy task list (ordered; do them in this order, one course at a time)

Order = `LEARNING_PATH` in `packages/content/src/academy/learning-path.ts`. A course starts only when the previous one is `APPROVED` in `03-CONTROL.md`.
Lesson counts: read them with `npx tsx scripts/academy/check-model-lessons.mts <course>` (it lists the lessons still in the old format).
Every task = bring each lesson of the course to the format in `01-INSTRUCTIONS.md` §4 and give it a lab (§5), in batches of at most 3 lessons, each batch reviewed by Claude before the next.

## Task 0: pilot (do this first; it proves the instructions work)

Course: `programming-foundations`. Lessons: `c1-l2`, `c1-l3`, `c3-l2`.
Inputs: the three finished reference lessons (`c1-l1`, `c3-l1`, `c5-l1`) and `d501982`.
Output: 3 lessons in the new format, 3 labs added to `labs/programming-foundations.ts`.
Checks: `check-labs` 0 problems; `check-model-lessons` no longer lists those 3; `npm run verify` green; commit on `workbuddy/programming-foundations`.
Then STOP: write the report in `03-CONTROL.md` and wait for the owner to bring Claude.

Notes for these lessons: `c1-l2` (mindset) and `c1-l3` (asking for help) are not code lessons. Use worked examples that show a concrete situation (e.g. a badly asked question rewritten into a good one) and `ordering`/`short-answer` labs. `c3-l2` is HTML (boilerplate and text): `html` code labs.

## Task 1: finish `programming-foundations`

Remaining lessons after the pilot: `c2-l1..3`, `c3-l3`, `c4-l1..3`, `c5-l2..3`, `c6-l1..3`, `c7-l1..3`, `c8-l1..3` (21 minus the 3 pilot lessons). Batches of 3 in chapter order.
Rules specific to this course: labs for chapter 2 (terminal, install, Linux/WSL) are `ordering`/`short-answer` (no code runs in a shell here). Chapters 3-4 are `html` code labs (CSS tests assert on `sol.html` text, e.g. a `<style>` block contains a given rule). Chapters 5-7 are `typescript` code labs (the course teaches JavaScript; labs use `export function` with plain JS-compatible code). Chapter 8 project: `short-answer` / `ordering` labs about reading and structuring a project; no big code.
Done when: `check-model-lessons programming-foundations` prints `OK`, `check-labs` 0 problems, verify green, status `APPROVED` by Claude.

## Tasks 2..N: remaining courses in path order

For each course below: same procedure. First run `check-model-lessons <course>` for the lesson list. Choose lab language by what the course teaches (python / typescript / html; use `ordering` / `short-answer` for tool or concept lessons such as Git workflows or system design). The lab must be solvable by the commands the runner supports (python, typescript on Node, html text tests); anything that needs a network, a database server, Docker, or a shell is NOT a code lab: make it a conceptual lab instead.

2. `missing-semester`
3. `git`
4. `python`
5. `html-css`
6. `javascript`
7. `dsa`
8. `algorithmic-thinking`
9. `sql`
10. `fastapi`
11. `api-security`
12. `nodejs`
13. `system-design`
14. `project-design`
15. `security-101`
16. `kubernetes-hard-way`
17. `typescript`
18. `react`
19. `ui-ux`
20. `data-science`
21. `ml-foundations`
22. `ai-for-beginners`
23. `smol-course`
24. `llm-prompting`
25. `genai-apps`
26. `rag`
27. `ai-agents`
28. `mcp-for-beginners`
29. `deep-learning-d2l`
30. `deep-rl`
31. `rust-book`
32. `mobile`
33. `android-kotlin`

Notes: `algorithmic-thinking` is optional (after `dsa`). `sql`, `fastapi`, `api-security`, `kubernetes-hard-way`, `mobile`, `android-kotlin`: no database, server, Docker or device runs here, so use conceptual labs (`ordering` / `short-answer`) or pure-code labs only. The AI courses (from `data-science` on) use python labs that need no network or API key: never a real model call.

The four courses `github-copilot-pair-programming`, `web-dev-for-beginners`, `fullstack-open`, `langgraph-langsmith` are not registered yet and are out of scope.

## Per-batch acceptance (Claude's checklist; the owner brings Claude after each batch)

1. `03-CONTROL.md` has the batch report with pasted command output.
2. Diff touches only the course `.ts`, its labs file, `labs/index.ts`, and the docs.
3. Claude reads every new field and every lab against `01-INSTRUCTIONS.md` §6 and writes `APPROVED` or a numbered list of fixes in `03-CONTROL.md`.
4. Fixes are done by WorkBuddy in the same branch, then re-reviewed. When the whole course is `APPROVED`, the owner merges the branch (Claude does not merge on its own).
