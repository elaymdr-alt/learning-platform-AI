# Phase status and requirement traceability

Every phase document (`docs/archive/sub-docs/sub-doc-phase01` … `sub-doc-phase13`)
is a specification. This file records, for each phase, what is implemented today,
where it lives, and which test proves it.

Legend: **Implemented** (works and is tested) · **Contract only** (schema/interface
exists, behaviour is deliberately stubbed) · **Deferred** (awaiting approval, see
`docs/adr/ADR-0006`).

Run `npm run verify` to reproduce every claim below.

---

## Product surface as of 2026-10-14

| Capability | Status | Where |
|---|---|---|
| Bilingual UI (English/Persian, RTL, Vazirmatn) | Implemented | `apps/web/src/lib/i18n/` |
| Explore catalogue and enrolment | Implemented | `pages/ExplorePage.tsx` |
| Learning session (material, questions, feedback, placement banner) | Implemented | `pages/LearnPage.tsx` |
| Progress page and decision journal | Implemented | `pages/ProgressPage.tsx`, `GET /v1/learners/{id}/decisions` |
| AI mentor "Explain this" with deterministic fallback, rate-limited | Implemented | `apps/api/src/mentor.ts`, ADR-0012 |
| Free model provider (9router, `learning` combo) behind the approval gate | Implemented | ADR-0011 |
| Login/signup throttle (in-process) | Implemented | `apps/api/src/app.ts` |
| Missed-learning detection (record only, no delivery) | Implemented | `apps/worker/src/jobs.ts` |
| Course content: 34 domains; all 34 hand-written (AI x7, Python, mathematics and 25 more) | Implemented / drafts | `packages/content/src/` |
| Today page: two-hour plan, focus timer, streak (home) | Implemented | `pages/TodayPage.tsx`, `GET …/today` |
| Real Python practice: 16 exercises (core + finance track ending in a backtester), tests run locally | Implemented | `packages/content/src/exercises/`, `apps/api/src/coach/runner.ts`, ADR-0013 |
| Socratic tutor chat and explain-back grading | Implemented | `pages/TutorPage.tsx`, `apps/api/src/coach/tutor.ts` |
| Assessor report: level, study week, practice, weak skills, recommendations, Persian YouTube searches | Implemented | `pages/CoachPage.tsx`, `apps/api/src/coach/report.ts` |
| Persian is the default interface language | Implemented | `lib/i18n/index.tsx` |
| Persian course content/scoring | Owner decision | `PROJECT-CONTROL.md` |

---

## Phase 01 — Adaptive Learning Decision Architecture

Sub-doc scope: learning-need detection, multidimensional priority, prerequisite-aware
decisioning, next-best-learning-action selection, replanning triggers, uncertainty
handling, explainable decisions; the `LearningDecision` object (§16) and its
traceability chain (§19).

| Requirement | Status | Where | Proof |
|---|---|---|---|
| `LearningDecision` contract with rationale, evidence refs, confidence, constraints, policy version, state reference, outcome reference | Implemented | `packages/contracts/src/decision.ts` | `packages/contracts/src/contracts.test.ts` |
| Learning-need detection from learner state | Implemented | `packages/intelligence/src/features.ts` | `intelligence.test.ts` → "derives bounded signals…" |
| Multidimensional priority (gap, importance, prerequisite, goal, retention, regression, uncertainty, repeated failure, staleness, impact) | Implemented | `packages/intelligence/src/priority.ts` | `intelligence.test.ts` → "is a weighted mean…", "ranks an unmet prerequisite above a healthy skill" |
| Candidate actions → policy filter → next best action | Implemented | `packages/intelligence/src/candidates.ts`, `engine.ts` | `intelligence.test.ts` → "selects the highest-priority skill…", "records a non-blocking constraint…" |
| Prerequisite-aware decisioning with recorded constraints | Implemented | `engine.ts`, `@lpa/curriculum` gates | `intelligence.test.ts`, `curriculum.test.ts` |
| Uncertainty handling: gather evidence instead of teaching | Implemented | `engine.ts` (`assessment` decision) | `intelligence.test.ts` → "asks for evidence instead of teaching when nothing is known" |
| "Do not replan after every trivial interaction" → hold decision below the policy floor | Implemented | `engine.ts` (`hold`) | `intelligence.test.ts` → "holds instead of interrupting…" |
| Decision traceability: outcome reference recorded when the recommendation is evaluated | Implemented | `packages/intelligence/src/outcome.ts`, `apps/worker/src/jobs.ts` | `jobs.test.ts` → `evaluate_decision_outcomes` |
| Decision quality metrics (§18) | Implemented | `outcome.ts` (`computeDecisionQualityMetrics`); surfaced online by the `decision_quality_metrics` worker job (phase 11 §16) | `intelligence.test.ts`, `jobs.test.ts` |
| Independent `LearningDecision` records persisted with the cited state version | Implemented | migration `0002`, `@lpa/persistence` | `persistence.test.ts`, `api.test.ts` |
| Replanning-trigger catalogue (master §14 events) | Contract only | `packages/contracts/src/events.ts` | `packages/events/src/events.test.ts` |

## Phase 02 — Learning Path & Curriculum Architecture

Sub-doc scope: curriculum graph, prerequisites, mastery gates, path generation and
revision, sequencing/pacing/review (§16–§18).

| Requirement | Status | Where | Proof |
|---|---|---|---|
| Directed prerequisite graph with cycle rejection | Implemented | `packages/curriculum/src/graph.ts` | `curriculum.test.ts` → topological order, cycle rejection, self-edge, divergence detection |
| Mastery gates that are not satisfied by content consumption | Implemented | `graph.ts` (`evaluateMasteryGate`) | `curriculum.test.ts` → "requires mastery, confidence and evidence count together", "rejects a unit that declares no skills" |
| Path generation blocked by unmet hard prerequisites, with reasons | Implemented | `packages/curriculum/src/path.ts` | `curriculum.test.ts` → "blocks a unit whose hard prerequisite is not mastered" |
| Path revision preserving completed evidence | Implemented | `path.ts` (`revisePath`) | `curriculum.test.ts` → "preserves completed evidence and only advances the remaining plan" |
| Review policy (spaced review, intervals, retention floor) | Implemented | `packages/learning-flow/src/review.ts` (`buildReviewSchedule`), unit `review_policy` from `packages/contracts/src/curriculum.ts` | `review.test.ts` (8 cases) → retention-floor breach, interval elapse, interval escalation per successful review, reset after a failed review; API `GET /v1/learners/{id}/reviews` in `api.test.ts` |
| Pacing | Implemented | `review.ts` (`buildSessionPlan`) driven by `LearningPlan.pacing` | `review.test.ts` → pays review debt first, falls back to schema defaults, caps review so new material is never starved; API `GET /v1/learners/{id}/session-plan` in `api.test.ts` |

## Phase 03 — Learning Activity & Teaching Flow

Sub-doc scope: activity taxonomy, Teacher Agent teaching lifecycle, lesson/practice/
problem/review loops, evidence capture, mastery checks, learner-facing UX flow
(§16–§17).

| Requirement | Status | Where | Proof |
|---|---|---|---|
| Nine activity types with capability aspect and evidence ownership | Implemented | `packages/activities/src/taxonomy.ts` | `activities.test.ts` |
| "Choose activity type from the gap rather than always explaining" | Implemented | `selectActivityType` (11 ordered rules R1–R11) | `activities.test.ts` (5 selection cases) |
| Teaching loop state machine with legal-transition enforcement | Implemented | `packages/activities/src/teaching-loop.ts` | `activities.test.ts` → full loop, failed check → adapt, skip refusal, close refusal |
| Checkpoint stages so a flow can resume after disconnect | Implemented | `CHECKPOINT_STAGES` | `activities.test.ts` |
| Evidence capture from an activity | Implemented | `apps/worker` + `@lpa/learner-state` path; workflow `capture_evidence` | `api.test.ts`, `learner-state.test.ts` |
| Executable teaching loop over HTTP (enroll → start → answer → feedback) | Implemented | `packages/learning-flow`, `apps/api` flow routes | `learning-flow.test.ts`, `api.test.ts` |
| Authored content packs feeding activities, the question bank and retrieval | Implemented | `packages/content` (Python, Mathematics) | `content.test.ts` |
| Learner-facing visual UX | Implemented (foundation) | `apps/web` — Vite + React 19 SPA: signup, login, app shell, dashboard, settings, pricing, profile, and a coming-soon route, against real `/v1/auth/*` endpoints; the signed-in pages are bilingual (English/Persian, right-to-left, self-hosted Vazirmatn; login/sign-up stay English-only; numerals Latin) via `apps/web/src/lib/i18n`; the UI is a single hand-written component system on `design-system/novalearn/MASTER.md` tokens | 37 Vitest files / 222 tests (`apps/web/src/**/*.test.tsx`); `MasteryChart.test.tsx`, `DashboardPage.test.tsx`, `TextField.test.tsx` → token binding, mastery percentages, loader semantics |

## Phase 04 — Learner Model & Learning State Evolution

Sub-doc scope: canonical learner state, skill/concept mastery representation,
confidence and uncertainty, retention and regression, state update rules and history
(§16–§17).

| Requirement | Status | Where | Proof |
|---|---|---|---|
| Canonical, versioned, immutable state snapshots | Implemented | `packages/learner-state/src/service.ts`, migration `0001` | `learner-state.test.ts`, `persistence.test.ts` |
| Skill state fields: mastery, confidence, evidence count, last evidence, retention, trend, prerequisite status, version, change reason | Implemented | `packages/contracts/src/learner-state.ts` | `contracts.test.ts` |
| Deterministic estimation with evidence-attributed updates | Implemented | `packages/learner-state/src/estimation.ts` | `learner-state.test.ts` (step size, adaptation, no-certainty) |
| Uncertainty from thin or conflicting evidence | Implemented | `saturate` + disagreement discount | `learner-state.test.ts` → "discounts confidence when the observation disagrees" |
| Retention decay | Implemented (idempotent) | `applyRetentionDecay` | `learner-state.test.ts` → halving, idempotency |
| Regression detection | Implemented | `signalsFor` → `RegressionDetected` | `learner-state.test.ts` |
| Change reason taxonomy | Implemented | `ChangeReasonSchema` | `contracts.test.ts` |

## Phase 05 — Learning Intelligence & Decision Engine

Sub-doc scope: intelligence signals, decision features and ranking, recommendation
explanations, prediction boundaries, feedback loops and quality metrics (§16–§17).

| Requirement | Status | Where | Proof |
|---|---|---|---|
| Six separated layers | Implemented | features → state (phase 04) → priority → candidates → rationale → outcome | `intelligence.test.ts` |
| Decision features as bounded, documented signals | Implemented | `packages/intelligence/src/features.ts` | `intelligence.test.ts` (all signals in [0,1]) |
| Recommendation explanation from score contributions | Implemented | `priority.ts` (`buildRationale`) | `intelligence.test.ts` |
| Prediction boundary: no model in the decision path | Implemented | `engine.ts` imports no gateway; `provenance.method = deterministic` | `api.test.ts` → decision provenance assertion |
| Decision feedback: every recommendation eventually evaluated | Implemented | `outcome.ts` + worker job | `jobs.test.ts` |
| Calibration metric | Implemented | `confidence_calibration_error` | `intelligence.test.ts` |

## Phase 06 — Platform / System Architecture Refinement

Sub-doc scope: service boundaries, control/data plane, sync/async boundaries, APIs,
workflows and event contracts, resilience, scaling topology (§16–§17).

| Requirement | Status | Where | Proof |
|---|---|---|---|
| Service/plane boundaries | Implemented | `docs/architecture/module-map.md`, workspace packages | `tsc` dependency graph + tests |
| Synchronous vs asynchronous boundary declared per workflow | Implemented | `WorkflowDefinition.synchronous_boundary` (11 workflows) | `orchestration.test.ts` |
| Durable workflow engine with checkpoint/retry/idempotency/dead-letter | Implemented | `packages/orchestration/src/workflow-engine.ts` | `orchestration.test.ts` (8 cases) |
| Policy boundary and domain routing | Implemented | `packages/orchestration/src/policy.ts` | `orchestration.test.ts` |
| Event contracts | Implemented | `packages/contracts/src/events.ts`, `@lpa/events` | `events.test.ts` |
| Horizon of events not emitted, because their producers are not built yet: full 11 workflows declared, 4 wired end-to-end | Contract only | `packages/orchestration/src/definitions.ts` | `orchestration.test.ts` (definition validation) |

## Phase 07 — Data Architecture & Persistence

Sub-doc scope: canonical entities, relational/document/search/vector
responsibilities, event and history storage, lifecycle and versioning, indexes,
consistency and recovery (§16–§18).

| Requirement | Status | Where | Proof |
|---|---|---|---|
| Canonical entities and cross-phase data contract | Implemented | `packages/contracts/src/*`, `docs/architecture/module-map.md` | `contracts.test.ts` |
| Repository contracts with explicit ownership | Implemented | `packages/persistence/src/repositories.ts` | `persistence.test.ts` |
| Append-only evidence and event stores | Implemented | in-memory adapter invariants | `persistence.test.ts` |
| Versioned state snapshots (history never overwritten) | Implemented | `learner_state_snapshot` | `persistence.test.ts` |
| Transactional outbox (no phantom events) | Implemented (ordering contract) | `packages/persistence/src/unit-of-work.ts` | `persistence.test.ts` → commit/failure/serialisation |
| Physical schema for all 20+ canonical entities | Implemented (DDL) | `packages/persistence/migrations/0001–0005` | applied by the PostgreSQL adapter |
| PostgreSQL adapter (row mappings, append-only invariants, erasure) | Implemented behind ADR-0006 (erasure covers the learning-domain rows and the identity tables — `learner_profile` always; `app_user`/`user_credential`/`auth_session` when it was the account's last profile; see the runbook's data-lifecycle section) | `packages/persistence/src/postgres.ts` (`createPostgresDataStore`) | `postgres.test.ts` (13 cases: gate, round-trips, DDL/mapping agreement, SQL invariants, purge); `platform.test.ts` |
| Postgres **driver** binding and live-database verification | Implemented | `prv_persistence-postgres` is `approved` (`docs/governance/technology-approvals.md`); real `pg` driver bound via `createPgSqlClient`, verified against a live local PostgreSQL (`lpa-postgres`, port `5532`) | `platform.test.ts` → approved set asserted; `pg-client.smoke.ts` |
| Account system entities (`app_user`, `learner_profile`, `user_credential`, `auth_session`) — signup, login, session auth, learner-profile provisioning | Implemented (the legacy `x-learner-id` header remains an unauthenticated bypass of session auth — see runbook's Known operational gaps) | migration `0005`, `packages/persistence/src/postgres-accounts.ts` and `in-memory-accounts.ts`, `@lpa/accounts` (`hashing.ts`, `auth-service.ts`), `/v1/auth/*` routes | `postgres-accounts.test.ts`, `in-memory-accounts.test.ts`, `accounts` package's `hashing.test.ts` and `auth-service.test.ts`, `api.test.ts` |
| Vector storage (pgvector, HNSW) | Deferred (DDL present, commented) | migration `0003` end block | `platform.test.ts` |
| Retention/archival/deletion policy (§17) | Implemented (both adapters; dry-run by default; erasure covers the learning-domain rows plus the identity tables — learner_profile always, app_user/user_credential/auth_session when it was the account's last profile) | `packages/contracts/src/lifecycle.ts`, `apps/worker/src/jobs.ts` (`data_lifecycle_scan`), `InMemoryDataStore.purgeLearner`, `LearnerStateService.archiveLearner` | `jobs.test.ts` → lifecycle cases, `persistence.test.ts` → erasure, `platform.test.ts` → policy guard |
| Lifecycle policy versioned and validated at boot | Implemented | `DataLifecyclePolicySchema`, `LPA_LIFECYCLE_*` config + cross-field guard | `contracts.test.ts`, `platform.test.ts` |
| Erasure auditable after the data is gone | Implemented | append-only `lifecycle` repository + `LearnerDataErased` event | `persistence.test.ts`, `jobs.test.ts` |

## Phase 08 — AI / Agent Runtime Architecture

Sub-doc scope: agent contracts, runtime and orchestration, tools and permissions,
context/memory strategy, model routing and guardrails (§16–§18).

| Requirement | Status | Where | Proof |
|---|---|---|---|
| Full agent contract (mission, schemas, tools, memory, permissions, model policy, guardrails, failure behaviour) | Implemented | `packages/contracts/src/agent.ts` | `contracts.test.ts` |
| 34 Teacher Agents generated from the domain catalogue | Implemented | `packages/agent-runtime/src/teacher-agents.ts` | `agent-runtime.test.ts` |
| Least-privilege tool access (allowlist + permissions, both checked) | Implemented | `packages/agent-runtime/src/tools.ts` | `agent-runtime.test.ts` (4 cases) |
| Runtime with input/output schema validation and retry | Implemented | `packages/agent-runtime/src/runtime.ts` | `agent-runtime.test.ts` (9 cases) |
| Degradation to a deterministic response when a provider fails | Implemented | `runtime.ts` + `StubModelGateway` | `agent-runtime.test.ts` → "degrades to a deterministic response…" |
| Every attempt audited, including refusals and failures | Implemented | `onExecution` hook, `AgentExecution` | `agent-runtime.test.ts` |
| Validated handoff envelope | Contract only | `packages/contracts/src/agent.ts` | `contracts.test.ts` |
| Agent memory/context implementation | Contract only | `AgentDefinition.memory_policy` | — |
| Teacher Agent *content* behaviour (explain/practice generation) | Not started | requires an approved model provider | — |

## Phase 09 — Technology Stack & Infrastructure Decision

Sub-doc scope: implementation stack, database/search/vector, model/provider
strategy, deployment/runtime, cost and operational trade-offs (§16–§19).

| Requirement | Status | Where | Proof |
|---|---|---|---|
| Technology decision record consumed by phase 10 | Implemented | `packages/platform/src/technology-decisions.ts` | `platform.test.ts` |
| Approval vs deferral per dependency | Implemented | same + ADR-0006 | `platform.test.ts` → approved set asserted |
| Cost observability separate from cost policy | Implemented | `packages/contracts/src/cost.ts`, `@lpa/observability` | `observability.test.ts` |
| Model routing by task class | Implemented | `routeTask` | `observability.test.ts` |
| Provider/model selection itself | Deferred by design | `prv_model-provider` | `platform.test.ts` |

## Phase 10 — Implementation Architecture

Sub-doc scope: repository/module architecture, API contracts, implementation
boundaries, testing architecture, CI/CD and development standards (§16–§19).

| Requirement | Status | Where | Proof |
|---|---|---|---|
| Repository structure and module boundaries | Implemented | 19 production packages + `test-support` + 2 apps, `docs/adr/ADR-0003` | `npm run typecheck` |
| API contracts | Implemented | `apps/api/src/app.ts` routes | `api.test.ts` (15 cases) |
| Testing pyramid | Implemented | unit (colocated), contract, workflow, integration (HTTP), concurrency/load (in-process), adversarial (evaluation dataset) | `npm test` → 301 tests |
| CI/CD | Implemented | `.github/workflows/ci.yml` | CI run |
| Cross-phase contract verification (§19) | Implemented | `packages/contracts` + phase tests | `contracts.test.ts` |
| Migration strategy | Implemented (forward-only SQL) | `packages/persistence/migrations` | — |

## Phase 11 — Evaluation, Quality & Safety

Sub-doc scope: offline datasets, online metrics, assessment/question evaluation,
agent/RAG evaluation, safety and release gates (§16–§17).

| Requirement | Status | Where | Proof |
|---|---|---|---|
| Offline evaluation datasets as versioned artefacts | Implemented | `packages/evaluation/src/datasets*` (recommendation, safety, assessment, teaching, agent_behavior, diagnostic, question_validation) | `evaluation.test.ts` |
| Evaluation harness recording every run | Implemented | `packages/evaluation/src/harness.ts` | `evaluation.test.ts` |
| Adversarial case included in every dataset | Implemented | each dataset's `adversarial: true` case | `evaluation.test.ts` |
| Release gate failing closed | Implemented | `evaluateReleaseGate`, `required_evaluator_kinds: ['recommendation','safety','assessment','teaching','agent_behavior','diagnostic','question_validation']` | `evaluation.test.ts` (3 cases), `jobs.test.ts` |
| Reference evaluators for all seven kinds above | Implemented | `packages/evaluation/src/evaluators.ts` — each runs the real deterministic component (`@lpa/assessment` scoring, `@lpa/activities` teaching-loop transitions, `@lpa/agent-runtime` `ToolRegistry` least-privilege gate, `@lpa/learner-state` `estimateState`, a structural question-quality check grounded in the scorer's own tokenisation invariant) against recorded expectations | `evaluation.test.ts`, `jobs.test.ts` |
| Online metrics | Implemented | `apps/worker` job `decision_quality_metrics` recomputes the same phase 01 §18 metrics (acceptance, mean mastery delta, unnecessary switching, prerequisite violations, repeated-gap rate, confidence calibration) from every decision recorded across every learner, on the same schedule as the other observability jobs | `jobs.test.ts` |
| Dashboards | Not started | metrics are reported via the job log today; no visualisation layer | — |

## Phase 12 — Deployment, SRE & Operations

Sub-doc scope: environments, deployment topology, monitoring/alerting,
backup/recovery, incident management and SLOs, plus the interaction/streaming
contract (§16–§18).

| Requirement | Status | Where | Proof |
|---|---|---|---|
| Environment-specific configuration and secrets | Implemented | `packages/platform/src/config.ts`, `.env.example` | `platform.test.ts` (7 cases) |
| Local topology | Implemented | `ops/docker-compose.yml` | — |
| Streaming contract: session vs state separation, cancellation, finalization | Implemented | `apps/api/src/streaming.ts` | `api.test.ts` (3 cases) |
| Reconnect never duplicates durable evidence | Implemented | `SessionRegistry.finalize` claim | `api.test.ts` |
| Recovery of incomplete workflows after restart | Implemented (engine + scheduled sweeper) | `WorkflowEngine.resume`, `packages/orchestration/src/recovery.ts`, worker job `workflow_recovery` | `orchestration.test.ts`, `recovery.test.ts` (6 cases), `jobs.test.ts` |
| Concurrency and load behaviour of the read path (§16) | Implemented (in-process, no deployed environment) | `apps/api/src/load.test.ts` | `load.test.ts` (6 cases) → operational burst, bulk authorization, learner-state isolation under concurrent enrolment, duplicate evidence never double-counted, end-to-end teaching loop for several learners at once |
| SLOs, alerting, backup/restore procedures | Documented only | `docs/operations/runbook.md` | — |
| Admission of a production database | Implemented for local development | `prv_persistence-postgres` is `approved`; activated against a local PostgreSQL 16 via Docker (`lpa-postgres`, port `5532`) — staging/production database provisioning remains undone | `platform.test.ts`, `postgres.test.ts`, `docs/operations/runbook.md` |

## Phase 13 — MLOps, Continuous Improvement & System Evolution

Sub-doc scope: model/prompt/version lifecycle, continuous evaluation,
experimentation, feedback-driven improvement, architecture evolution and ADR
lifecycle (§16–§17).

| Requirement | Status | Where | Proof |
|---|---|---|---|
| Versioned artefacts (prompt, agent definition, model, knowledge, assessment, policy, dataset, scoring formula) | Implemented | `packages/governance/src/registries.ts` | `governance.test.ts` |
| No silent overwrite: identical content idempotent, different content rejected | Implemented | `VersionedRegistry.register` | `governance.test.ts` |
| One active version, explicit activation, rollback | Implemented | `activate`, `rollback` | `governance.test.ts` |
| ADR lifecycle with supersession | Implemented | `packages/governance/src/adr.ts` | `governance.test.ts` |
| Continuous improvement jobs | Implemented | `apps/worker/src/jobs.ts` | `jobs.test.ts` |
| Experimentation framework (A/B, shadow traffic) | Implemented | `packages/experimentation` (`ExperimentRouter`, `ShadowEvaluator`, `ExperimentationService`) | `experimentation.test.ts` (15 cases) |
| Experiments never alter the learner-visible decision | Implemented | shadow comparisons are observations; `routePolicy` is the only traffic-affecting path | `experimentation.test.ts` → "compares a candidate policy without touching the served decision", "does not assign traffic for a non-running experiment"; ADR-0010 |
| Policy routing on live decisions (shadow traffic) | Implemented | `apps/api/src/app.ts` (`decideWithRouting`) → `ExperimentationService.routePolicy` / `observe`; no experiment registered at boot | `api.test.ts` → "serves the assigned policy and records a shadow comparison of the candidate" |
| Model/prompt lifecycle automation | Not started | needs an approved provider | — |

---

## Honest summary of what is not built

1. **Any real model provider.** Every AI-capable path is contract + deterministic
   stub. Teacher Agents cannot yet teach; assessment items cannot yet be generated.
2. **A production-grade PostgreSQL deployment.** `prv_persistence-postgres` is
   approved and activated: the real `pg` driver is bound, migrations `0001`–`0005`
   run against a local PostgreSQL 16 (Docker `lpa-postgres`, port `5532`), and
   signup/login have been verified end-to-end against it. What remains is
   staging/production provisioning, backup/restore rehearsal, and pgvector, which
   stays deferred.
3. **A learner-facing UI beyond the foundation.** `apps/web` now exists and its
   foundation scope (auth + app shell + dashboard, plus settings/pricing/profile)
   is implemented and tested — 37 Vitest files, 222 tests. What remains is the
   rest of the product surface: no plan model, entitlement, billing route, or
   update-profile endpoint, so `/pricing` shows "Not announced" with a
   deliberately disabled Subscribe button and `/profile` is read-only. The
   teaching loop and assessment items still have no visual client; that part of
   the experience is HTTP + SSE only.
4. **Production SRE.** No deployed environment, no dashboards, no alerting, no
   backup/restore rehearsal. `docs/operations/runbook.md` documents the intent.
5. **Load and soak testing against a deployed environment.** The read path has
   in-process concurrency tests; nothing has been measured under real traffic, so
   every SLO remains a target.
6. **Experiment traffic.** A/B assignment and shadow comparison are implemented and
   tested, but no experiment is registered against live decisions yet — that waits on
   an approved model provider (ADR-0010).

## Lesson labs (stage 1: foundation) — 2026-10-25

Built on branch `lesson-labs-foundation`: lab content types and validator (`packages/content/src/academy/lab.ts`), concepts per lesson, a pure session engine (`coach/lab-session.ts`), the lab judge with an honest deterministic fallback (`coach/lab-judge.ts`), the lab service and routes (`GET /labs/{lesson}`, `POST /labs/{lesson}/submit|restart`) and the lab page (`/app/practice/lesson/:lessonId`). No lab content exists yet (`LESSON_LABS` is empty): stage 2 builds chapter 1 and one HTML lesson of `programming-foundations`. Gates: `npm run academy:check-labs` (solutions pass, starters fail, scope) and `npm run academy:check-model-lessons -- <course>` (new lesson format). Judge model choice: `docs/superpowers/specs/2026-10-25-judge-speed-measurement.md`. Design: `docs/superpowers/specs/2026-10-24-model-course-and-lesson-labs-design.md`; plan: `docs/superpowers/plans/2026-10-25-lesson-labs-foundation.md`.
