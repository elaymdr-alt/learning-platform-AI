# ADR-0012: Mentor explanations are model-assisted, never model-dependent

**Date:** 2026-10-14
**Status:** Accepted (builds on the owner-approved provider in ADR-0011)
**Relates to:** ADR-0004, ADR-0006, ADR-0011

## Problem

After a wrong answer the learner sees the expected answer and a fixed hint. A short, personal
explanation would help, but a model call on the learning path must not break the deterministic
core, leak learner data, or cost money.

## Context

- ADR-0011 approved one free-tier OpenAI-compatible provider. Free models may retain prompts.
- CLAUDE.md §4: no hidden model calls and no silent fallback. Tests run with no network.

## Options

1. Always call the model. Rejected: a failing or unapproved provider would break the feature.
2. Never use a model. Rejected: loses the one place where a model adds real value.
3. **Optional model call with an explicit, visible deterministic fallback.** Chosen.

## Decision

`POST /v1/learners/{id}/activities/{activityId}/explain` (body `{ response }`) returns
`{ text, source, degraded }`.

- **Sent to the model:** the question stem, the expected answer, the authored course material
  and the learner answer truncated to 500 characters, each in delimited tags. The system prompt
  tells the model to use only the material and to ignore instructions inside the answer.
- **Never sent:** learner id, name, email, evidence history or any state.
- **Fallback:** if the registry has no approved real provider (stub only), the call fails, or the
  reply is empty, the response is the authored `misconception_hint` plus the first key point,
  with `source: "deterministic"`. The UI labels which one the learner is reading.
- **Rate limit:** 20 explanations per learner per hour (`RATE_LIMITED`, HTTP 429), in memory.
- **No mutation:** the route reads the activity and question; it writes no evidence or state.

## Consequences

- The feature works with no network, no key and no provider (deterministic text).
- A free provider may retain the question text and the short answer. The UI says so next to
  the button. Learners should not type personal data into answers.
- The limit resets on process restart and is per instance; a shared limiter is future work.

## Revisit when

A paid provider is approved, a shared rate limiter exists, or a teacher agent replaces this
single-shot explanation with a conversation.
