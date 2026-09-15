# ADR-0004 — Model provider independence via capability-class routing

**Status:** Approved
**Date:** 2026-09-15
**Supersedes:** none
**Phase:** 08 (agent runtime), 09 (provider strategy)

## Problem

Agents need language-model capability, but `ub-doc-master` §P10 forbids coupling
the business architecture to one LLM vendor. Phase 09 §18 additionally requires
that a model/API choice never silently become a financial approval.

## Context

- Master §6: LLM proposes/interprets; the system validates/decides/records.
- Master §22: cost must be measurable per user, workflow, agent, model, token,
  retrieval, assessment and learning session, with routing by task class.
- Phase 08 §16: every agent declares a model policy, guardrails and a fallback.
- Phase 09 §19: cost observation and cost policy are separate concerns.

## Options

1. **Capability classes routed through a gateway**: agents request
   `no_model | economy | balanced | reasoning | embedding`; a registry maps the
   class to an approved provider.
2. Direct vendor SDK calls from each agent.
3. A single hard-coded provider with a configuration switch.

## Trade-offs

- Option 1: swapping a provider is a registry entry; agents stay testable with a
  deterministic stub; routing and cost policy are enforceable centrally. Costs one
  indirection and requires disciplined capability-class naming.
- Option 2: simplest to write, but every agent embeds a vendor, lock-in is total,
  and no route exists for a cheaper model or a degraded mode.
- Option 3: less coupling than option 2 but still cannot route different task
  classes to different cost tiers, and cannot run without a vendor account.

## Decision

Adopt option 1. `@lpa/agent-runtime` defines `ModelGateway` and `ProviderRegistry`.
Agents declare `model_policy.capability_class` and a declared fallback. The default
registered provider is `StubModelGateway`, which is deterministic, offline and
free, so the entire platform — including tests and evaluation runs — works with
zero external dependencies.

`ProviderRegistry.resolve` uses only providers whose approval status is
`approved`. A `proposed` or `deferred` provider is never used implicitly: falling
back to a deterministic response is preferred over unapproved spend.

## Consequences

- No domain code names a vendor. `LPA_MODEL_PROVIDER` selects an approved provider
  at composition time only.
- Every model call is recorded as a `ModelInvocationRecord`, including failures and
  $0 stub calls, so cost and reliability reporting never loses an attempt.
- An agent whose provider fails degrades deterministically when its policy allows
  `deterministic_stub`; otherwise the failure is dead-lettered by the workflow
  engine rather than silently swallowed.
- Cost policy (`observe` vs `enforce`, budgets, escalation) is data
  (`CostPolicy`), not code, so commercial thresholds stay out of the architecture.
