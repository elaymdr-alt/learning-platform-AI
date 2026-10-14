# ADR-0013: Personal coach — local Python execution, tutor and assessor

**Date:** 2026-10-15
**Status:** Accepted (owner request; personal local scope per CLAUDE.md §0)
**Relates to:** ADR-0011 (model provider), ADR-0012 (mentor guardrails)

## Problem

Multiple-choice and one-word answers measure recall, not ability. The owner learns Python to
build finance and trading tools, and needs to prove he can write code unaided, explain concepts,
and see an honest assessment of his level every day.

## Decision

1. **Real code execution.** `POST /v1/learners/{id}/exercises/{exerciseId}/run` runs the owner's
   code with the local interpreter (`LPA_PYTHON`, default `python`) in isolated mode (`-I -X utf8`),
   in a temporary directory, with a minimal environment and a 10 s timeout. Each test runs in a
   fresh copy of the learner namespace. This is acceptable **only** because the platform is
   single-user and local: the code is the owner's own, on the owner's machine. It must never be
   exposed to other users without a real sandbox.
2. **Evidence.** A run whose code compiled is practical-skill evidence (score = share of tests
   passed); identical code re-run adds nothing. Explain-back grades count as conceptual evidence
   only when a model graded them; the keyword fallback is shown as approximate and recorded in the
   personal log only.
3. **Tutor.** Socratic chat and explain-back grading use the approved free provider (ADR-0011)
   with the authored material as context; without it they answer deterministically and say so.
4. **Assessor.** `GET …/coach/report` and `GET …/today` are computed from evidence and the
   personal log (study minutes, attempts, grades) — no model is needed. YouTube suggestions are
   **search links** with Persian queries, never invented video titles or URLs.
5. **Storage.** The personal log is a file snapshot next to `LPA_DATA_FILE`
   (`*.personal.json`), git-ignored.

## Consequences

- Exercise solutions are proven by `npx tsx scripts/check-exercises.mts` (needs Python); CI checks
  structure only, so tests stay network- and interpreter-free.
- A free model may retain the chat and explanations; the owner should not type personal data.

## Revisit when

The platform gains a second user (needs a real sandbox), or a paid provider is approved.
