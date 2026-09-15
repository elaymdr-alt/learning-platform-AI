# ADR-0005 — One deterministic write boundary for canonical learner state

**Status:** Approved
**Date:** 2026-09-15
**Supersedes:** none
**Phase:** 04 (learner model), enforced in 07, 08

## Problem

The learner model is the most valuable state in the platform. If agents, models,
retrieval results or projections can mutate it, then no past decision can be
explained and no capability estimate can be trusted.

## Context

- Master §P3: state is persistent, versioned and historically traceable; a current
  state must always be explainable from prior evidence.
- Master §8: LLM proposes/interprets, the system validates/decides/records.
- Phase 04 §16: state updates must be attributable to evidence.
- Phase 07 §18.2: no downstream projection may become the authoritative learner state.
- Phase 07 §18.6: retrieval output, including vector similarity, must never directly
  become canonical learner state.
- Phase 08 §18: an agent may propose; it may not silently mutate canonical state.

## Options

1. **A single deterministic service owns all state mutation**
   (`@lpa/learner-state`), writing immutable versioned snapshots, with evidence
   and events committed in one transaction.
2. Agents write state directly and emit evidence afterwards.
3. A read-optimised projection is treated as the state for decision-making.

## Trade-offs

- Option 1: every state change has a cause, a version and an evidence list; decisions
  can cite the exact snapshot they used. Costs an extra hop and requires every
  producer to hand evidence to the boundary.
- Option 2: fewer hops, but an agent can write state that no evidence supports — the
  exact failure the master document forbids.
- Option 3: fastest reads, but historical decisions become unexplainable and cannot
  be replayed or evaluated.

## Decision

Adopt option 1:

- `LearnerStateService.ingestEvidence` is the only write path. It appends evidence,
  estimates the new state deterministically, writes a **new immutable snapshot**
  (`learner_state_snapshot`, primary key `(learner_id, snapshot_version)`), and
  enqueues `EvidenceCaptured`, `LearnerStateUpdated` and any signal events in the
  same transaction (transactional outbox).
- Estimation is deterministic (`estimateState`, `applyRetentionDecay`); no model is
  invoked inside the boundary. The same state and instant always produce the same
  snapshot, which is what makes retention sweeps idempotent.
- Uncertainty is explicit: confidence saturates with evidence count and is
  discounted by disagreement, so thin evidence yields uncertainty rather than false
  precision (phase 04 §17).
- Every decision records `learner_state_ref { snapshot_version, fingerprint }`.
- `AgentRuntime` grants Teacher Agents `read:learner_state` but never
  `write:evidence`; there is no tool that mutates state.

## Consequences

- State is replayable: `engine_version` + `policy_version` + evidence refs are enough
  to reproduce a past estimate.
- The same boundary accepts future sources (assessment diagnostics, supervisor
  corrections) as long as they arrive as evidence.
- Storage grows with versions; lifecycle policy (archival, compaction of
  projections, deletion) is phase 07 §17 work and is intentionally not implemented
  yet — projections are rebuildable, snapshots are not.
