# ADR-0002 — Technology stack: TypeScript on Node.js

**Status:** Approved
**Date:** 2026-09-15
**Supersedes:** none
**Phase:** 09 (technology stack decision), consumed by phase 10

## Problem

Phase 09 must choose the implementation stack before phase 10 defines repository
and module boundaries. The choice determines how contracts, validation, agents,
persistence and deployment are expressed for the whole platform.

## Context

Constraints taken from the master document and phase documents:

- `ub-doc-master` §20: API-first, model-agnostic, container-friendly, observable,
  horizontally scalable, async workflow capable, transactional persistence,
  vector/search support, strong typing/schema validation, automated testing, CI/CD,
  secrets management.
- Phase 01 §6/§8 and phase 08 §18: every boundary needs validated schemas.
- Phase 09 §16: technology is scored on functional fit, reliability, ecosystem,
  operational maturity, developer productivity, lock-in, performance, security,
  cost, AI integration and migration path.
- No paid or managed dependency may be adopted without explicit approval
  (see ADR-0006). The initial stack must therefore run with zero spend.

## Options

1. **TypeScript on Node.js**, ESM workspaces, Zod for schema validation, Vitest.
2. **Python + FastAPI + Pydantic.**
3. **Go**, or **Java + Spring**.

## Trade-offs

- Option 1: one language for API, workers, agents and domain logic; Zod gives both
  runtime validation and static types from a single definition; `node:http` and
  native JSON keep the experience plane dependency-free; the ecosystem is strong
  for HTTP, streaming (SSE) and workflow orchestration. Weaker native numeric and
  ML tooling than Python.
- Option 2: the strongest ecosystem for model integration and statistics; but it
  splits the runtime (API in Python, streaming UI in Node) or forces a Python-only
  stack, and needs a second toolchain and deployment shape.
- Option 3: strongest runtime performance and typing, but slower iteration for a
  domain whose hardest parts are contracts, workflows and evaluation, not raw
  throughput.

## Decision

Adopt option 1: **TypeScript on Node.js**, ESM, strict compiler settings, Zod
schemas in a dedicated `@lpa/contracts` package, Vitest for tests.

The runtime is Node `>= 22`; the platform is developed and verified on Node 24.
Python was rejected for the implementation baseline because it is not present in
the target development environment and would add a second deployment shape
without changing any architectural requirement.

This decision is recorded as data in
`packages/platform/src/technology-decisions.ts` (`prv_language-runtime`,
`prv_schema-validation`) so phase 10 consumes it without re-opening constraints.

## Consequences

- Contracts are declared once and enforced at runtime at every boundary.
- Domain packages contain no I/O; adapters live behind interfaces, so the
  PostgreSQL and pgvector decisions (ADR-0006) can be adopted later without
  touching domain logic.
- Model integration happens through an HTTP gateway abstraction
  (ADR-0004), not a vendor SDK, keeping the stack model-agnostic.
- A future polyglot service (for example a Python model-serving worker) can consume
  the same JSON contracts; no domain contract is language-specific.
