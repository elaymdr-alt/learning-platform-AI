# ADR-0008 — In-process durable workflow engine before any managed orchestrator

**Status:** Approved
**Date:** 2026-09-15
**Supersedes:** none
**Phase:** 06, 13

## Problem

Learning processes are long-running: an assessment spans many items, a plan spans
weeks, a retention sweep runs on a schedule, and a teacher turn can span a model
call. Master §13 requires these to survive disconnect, agent failure, retry, model
timeout, partial completion, deployment and replanning. Choosing an orchestration
runtime is therefore an architectural decision, not a library choice.

## Context

- Master §12: default to deterministic workflow with specialised agent invocation and
  validated handoffs; autonomous handoff only where measurably valuable.
- Master §P4: use the lowest orchestration complexity that reliably satisfies the
  requirement.
- Master §18: schema validation, retries, backoff, circuit breakers, timeouts,
  checkpoints, idempotency, dead-letter handling, fallback and escalation.
- Master §21: the Master Orchestrator is a coordination authority, not a
  single-process bottleneck.
- Phase 09 §18 and ADR-0006: a managed workflow service is a paid dependency and is
  therefore deferred.

## Options

1. **A declarative workflow engine in `@lpa/orchestration`**, persisting instances,
   steps, checkpoints and an outbox in the canonical store.
2. A managed workflow/queue service (for example a hosted durable-execution product).
3. Ad-hoc orchestration: each use case calls the next component directly.

## Trade-offs

- Option 1: full control over checkpoints, idempotency and events; no vendor; the
  same engine runs in tests (with injected sleeping) and in production; splitting
  later means moving state, not rewriting logic.
- Option 2: less operational code, but adds spend, a second source of durability
  truth, and vendor-specific semantics around retries and versions.
- Option 3: least code, but no record of an in-flight workflow, no resumability, and
  no way to bound retries or dead-letter a failure.

## Decision

Adopt option 1:

- Workflows are declarations (`WORKFLOW_DEFINITIONS`) with steps, dependencies, kinds
  (`deterministic | agent | retrieval | validation | event | human_approval`),
  emitted events and a synchronous-boundary marker. An unknown emitted event name is
  rejected at engine construction, so a workflow cannot invent a domain event.
- Execution guarantees: per-step idempotency keys; skip already-completed steps on
  resume; bounded retries with exponential backoff and a per-attempt timeout;
  checkpoints with a state fingerprint; dead-lettering with a recorded reason that
  is returned as a non-retryable error; cancellation for abandoned sessions.
- Step state writes and step events commit **together** through the unit of work
  (transactional outbox), so a failed step never emits a phantom event.
- Sleeping is injected, so tests and evaluation runs are fast and deterministic.
- Concurrency per learner is bounded by policy; the engine is a coordination
  authority, and its state lives in the store rather than in process memory.

## Consequences

- A deployment restart can resume incomplete workflows (`listIncomplete` +
  `resume`), satisfying phase 12 §17.
- Moving to a managed orchestrator later is a transport change: definitions and
  handlers are declarative and transport-independent.
- The in-memory adapter cannot roll back partial writes, so the engine enforces the
  *ordering* contract (no events before commit) rather than true atomicity. True
  atomicity arrives with the PostgreSQL adapter, which is deferred (ADR-0006).
- `apps/worker` currently schedules jobs with an interval loop; a real scheduler is
  a deployment concern, not an architecture change.
