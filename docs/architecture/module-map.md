# Module map — planes, packages and ownership

Master §5 defines the logical planes. This document maps them onto the workspace
packages and states what each package owns, may import, and must never do.

Dependency direction is downward only. `@lpa/shared-kernel` depends on nothing;
`@lpa/contracts` depends only on the kernel.

```text
Experience plane        apps/api            apps/worker
                              │                  │
Learning control plane  ──────┴── @lpa/orchestration
                                        │
Identity plane           @lpa/accounts (signup, login, session — called directly by apps/api, not through orchestration)
Learning intelligence   @lpa/learner-state  @lpa/intelligence  @lpa/curriculum  @lpa/activities
Application services    @lpa/learning-flow (executable teaching loop over content)   @lpa/content (authored packs)
Assessment/evaluation   @lpa/assessment     @lpa/evaluation     @lpa/experimentation
Agent runtime           @lpa/agent-runtime
Knowledge/data plane    @lpa/persistence    @lpa/knowledge-retrieval   @lpa/contracts   @lpa/events
Platform foundation     @lpa/platform  @lpa/governance  @lpa/observability  @lpa/shared-kernel
```

| Package | Plane | Owns | Must never |
|---|---|---|---|
| `@lpa/shared-kernel` | foundation | `Result`, error taxonomy, ids, clock, bounded math, canonical JSON, text primitives | import any other platform package |
| `@lpa/contracts` | knowledge/data | every cross-plane schema from phases 01–09 and the master (evidence, state, decisions, curriculum, activity, assessment, knowledge, agent, workflow, observability, cost, governance, evaluation) | contain behaviour, I/O or persistence |
| `@lpa/events` | knowledge/data | the domain event catalogue, envelope factory, in-memory bus with dead-lettering and per-subscriber idempotency | be the source of truth for state |
| `@lpa/observability` | foundation | tracer/span contract, structured logger, cost meter, budget evaluation, model routing by task class | block work in `observe` mode |
| `@lpa/persistence` | knowledge/data | repository contracts, in-memory adapter, the approval-gated PostgreSQL adapter (row mappings, SQL invariants, `purgeLearner`), unit of work with transactional outbox, SQL migrations 0001–0005, learner-erasure surface, the append-only lifecycle log, and the account repositories (`app_user`, `learner_profile`, `user_credential`, `auth_session`) in both the in-memory and PostgreSQL adapters | compute domain values; own connection management (the `SqlClient` port is bound by the composition root) |
| `@lpa/accounts` | identity | signup, password hashing (scrypt) and verification, login, session issuance/validation/logout, learner-profile provisioning on first login | call a model; own canonical learning-domain state — that is `@lpa/learner-state`, which stays a distinct plane keyed by `learner_id` once one exists |
| `@lpa/learner-state` | intelligence | **the only write path to canonical learner state**, deterministic estimation, retention decay, snapshot versioning, archival closing snapshots | call a model, accept a proposed state without evidence |
| `@lpa/curriculum` | intelligence | prerequisite graph, cycle rejection, mastery gates, path generation and revision | mutate learner state, teach |
| `@lpa/activities` | intelligence | activity taxonomy and selection rules, deterministic teaching loop | produce evidence directly |
| `@lpa/intelligence` | intelligence | feature extraction, priority scoring, candidate actions, policy filter, `LearningDecision`, outcome measurement and decision-quality metrics | call a model, write state |
| `@lpa/assessment` | assessment | blueprint/objective contracts, deterministic scoring, KPI aggregation, deterministic item selection, diagnosis | let a model own a score |
| `@lpa/content` | knowledge | authored domain packs (curriculum graph, skills, questions, content units) materialised into validated contract records; idempotent question-bank seeding | generate learner-specific content; invent contracts |
| `@lpa/learning-flow` | application | the executable teaching loop: resolve what to teach from a decision + curriculum readiness, serve authored content or bank items, record answers as evidence, advance the teaching loop | own scoring (that is `@lpa/assessment`) or state estimation (that is `@lpa/learner-state`) |
| `@lpa/knowledge-retrieval` | knowledge | hybrid retrieval (metadata, keyword, optional semantic, rerank, authority, version pinning) as advisory evidence | write learner state; depend on `learner-state` |
| `@lpa/agent-runtime` | agent runtime | agent definitions (34 Teacher Agents generated from the catalogue), tool allowlist, least-privilege checks, model gateway, validated execution records | import `learner-state`; mutate canonical state |
| `@lpa/orchestration` | control | workflow definitions and durable execution, retry/checkpoint/dead-letter, the recovery sweeper over incomplete instances, policy boundary, domain→Teacher Agent routing | contain domain business rules; invent step handlers |
| `@lpa/platform` | foundation | validated environment configuration with cross-field guards, technology decision record, financial gate | hold secrets in code |
| `@lpa/governance` | foundation | versioned artefact registries, ADR registry, immutability and one-active-version invariants | allow in-place version mutation |
| `@lpa/evaluation` | evaluation | evaluation harness, versioned datasets, reference evaluators, fail-closed release gate | pass a gate when an evaluator is missing |
| `@lpa/experimentation` | evaluation | deterministic A/B assignment onto decision policy versions, shadow comparison of a candidate policy against the decision actually served, per-variant experiment reporting | write canonical state, evidence or decisions; return a shadow decision to a learner; touch traffic for a non-running experiment |
| `apps/api` | experience | HTTP routes, learner-scoped authorization, error mapping, SSE streaming boundary, policy routing/shadows on live decisions (`decideWithRouting`), composition root | own business rules or state |
| `apps/worker` | experience | scheduled jobs: retention sweep, decision-outcome measurement, cost roll-up, release evaluation, online decision-quality metrics, data-lifecycle scan (archive/erase, dry-run by default), workflow-recovery sweep | diverge from the API's adapter selection |

## Cross-plane contracts worth knowing

- **Evidence → state → decision → plan → activity → evidence** (phase 07 §18). Evidence
  is an input; state is canonical; a decision cites the exact state version it used.
- **Handoff envelope** (phase 08 §18): `trace_id`, `workflow_id`, source/target
  component, purpose, schema version, permissions context, evidence refs, policy
  version, idempotency key.
- **Interaction session** (phase 12 §18): partial streamed output is never canonical
  state; a reconnect never duplicates durable evidence.

## Where to verify a claim

Every module claim above is covered by a colocated `*.test.ts`. Run `npm run verify`
(typecheck + tests) before trusting a statement in this document.
