# ADR-0009: Data lifecycle as versioned policy with auditable erasure

**Date:** 2026-09-15
**Status:** Approved

## Problem

Phase 07 §17 requires retention, archival and deletion policies, and both the
README and the runbook flagged their absence as the blocker for handling real
learner data. Learner state snapshots, evidence and domain events are append-only
by design (ADR-0005, phase 07 §18), which is exactly what makes deletion
non-trivial: the storage invariants that protect history also forbid removing it.

## Context

- Learner data is spread across every canonical store: state snapshots, evidence,
  decisions, activities, paths, plans, agent executions, workflows and events.
- A learner (or an operator on their behalf) must be able to trigger complete
  erasure; inactivity must eventually lead to archival and then deletion.
- Deletion that leaves no trace is unauditable; retention that deletes nothing is
  a policy fiction. The platform needs both a real delete and a durable record
  that the delete happened.
- The same policy must behave identically in tests, local runs and (later) the
  PostgreSQL adapter, so it belongs behind the existing store contracts.

## Options considered

1. **Hard-delete on request, no policy layer.** Rejected: unversioned, unordered,
   unexplainable; violates master §P7 (explainable decisions) and §P9
   (auditability).
2. **Soft-delete flags only.** Rejected: the learner's data would remain in every
   store forever; does not satisfy deletion at all.
3. **Versioned lifecycle policy executed by a scheduled, idempotent scan;
   archival is a closing snapshot, deletion is a physical purge recorded on an
   append-only lifecycle log.** Chosen.

## Decision

- Lifecycle is a **versioned policy** (`DataLifecyclePolicy`), validated at boot
  (`LPA_LIFECYCLE_*` configuration with a cross-field guard: the deletion window
  must exceed the archival window).
- The worker job `data_lifecycle_scan` (workflow `data_lifecycle_scan`, master §13
  catalogue) runs it daily. It is **idempotent**: an archived learner is archived
  once; an erased learner is gone and cannot be erased twice.
- **Archival** flips `LearnerState.status` to `archived` in a new versioned
  snapshot (`LearnerStateService.archiveLearner`) — history is never edited.
- **Erasure** removes every learner-scoped record via
  `DataStore.purgeLearner(learnerId)` and is the single sanctioned exception to
  append-only storage. It returns per-store counts, which are written to the
  **append-only lifecycle log** (`LifecycleActionRecord`) and emitted as
  `LearnerArchived` / `LearnerDataErased` domain events — the log survives so the
  erasure stays auditable after the data is gone.
- **Dry run is the default** (`LPA_LIFECYCLE_DRY_RUN=true`): the scan reports
  candidates and touches nothing until erasure is explicitly enabled.

## Consequences

- Real learner data can be retained, archived and erased per policy; the
  prerequisite flagged in the README is closed against the in-memory adapter.
- The PostgreSQL adapter must implement `purgeLearner` transactionally (one
  transaction per learner erasure) when it is approved; the contract now requires
  it.
- The lifecycle log grows by one record per executed action (bounded by learner
  count, not activity volume).
- Erasure is irreversible; the dry-run default and boot-time validation are the
  safeguards.

## Revisit when

- A real regulatory regime (e.g. GDPR export obligations) adds requirements the
  policy schema cannot express.
- The PostgreSQL adapter lands and transactional purge semantics must be verified
  against a real database.
