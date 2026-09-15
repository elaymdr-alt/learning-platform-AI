# ADR-0003 — Workspace and module boundaries

**Status:** Approved
**Date:** 2026-09-15
**Supersedes:** none
**Phase:** 10 (implementation architecture, §16)

## Problem

Phase 10 must define the repository structure, service/module boundaries, domain
modules, shared libraries, background workers and testing pyramid — with explicit
ownership, so that data ownership and workflow ownership cannot drift.

## Context

The master document separates planes: experience, learning control, learning
intelligence, assessment/evaluation, agent runtime, knowledge/data and platform
foundation (§5). Phase 07 §16 requires explicit canonical ownership. Phase 10 §19
requires implementation contracts to verify compatibility with phases 01–09 so the
implementation layer never redefines a source of truth.

## Options

1. **A single npm workspace with one package per plane and one per bounded
   domain**, plus two applications (API, worker).
2. A single package with internal folders.
3. Independently deployed microservices per plane from day one.

## Trade-offs

- Option 1: ownership is enforced by the dependency graph, tests stay fast (no
  network), and packages can be deployed together initially but split later.
  Requires discipline: cross-package imports are explicit and reviewable.
- Option 2: fewest files, but nothing prevents a scoring function importing
  persistence, and no way to see the dependency direction.
- Option 3: maximum independence, but distributes a system that has one user and a
  coordinating authority (the Master Orchestrator) — master §P4 and §21 explicitly
  warn against a central agent/service becoming a bottleneck before there is a
  reason.

## Decision

Adopt option 1. Packages (each with one owner concern):

| Package | Plane | Phase |
|---|---|---|
| `@lpa/shared-kernel` | foundation | cross-cutting |
| `@lpa/contracts` | knowledge/data contracts | 07/10 |
| `@lpa/events` | knowledge/data | master §14 |
| `@lpa/observability` | foundation | master §16, §22 |
| `@lpa/persistence` | knowledge/data | 07 |
| `@lpa/learner-state` | intelligence | 04 |
| `@lpa/curriculum` | intelligence | 02 |
| `@lpa/activities` | intelligence | 03 |
| `@lpa/intelligence` | intelligence | 01, 05 |
| `@lpa/assessment` | assessment | master §4.3 |
| `@lpa/knowledge-retrieval` | knowledge | master §11 |
| `@lpa/agent-runtime` | agent runtime | 08 |
| `@lpa/orchestration` | control | 06 |
| `@lpa/platform` | foundation | 09, 10 |
| `@lpa/governance` | foundation | 13 |
| `@lpa/evaluation` | evaluation | 11 |
| `@lpa/test-support` | test infrastructure | 10 §16 |
| `apps/api`, `apps/worker` | experience | 06, 12 |

Dependency direction is strictly downward through the planes. `shared-kernel`
depends on nothing; `contracts` depends only on `shared-kernel`; `learner-state`
is the only package that writes canonical learner state; `agent-runtime` cannot
import `learner-state` (it must propose through a handoff); `knowledge-retrieval`
can never write learner state.

## Consequences

- Ownership is visible in `package.json` dependencies and reviewable in a diff.
- Business logic is testable without a database, network or model provider.
- Splitting a package into its own deployment later is a build change, not a
  redesign, because communication between planes already happens through contracts.
- Writers must keep the dependency direction honest; a new cross-plane dependency
  requires an ADR update if it crosses a plane boundary upwards.
