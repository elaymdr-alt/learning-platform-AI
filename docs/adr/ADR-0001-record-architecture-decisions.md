# ADR-0001 — Record architecture decisions

**Status:** Approved
**Date:** 2026-09-15
**Supersedes:** none

## Problem

The master architecture is stable, but implementation choices made while building
phases 01–13 were previously implicit. A change to priority weights, a provider
swap, or a storage decision could alter historical interpretation with no record
of why it was made.

## Context

`ub-doc-master` §24 requires every major architecture decision to record problem,
context, options, trade-offs, decision, consequences, status and date. Phase 13
§17 requires architecture changes to carry ADRs plus compatibility analysis.
Phase 09 §18 requires technology decisions to be consumable by phase 10 without
re-opening approved constraints.

## Options

1. **ADR markdown files in `docs/adr/`, mirrored by an `AdrRegistry` in code.**
2. A wiki or external tracker.
3. Record decisions only in commit messages.

## Trade-offs

- Option 1: reviewable in the same pull request as the change, versioned with the
  code, and testable (the registry can reject a malformed ADR). Costs a little
  ceremony per decision.
- Option 2: nicer editing, but decisions drift out of the repository and cannot be
  checked in CI.
- Option 3: cheapest, but history is only discoverable by archaeology and cannot
  gate a release.

## Decision

Adopt option 1. Every architectural or technology decision is recorded as
`docs/adr/ADR-NNNN-*.md` in the master §24 shape, and the same record is modelled
by `@lpa/governance` (`ArchitectureDecisionRecord`, `AdrRegistry`) so a release
can assert that no decision is still in `proposed` state.

## Consequences

- Decisions are reviewable, versioned and machine-checkable.
- A superseding decision never edits history; it records `superseded_by`.
- Every subsequent ADR in this directory follows the same shape.
