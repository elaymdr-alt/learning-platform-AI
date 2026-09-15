# ADR-0006 — No paid or managed dependency without explicit approval

**Status:** Approved
**Date:** 2026-09-15
**Supersedes:** none
**Phase:** 09 §17/§18, master §22

## Problem

Phase 09 requires a technology decision record, but a technology choice must not
silently become a financial commitment. The platform must be runnable, testable
and evaluable without incurring any cost, and any spend must be an explicit,
recorded decision by the owner.

## Context

Phase 09 §18: "A technology choice must not silently become a business or
financial approval. Paid adoption remains conditional on explicit user approval."
Phase 01 §12 requires any paid model/API, cloud service, managed database, managed
vector/search or observability service to be listed with provider, service, why
needed, expected usage, cost driver, alternatives and approval status.

## Options

1. **Ship every paid capability as a deferred decision with a deterministic local
   adapter**, and fail loudly if the paid adapter is selected.
2. Pick managed services now and finish the platform around them.
3. Implement nothing that could cost money, deferring the capability entirely.

## Trade-offs

- Option 1: zero spend by default, no lock-in, everything is testable offline; the
  deferred work is real but is confined behind interfaces that already exist.
- Option 2: fastest to production shape, but commits budget and vendor before the
  owner has approved either, and contradicts phase 09 §18.
- Option 3: safest, but leaves the platform unable to scale past one user and makes
  later adoption a redesign rather than a registration.

## Decision

Adopt option 1. The financial gate is implemented as data and enforced at runtime:

- `packages/platform/src/technology-decisions.ts` lists seven decisions. Only
  `prv_language-runtime` and `prv_schema-validation` are cost-approved (both are
  open-source, zero-cost).
- Deferred, awaiting explicit approval: PostgreSQL (`prv_persistence-postgres`),
  pgvector (`prv_vector-store`), any model provider (`prv_model-provider`),
  managed observability export (`prv_observability-otlp`) and a managed workflow
  runtime (`prv_workflow-runtime`).
- Selecting a deferred adapter fails loudly: `compose()` returns
  `NOT_IMPLEMENTED` for `LPA_PERSISTENCE_ADAPTER=postgres`, and
  `ProviderRegistry.resolve` ignores non-approved providers.
- `evaluateBudget` only blocks when `cost_policy_mode = 'enforce'` **and**
  `LPA_MONTHLY_BUDGET_USD` is set; the configuration loader rejects `enforce`
  without a budget.

## Consequences

- The whole repository runs and its tests pass with no network access and no spend.
- Adopting a paid capability later is: (1) register the adapter, (2) flip its
  approval status, (3) record the approval — no domain change.
- Cost observability is already wired (`ModelInvocationRecord`, `CostRecord`,
  `CostMeter`), so an approved provider arrives with measurement in place.
- The owner can audit exactly what remains unapproved from
  `deferredDependencies()`; CI asserts the approved set has not grown silently.
