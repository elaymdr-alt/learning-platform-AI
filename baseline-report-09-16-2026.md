# E0 Baseline Report — 2026-09-16

Scope: MT-E0-01…05. Repository audit, test verification, worker verification,
architecture drift check, using `audit-09-15-2026.md` and `ub-doc-master.md` /
`sub-doc-phase01…13` as the source of truth. No code or architecture changed.

## 1. Current state

Single commit on `main` (`df50faf start-in-cline`) contains the full workspace:
19 packages, 2 apps (`api`, `worker`). This already includes the work recorded in
`audit-09-15-2026.md` addenda I and II (data lifecycle, spaced review/pacing,
workflow-recovery sweeper, experimentation framework, load tests, PostgreSQL
adapter) — the repository is not behind the audit document.

## 2. Verified tests (MT-E0-02)

`npm run verify` (typecheck + `vitest run`): **typecheck clean, 25 test files,
260/260 tests passed**, 3.09s. Matches `audit-09-15-2026.md` §8 exactly and
`docs/phase-status.md` (which cites 260). No failures, no warnings.

## 3. Worker verification (MT-E0-03)

Ran `apps/worker/src/main.ts` once against the default (memory / stub / observe /
dry-run) configuration. All 6 registered jobs completed with `status: "ok"` and no
failures: `retention_scan`, `evaluate_decision_outcomes`, `cost_aggregation`,
`evaluation_run` (release gate → `pass`), `data_lifecycle_scan` (dry run, as
configured by default), `workflow_recovery` (report-only, 0 scanned — empty store).
No anomalies against a fresh in-memory store.

## 4. Architecture drift check (MT-E0-04)

Cross-checked `docs/phase-status.md`, `docs/architecture/module-map.md`, README and
`docs/operations/runbook.md` against the packages actually present
(`learning-flow`, `content`, `experimentation`, `persistence/postgres.ts`,
`orchestration/recovery.ts`) and the verified test count (260). **No drift found** —
documentation already reflects the current implementation (this matches D1–D5 in
`audit-09-15-2026.md` being marked repaired in addendum I).

One item worth a technical note, not a drift: `docs/phase-status.md` still marks
"Replanning-trigger catalogue (master §14 events)" as contract-only. Traced this
directly — every one of the 9 documented replanning conditions (new evidence,
mastery-gate failure, retention decay, repeated failure, prerequisite discovery,
goal change, staleness/inactivity, high uncertainty) is already a live, continuous
input to `packages/intelligence/src/priority.ts` (`extractFeatures` in
`features.ts`), so the *behavior* the sub-doc asks for ("replan on X, don't replan
on trivial interactions") is implemented and tested. What's genuinely missing is
only the discrete `ReplanningTriggered` / `LearningPlanReplanned` **event
emission** for the append-only audit trail — declared in the event union and in
one workflow's `emits` list, but never constructed anywhere in runtime code. This
is a legitimate, narrow internal gap (see §6).

## 5. Genuine blockers (unchanged from the audit, reconfirmed)

Per ADR-0006, exactly **2 of 7** technology decisions are cost-approved (language
runtime, schema validation — both free/OSS). Five remain deferred pending explicit
owner approval, each because it either costs money directly or requires standing
up paid/managed infrastructure:

| Decision | What it blocks |
|---|---|
| `prv_persistence-postgres` | Live PostgreSQL, restore rehearsal, E2-03/04/05 |
| `prv_vector-store` (pgvector) | Retrieval beyond the in-memory adapter |
| `prv_model-provider` | All Teacher Agent *content* behavior — explain, practice generation, diagnosis (E3-02…09), assessment item generation (E4-01/02) |
| `prv_observability-otlp` | Exported tracing/metrics beyond local logs (E6-04) |
| `prv_workflow-runtime` | Managed workflow execution (currently in-process, which is fine at current scale) |

Everything downstream of these — E2 activation tasks, most of E3, real staging/
production (E6-02/03), soak testing against a live system (E7) — is blocked until
the owner makes an explicit paid-dependency decision. **This is a financial
decision, not a technical one; flagged separately, not decided here.**

## 6. Confirmed internal gaps (non-financial, actionable now)

1. `ReplanningTriggered` / `LearningPlanReplanned` events are declared but never
   emitted (§4). Narrow, contained fix inside `@lpa/intelligence` /
   `@lpa/orchestration`.
2. Phase 11 evaluation datasets: only `recommendation.json` exists. Teaching,
   diagnostic, assessment-validity and question-quality datasets are not started
   and do not require a model provider to author (same pattern as the existing
   authored `@lpa/content` packs).
3. Online evaluation metrics/monitoring (phase 11 §18, E4-08) — not started; can be
   built on the existing `@lpa/observability` boundary without new infrastructure.
4. Learner-facing UI (E5) — deferred by design, no code yet; large scope, no direct
   cost.

## 7. Recommended execution order from here

1. E1 series — re-verified, no changes needed (spaced review, pacing, recovery
   sweep, documentation are all already implemented and current; regression suite
   is green). Report PASS, no commits.
2. E2-01/E2-02 (audit ADR-0006, prepare — not activate — an approval artefact) —
   actionable now, no cost.
3. §6 items 1–3 above (replanning-event emission, evaluation datasets, online
   metrics) — actionable now, no cost.
4. E5 (UI foundation) — actionable now, no direct cost, large scope.
5. Everything gated by the financial decision in §5 — paused pending owner
   approval.

---
*Produced by inspection of code, tests and specification documents on 2026-09-16.
Reproduce with `npm run verify` and a manual `tsx apps/worker/src/main.ts` run.*
