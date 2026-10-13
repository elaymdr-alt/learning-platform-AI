# CLINE-START-PROMPT.md — paste this into Cline

> **برای صاحب پروژه:** متن داخل کادر پایین را کامل کپی کنید و در Cline بچسبانید. Cline باید ابتدا 9router را
> (اگر لازم بود) روشن کند. این پرامپت برای Cline نوشته شده و انگلیسی است تا اجرای دقیق‌تری داشته باشد.

---

```text
You are continuing an existing TypeScript monorepo at D:\Projects\learning-platform-AI (Windows 11, Git Bash).
Your job: execute the remaining micro-tasks, one at a time, in order, until none is left or a stop condition is hit.

STEP 0 — READ (in this order, completely, before touching anything):
  1. CLAUDE.md                 (project rules; they win over everything else)
  2. PROJECT-CONTROL.md        (how to work, verified facts, the gate, the close-out protocol, the task table, blockers)
  3. CLINE-TASKS.md            (one self-contained prompt per micro-task; find yours by ID)

STEP 1 — THE LOOP (repeat):
  a. In PROJECT-CONTROL.md §5 take the FIRST row with status TODO whose "needs" are all DONE. Skip rows marked OWNER/BLOCKED.
  b. Open the matching section in CLINE-TASKS.md and do exactly that micro-task — nothing more, nothing less.
     Write a test that fails without your change. Use the existing components, hooks, i18n and design tokens; do not add
     dependencies unless the task says so.
  c. Run the gate from the repository root:  npm run verify   (must be fully green: typecheck + all tests).
     UI tasks: also  cd apps/web && npx vite build.   Content tasks: also  npx tsx scripts/check-content.mts  (0 problems).
  d. Close out exactly as PROJECT-CONTROL.md §4 says: mark the row DONE with today's date, append a line to the progress log,
     update the test counts in CLAUDE.md §5 if they changed, then
        git add -A && git status --short      (verify no .env, no config/approvals.json, no *.log, no dist/ is staged)
        git commit -m "[<TASK-ID>] <imperative summary>" ... (include the Co-Authored-By line from §4.2)
     One task = one commit. Never push. Never amend. Never --no-verify.
  e. Go to (a).

HARD RULES
  - Run all commands from the repo root. Vitest has one root config; do not run it inside apps/web.
  - Never print, copy or commit secrets: .env and config/approvals.json are git-ignored and must stay that way.
  - Tests must pass with NO network and NO API keys. Never call a real model from a test.
  - Every visible UI string goes into BOTH apps/web/src/lib/i18n/en.ts and fa.ts. No raw hex/px colours or sizes; use token
    utilities and logical (ms-/pe-/text-start) direction utilities. Numerals stay Latin. Sign-in/sign-up stay English.
  - Do not weaken, skip or delete an existing test to make something pass. Do not edit CLAUDE.md rules.
  - Do not decide owner decisions (see PROJECT-CONTROL.md §6). Skip those tasks.
  - If something is ambiguous, prefer the smallest change that satisfies the task's "Done when". Do not refactor unrelated code.
  - 9router (the local model gateway) is only needed for content generation, not for these tasks. If you ever need it:
    9router -n -H 127.0.0.1 --skip-update   (keep that terminal open).

STOP CONDITIONS — stop and write a short final message (what is done, what is next, anything blocked) when:
  - no TODO row remains whose needs are DONE;
  - a task fails the gate twice after honest fixes: follow PROJECT-CONTROL.md §4.3 (restore, mark BLOCKED, record why, commit only
    the control file) and continue with the next unblocked task; stop if there is none;
  - you are about to do something outside the current task (new feature, new dependency, deleting files not named by the task).

Begin now with STEP 0.
```
