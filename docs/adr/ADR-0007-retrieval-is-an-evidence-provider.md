# ADR-0007 — Retrieval is an evidence provider, never the learner model

**Status:** Approved
**Date:** 2026-09-15
**Supersedes:** none
**Phase:** master §11, phase 07 §18.6

## Problem

RAG is easy to over-apply. Using vector similarity as a proxy for what the learner
knows produces a system that cannot explain a decision, cannot distinguish
retrieval quality from capability, and silently changes meaning when an index is
rebuilt.

## Context

- Master §11: "Do not use vector similarity alone as the learner model."
  Retrieval must combine metadata filtering, keyword retrieval, semantic
  retrieval, reranking, source authority and version awareness.
- Master §10: four different things must not be conflated — source of knowledge,
  knowledge representation, retrieval, and learner knowledge.
- Phase 07 §18.6: retrieval systems are evidence providers only.
- Phase 09 §18: the vector store is a deferred technology decision.

## Options

1. **A retrieval package that can only produce advisory evidence**, with the
   canonical state boundary unreachable from it, and keyword retrieval implemented
   so the platform works without any vector database.
2. Vector search as the primary learner signal (embed the profile, search the
   corpus, treat matches as capability).
3. Retrieval inside the agent runtime, so each agent retrieves for itself.

## Trade-offs

- Option 1: retrieval quality is measurable separately from learning outcomes;
  the platform runs with zero vector infrastructure; adopting pgvector later is an
  adapter change. Requires agents to treat retrieved text as input, not truth.
- Option 2: superficially simple, but conflates "content looks like the learner's
  history" with "the learner can do this", and is unexplainable to the learner.
- Option 3: fewer interfaces, but retrieval governance (authority, versioning,
  access control) then has as many implementations as agents.

## Decision

Adopt option 1:

- `@lpa/knowledge-retrieval` depends only on `contracts` and `shared-kernel`. It has
  no dependency on `learner-state`, so a mutation path does not exist.
- Every `RetrievalResult` carries `advisory_only: true` (a literal type), and
  `RetrievedChunk` exposes separate `keyword_score`, `semantic_score`,
  `rerank_score` and `final_score` so scoring can be audited component by
  component.
- The shipped provider implements metadata filters, keyword scoring, optional
  semantic scoring, authority weighting and pinned source versions. Without an
  embedding provider it degrades and reports `degraded_queries` instead of failing.
- Unknown metadata filters never match silently: an unrecognised filter returns no
  results, because ignoring a filter would answer a different question than asked.
- Versions are pinned: a query that names a source version never resolves to
  another version.

## Consequences

- The retrieval quality dataset (phase 11) can evolve independently of the learner
  model.
- Adding pgvector means implementing the same `RetrievalProvider` interface; the
  DDL is already written and commented in migration `0003`.
- Content authority, source licensing and access control become enforceable at one
  boundary rather than per agent.
