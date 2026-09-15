# ADR-0010: Experiments observe before they serve

**Date:** 2026-09-15
**Status:** Approved

## Problem

Phase 13 §16 asks the platform to improve continuously: a candidate decision policy
or scoring formula must be comparable against what is actually being served before
anyone promotes it. The risk is symmetrical. If experiments cannot reach traffic, the
platform can only change policy by guesswork. If experiments reach traffic carelessly,
the property the whole architecture rests on — a decision is deterministic and
explainable from the state, evidence and policy version the learner was in — stops
holding, and no outcome can be attributed to anything.

## Context

- Decision policy is data (`DecisionPolicy`, versioned in `@lpa/governance`), so a
  variant *is* a policy version, not a code branch.
- The decision engine is deterministic and model-free (ADR-0004, phase 05 §17): the
  same state, evidence and policy version always produce the same decision. Nothing
  about experimentation may break that.
- Learners must not experience partial or inconsistent interventions: a learner is on
  one variant for the duration of an experiment.
- There is no production traffic yet, and no approved model provider. Whatever is
  built now must be verifiable in tests without either.

## Options considered

1. **Online A/B on live traffic from the start.** Rejected: with no deployed
   environment and no baseline metrics, an early experiment is a bet on unmeasured
   variance, and a bad variant reaches learners immediately.
2. **Offline replay only, no assignment machinery.** Rejected: replay cannot answer
   whether a variant performs differently on *this* population; it also cannot support
   a staged rollout later.
3. **Deterministic assignment plus shadow evaluation, with promotion as a separate
   governance act.** Chosen.

## Decision

- **Shadow first.** `ShadowEvaluator` runs a candidate policy against a decision that
  has *already been served* and records the comparison (`diverged`,
  `priority_delta`). The served decision is never modified, and a shadow result is
  never returned to a learner. The API's decision routes consult the router before
  deciding and record the comparison afterwards (`decideWithRouting`), so shadow
  traffic happens on real requests; a failure to record the observation never fails
  the learner's request.
- **Assignment is deterministic and weighted.** `ExperimentRouter` hashes
  (experiment, learner) onto a declared variant, so the same learner stays on the same
  variant and the split is reproducible from the experiment definition alone. Routing
  a decision records the assignment once, so real traffic is what fills the ledger and
  the learner's variant id stays stable across requests.
- **Traffic only when explicitly running.** An experiment assigns traffic only while
  its status is `running`; `draft`, `paused` and `completed` experiments route the
  learner onto the baseline policy untouched.
- **One observation per primary decision.** A replayed request can never inflate a
  variant's sample: a second comparison for the same `primary_decision_id` is a
  conflict, and each (experiment, learner) is assigned once.
- **The ledger is operational, not canonical.** Assignments and comparisons are
  derived observations about policy versions. They stay out of the canonical data
  surface (phase 07 §16) and out of the persistence contract: losing them loses
  experiment history, never learner state.
- **Sample adequacy gates decisions.** `ExperimentReport.ready_for_decision` is false
  until every variant reaches `min_sample_per_variant`, so a report cannot be read as
  a recommendation before it has evidence.

## Consequences

- A policy change can be justified by comparison rather than intuition, and the first
  experiments can run with zero risk to learners.
- Promotion is still a governance act: registering the winning policy version and
  activating it (`@lpa/governance`), not something experimentation does by itself.
- Divergence rate measures *disagreement*, not quality — the offline harness
  (phase 11) remains the authority on whether a policy is better before it is exposed.
- No production experiment exists yet; the machinery is exercised in
  `packages/experimentation/src/experimentation.test.ts`.

## Revisit when

- A deployed environment produces real traffic and sequential/interleaved testing or
  guardrail metrics become necessary.
- An experiment needs a unit of assignment other than the learner (classroom, cohort).
- Shadow evaluation has to run asynchronously on a queue rather than in the request
  path, once comparison cost matters.
