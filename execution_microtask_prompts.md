# learning-platform-ai — Execution Micro-Task Prompts

Source of Truth: ub-doc-master + approved phase documents. These prompts are execution instructions, not architecture changes.
Rule: Cline must stop and report any architecture conflict; no Proposal becomes Approved without user approval.
Execution pattern: one micro-task at a time → verify → PASS → commit → next task.

## micro task MT-E0-01
**Repository Audit**
prompt:Audit the repository only. Inspect structure, packages, dependencies, scripts, git status, and current implementation state; make no code or architecture changes. Report findings, risks, and exact verification commands.

## micro task MT-E0-02
**Test Verification**
prompt:Run the existing verification/test suite without changing implementation. Record test count, pass/fail status, failures, warnings, and relevant commands. Do not fix anything in this task.

## micro task MT-E0-03
**Worker Verification**
prompt:Run the existing worker/job execution path without modifying code. Inspect retention, lifecycle, recovery, and job results; report failures, anomalies, and verification evidence.

## micro task MT-E0-04
**Architecture Drift Check**
prompt:Compare the current implementation against ub-doc-master and phase documents. Identify only concrete deviations or missing contracts; do not modify architecture or code. Report each finding with evidence.

## micro task MT-E0-05
**Baseline Report**
prompt:Using the completed E0 evidence, create a concise baseline report covering current state, verified tests, worker status, architecture drift, gaps, blockers, and recommended execution order. Do not implement changes.

## micro task MT-E1-01
**Internal Gaps**
prompt:Implement only the confirmed internal gaps identified by the approved architecture and E0 baseline. Preserve existing contracts and source-of-truth ownership; run focused tests and report exactly what changed.

## micro task MT-E1-02
**Spaced Review / Pacing**
prompt:Audit the existing Phase 02/03 implementation for the documented spaced-review and pacing contracts. If a confirmed gap exists, implement only that gap with tests; otherwise report PASS without changes.

## micro task MT-E1-03
**Workflow Recovery Sweep**
prompt:Implement or activate the documented workflow recovery sweep using the existing architecture. Preserve idempotency and state ownership; add focused tests and verify recovery behavior.

## micro task MT-E1-04
**Documentation Drift**
prompt:Update only documentation that is demonstrably stale relative to the verified implementation, including phase status/module mapping where applicable. Do not introduce new architecture or claims without evidence.

## micro task MT-E1-05
**Regression Test**
prompt:Run the full relevant regression suite after E1 changes. Fix only regressions caused by E1 work, preserve contracts, and report test evidence plus any remaining failures.

## micro task MT-E2-01
**ADR-0006 Audit**
prompt:Audit ADR-0006 and all current financial-gate evidence. Identify exactly what is approved, deferred, or blocked for PostgreSQL and model providers; do not activate paid/external services.

## micro task MT-E2-02
**Approval Record**
prompt:Prepare the required approval artefact/ADR update for any external dependency activation, using only documented project requirements and alternatives. Do not treat preparation as approval or activate anything.

## micro task MT-E2-03
**PostgreSQL Activation**
prompt:Only if explicit approval is already present, activate the existing PostgreSQL adapter without redesigning it. Preserve fail-closed behavior otherwise; verify configuration, connectivity boundaries, and tests.

## micro task MT-E2-04
**Migration Verification**
prompt:Verify existing database migrations, schema compatibility, rollback/replay expectations, and migration safety. Do not redesign schema; report evidence and fix only clearly authorized migration defects.

## micro task MT-E2-05
**Persistence Integration Tests**
prompt:Add or complete integration tests for the approved persistence path. Verify canonical ownership, durability, idempotency, and recovery without changing the data architecture.

## micro task MT-E2-06
**Model Provider Abstraction**
prompt:Audit and verify the existing model-provider abstraction against the approved agent/runtime contracts. Do not select or activate a provider; add only contract tests or minimal fixes required by existing architecture.

## micro task MT-E2-07
**Provider Activation**
prompt:Only after explicit financial/provider approval, activate the selected model provider through the existing abstraction. Preserve model independence, secrets isolation, validation, and fail-closed behavior.

## micro task MT-E2-08
**Provider Failure Tests**
prompt:Test provider timeout, rate limit, malformed output, unavailable service, retry, and fallback behavior using the existing contracts. Do not introduce a new provider or alter architecture.

## micro task MT-E3-01
**Teacher Runtime**
prompt:Implement the common Teacher Agent runtime required by the approved Phase 08 contract. Keep domain ownership unchanged, validate inputs/outputs, and add focused tests without creating new agents.

## micro task MT-E3-02
**Teaching Session**
prompt:Implement the Teacher teaching-session lifecycle using existing workflow and evidence contracts. Support session state, checkpoints, completion, failure, and traceability; do not redefine canonical learner state.

## micro task MT-E3-03
**Explain Capability**
prompt:Implement the Teacher Agent explain capability through the approved model/runtime boundary. Validate structured output and preserve evidence/audit requirements; add focused tests.

## micro task MT-E3-04
**Practice Capability**
prompt:Implement guided/independent practice behavior using the approved activity taxonomy and teaching loop. Produce validated activity outputs and learner-observable evidence without mutating canonical state directly.

## micro task MT-E3-05
**Answer Analysis**
prompt:Implement Teacher-side learner-answer analysis using the existing contracts. Return structured interpretation/evidence signals with confidence and provenance; deterministic services remain responsible for authoritative state.

## micro task MT-E3-06
**Evidence Generation**
prompt:Implement generation of structured learning evidence from Teacher interactions according to Phase 07 contracts. Validate provenance, schema, references, and deduplication; do not make evidence the learner state.

## micro task MT-E3-07
**Teacher-to-Evidence Contract**
prompt:Verify and enforce the Teacher Agent → Evidence handoff contract. Validate schema/version, traceability, permissions, evidence references, and failure behavior; add tests without changing ownership.

## micro task MT-E3-08
**Teacher-to-State Boundary**
prompt:Verify the deterministic boundary between Teacher output and canonical learner-state updates. Prevent direct agent mutation and test valid, invalid, duplicate, and conflicting evidence flows.

## micro task MT-E3-09
**One Domain Pilot**
prompt:Run one approved educational domain through the complete Teacher flow end-to-end. Use the existing domain/agent contract, record evidence and failures, and fix only defects required for this pilot.

## micro task MT-E3-10
**34-Domain Registration**
prompt:Register and verify all 34 approved Teacher Agents/domains using the existing common runtime and contracts. Do not create additional agents or alter the approved educational scope; add registration tests.

## micro task MT-E4-01
**Assessment Dataset**
prompt:Create the Phase 11 assessment evaluation dataset structure and representative cases using existing project contracts. Keep the dataset versioned, traceable, and suitable for offline regression; do not invent unsupported requirements.

## micro task MT-E4-02
**Question Validation Dataset**
prompt:Create evaluation cases for question quality and validation according to Phase 11 scope. Include supported correctness, clarity, difficulty, and validity dimensions; keep results reproducible and versioned.

## micro task MT-E4-03
**Teaching Dataset**
prompt:Create a versioned offline dataset for evaluating Teacher teaching behavior against the approved teaching loop and activity taxonomy. Include expected evaluation criteria and traceable cases.

## micro task MT-E4-04
**Diagnostic Dataset**
prompt:Create a versioned dataset for evaluating learner-gap diagnosis and state-estimation outputs. Measure evidence grounding, uncertainty handling, and consistency with existing learner-state contracts.

## micro task MT-E4-05
**Recommendation Evaluation**
prompt:Create offline evaluation cases for LearningDecision/recommendation quality. Evaluate prerequisite compliance, rationale/evidence traceability, unnecessary switching, and outcome-oriented criteria from Phase 01.

## micro task MT-E4-06
**Agent Behavior Evaluation**
prompt:Implement evaluation cases for approved agent behavior and handoffs. Verify schema compliance, permissions, evidence references, failure handling, and deterministic state boundaries.

## micro task MT-E4-07
**Regression Harness**
prompt:Integrate the Phase 11 evaluation datasets into an offline regression harness. Ensure versioned datasets, reproducible runs, failure reporting, and release-gate compatibility.

## micro task MT-E4-08
**Online Metrics**
prompt:Implement the documented online evaluation/monitoring metrics required by Phase 11 using existing observability boundaries. Do not introduce unrelated telemetry or change canonical data ownership.

## micro task MT-E5-01
**UI Foundation**
prompt:Create the first UI foundation strictly against the existing HTTP/API/SSE contracts. Establish navigation, session handling, loading/error states, and a minimal structure without changing backend architecture.

## micro task MT-E5-02
**Dashboard**
prompt:Implement the learner dashboard using existing API contracts. Show current learning state, relevant progress, and next learning action without duplicating or becoming the source of truth.

## micro task MT-E5-03
**Learning Plan**
prompt:Implement the learning-plan/path UI against existing contracts. Display objectives, current position, prerequisites, activities, and replanning state while preserving backend ownership.

## micro task MT-E5-04
**Teacher Session**
prompt:Implement the learner-facing Teacher session UI using the existing streaming/session contract. Handle partial output, cancellation, reconnect/resume, errors, and finalization correctly.

## micro task MT-E5-05
**Practice**
prompt:Implement the practice interaction UI for approved activity types. Capture responses through existing APIs, show feedback states, and ensure durable evidence is created only through validated backend flows.

## micro task MT-E5-06
**Evidence / Progress**
prompt:Implement evidence and progress views using canonical learner-state/history APIs. Clearly distinguish evidence, current state, and history; do not compute authoritative state in the UI.

## micro task MT-E5-07
**UI Error States**
prompt:Complete UI loading, empty, timeout, validation, permission, stream interruption, and server-error states using the existing interaction contract. Add focused UI tests without backend redesign.

## micro task MT-E5-08
**UI E2E Test**
prompt:Create end-to-end UI coverage for the critical learning journey: open dashboard, start plan, enter Teacher session, complete practice, and observe persisted evidence/progress.

## micro task MT-E6-01
**Local to Dev**
prompt:Define and verify the documented local-to-development deployment path using approved implementation boundaries. Do not introduce new infrastructure choices; document configuration, secrets, migration, and rollback expectations.

## micro task MT-E6-02
**Staging**
prompt:Establish and verify the approved staging environment boundary. Validate configuration isolation, database migration path, provider configuration, observability, and rollback without changing architecture.

## micro task MT-E6-03
**Production Topology**
prompt:Operationalize the approved production topology from Phase 12/09/10. Do not select new technologies; document deploy, rollback, scaling, security, and dependency boundaries.

## micro task MT-E6-04
**Monitoring**
prompt:Implement monitoring for the documented SLO and system telemetry requirements. Cover API, workflows, agents, providers, persistence, and key failures using approved observability boundaries.

## micro task MT-E6-05
**Alerting**
prompt:Implement alerts for documented operational failure conditions and SLO risks. Avoid noisy alerts; verify trigger, severity, routing, and recovery behavior without changing product architecture.

## micro task MT-E6-06
**Backup**
prompt:Implement and verify the approved backup procedure for canonical persistent data. Document frequency, retention, integrity verification, access control, and failure handling.

## micro task MT-E6-07
**Restore**
prompt:Perform a controlled restore test using the approved backup procedure. Verify data integrity, schema compatibility, replay/recovery expectations, and evidence of successful restoration.

## micro task MT-E6-08
**SLO Measurement**
prompt:Measure the documented SLOs for API availability, workflow completion, assessment completion, learning-plan generation, agent latency, and error rate. Report baseline results without inventing targets.

## micro task MT-E7-01
**Soak Test**
prompt:Run sustained load/soak testing against the deployed system using approved test conditions. Measure latency, errors, memory/resource behavior, workflow reliability, provider behavior, and cost telemetry; report degradation.

## micro task MT-E7-02
**E2E Production-Like Test**
prompt:Run a production-like end-to-end learning journey across UI, API, workflow, agent, persistence, evidence, and learner-state boundaries. Record failures and fix only authorized defects.

## micro task MT-E7-03
**Security Verification**
prompt:Run the documented security verification across authentication, authorization, isolation, secrets, tool permissions, retrieval access, prompt-injection defenses, and auditability. Report evidence and remediate only confirmed gaps.

## micro task MT-E8-01
**Production Readiness Audit**
prompt:Perform the final production-readiness audit against Master Architecture, phase acceptance criteria, tests, observability, security, cost approval, deployment, recovery, and unresolved risks. Do not change architecture; produce a gap report.

## micro task MT-E8-02
**Final Regression**
prompt:Run the complete approved regression, integration, evaluation, UI E2E, recovery, and operational test suite. Fix only release-blocking regressions with authorization and record final evidence.

## micro task MT-E8-03
**Release Gate**
prompt:Evaluate the release against all approved production gates and documented ADR/financial approvals. Do not declare production readiness if any required gate is unmet; produce a factual gate report.
