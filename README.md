# learning-platform-ai

An adaptive learning platform built from the architecture package in this
repository: a **deterministic control plane** around a **probabilistic intelligence
plane**. Model and retrieval output is always a *proposal* — the platform
validates it, decides, records it, and can explain the decision afterwards.

The closed loop is:

```
Assess → Diagnose → Model → Plan → Teach → Observe → Update → Evaluate → Adapt
```

## Repository contents

### Specification (input)

- `ub-doc-master.md` — master architecture: domains, layers, contracts,
  observability, security, governance and roadmap.
- `sub-doc-phase01.md` … `sub-doc-phase13.md` — execution specifications. They must
  remain consistent with the master document.
- `docs/phase-status.md` — **phase-by-phase traceability**: for each phase
  requirement, where it is implemented and which test proves it, plus an honest list
  of what is not built.
- `audit-09-15-2026.md` — implementation audit against the specification documents.

### Implementation (this codebase)

```
packages/
  shared-kernel        Result/errors, ids, clock, math, json hashing, text
  contracts            every cross-plane schema (phases 01-09) — dependency-free
  events               domain event envelope + at-least-once bus with dead letters
  observability        spans, cost meter, structured logger (master §16)
  persistence          repository contracts, in-memory adapter, approval-gated
                       PostgreSQL adapter, SQL migrations 0001-0004,
                       learner-erasure surface, append-only lifecycle log
  learner-state        canonical learner model (phase 04)
  curriculum           prerequisite graph, mastery gates, path generation (phase 02)
  activities           activity taxonomy + teaching loop state machine (phase 03)
  content              authored domain packs (Python, Mathematics) → validated records
  learning-flow        executable teaching loop: decision → activity → answer →
                       evidence → state, plus spaced-review scheduling and session
                       pacing from the plan (phases 02, 03)
  intelligence         decision engine: features → priority → candidates → rationale (01, 05)
  assessment           assessment pipeline, deterministic scoring, diagnosis
  knowledge-retrieval  evidence-provider boundary (11 / 07 §18.6)
  agent-runtime        model gateway, least-privilege tools, agents, runtimes (08)
  orchestration        durable workflow engine, retry, checkpointing, dead letters (06)
  governance           versioned artefact registries + ADR lifecycle (13)
  experimentation      deterministic A/B assignment + shadow evaluation of
                       decision policy versions (13)
  evaluation           offline harness, datasets, release gate (11)
  platform             configuration, technology decisions (09, 10)
  test-support         shared fixtures for contract types
apps/
  api                  HTTP API + SSE streaming, review/pacing routes (phase 12)
  worker               scheduled jobs: retention, outcomes, cost, evaluation,
                       online decision-quality metrics (01 §18, 11 §16),
                       data lifecycle (07 §17), workflow recovery (12 §17)
docs/
  adr/                 architecture decision records
  architecture/        module map, boundaries, cross-plane contract map
  operations/          runbook, SLOs, incident classes
  phase-status.md      phase-by-phase traceability and current status
ops/docker-compose.yml local topology
.github/workflows/ci.yml typecheck, tests, release gate, financial gate
```

## Quick start

```bash
npm install
npm run verify        # typecheck + full test suite
npm run start:api     # API on http://127.0.0.1:8080
npm run jobs:once     # run worker jobs once
```

No external service and no paid dependency is required: the default adapter is
in-memory and the default model provider is a deterministic stub.

```bash
curl -s localhost:8080/health
curl -s localhost:8080/version
curl -s localhost:8080/v1/domains
```

## Design basis

The architecture incorporates current AI-agent architecture principles: layered AI
systems, explicit orchestration, least-necessary complexity, validated agent
handoffs, durable state, evaluation, observability, security, and governance.

Three properties are enforced in code rather than promised in a document:

1. **Decisions are deterministic and explainable.** The decision engine
   (`packages/intelligence`) reads validated learner state and a versioned policy
   version; it never calls a model. Every `LearningDecision` carries its rationale
   contributions, the evidence it cited, the state version it read, its policy
   version and its constraint list.
2. **Intelligence proposes, control disposes.** The agent runtime validates input
   and output against schemas, enforces tool permissions, audits every attempt, and
   degrades to a deterministic response when a provider fails or is unavailable.
3. **Nothing is overwritten silently.** Learner state is append-only snapshots;
   prompts, policies, datasets and specifications live in versioned registries with
   explicit activation and rollback.

## Status

Phases 01–13 are scaffolded and the deterministic core is implemented and tested.
Still deferred by design (see `docs/adr/ADR-0006` and `docs/phase-status.md`): pgvector,
every paid model provider, and the *admission* of PostgreSQL — the adapter is written
and tested, but selecting it fails closed until an approval artefact and an ADR record
the decision. The same rule gates every paid dependency.

The phase 07 §17 data lifecycle (retention → archival → erasure) is implemented
against both adapters: an inactive learner is archived by a versioned, boot-validated
policy; a long-archived learner is erased, and the erasure is recorded on an
append-only lifecycle log so it stays auditable after the data is gone. Erasure runs
only when `LPA_LIFECYCLE_DRY_RUN=false`.

Also implemented beyond the scaffold: the phase 02 review policy and pacing execute
against real retention signals (`@lpa/learning-flow`), the phase 12 §17 recovery sweep
runs as a worker job, the phase 13 experimentation framework does deterministic A/B
assignment plus shadow evaluation of a candidate policy version on live decisions
(no experiment is registered at boot, so behaviour is unchanged by default), and the
read path has in-process concurrency tests.

Known gaps, stated plainly: there is no learner-facing UI and no deployed environment.
The PostgreSQL adapter exists, is tested against a fake `SqlClient`, and still refuses
to be selected until the ADR-0006 approval artefact is recorded; no real database has
been exercised.
