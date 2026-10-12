# Technology approval artefact — one decision granted, the rest still a template

MT-E2-01 / MT-E2-02. This document does two things: (1) restates the ADR-0006
audit so the owner has everything needed to decide in one place, and (2) gives
the exact, ready-to-fill artefact shape the codebase already knows how to
validate and gate on. **Update, 2026-09-17:** the owner has since approved
`prv_persistence-postgres` — §1a records the artefact, and §1's tables reflect
it. Every other decision below is still not adopted until the owner records an
approval for it; no code beyond the two governance acts §4 describes was
changed to produce that one approval.

> **Update, 2026-10-12:** the owner also approved `prv_model-provider` — a local 9router
> (OpenAI-compatible) in front of **free-tier models only**. Recorded in
> [ADR-0011](../adr/ADR-0011-model-provider-openai-compatible-router.md); the artefact is the
> `prv_model-provider` entry in `config/approvals.json` (git-ignored, like the postgres one).
> A paid model added to the router combo is a new decision.

## 1. Audit (MT-E2-01): what's approved, deferred, or blocked

Source: `packages/platform/src/technology-decisions.ts`, gated by
`packages/platform/src/financial-gate.ts` (ADR-0006).

**Approved — zero cost, already in use:**

| Decision | Selected option | Why it needs no approval |
|---|---|---|
| `prv_language-runtime` | TypeScript on Node.js | Open-source runtime, no licence cost |
| `prv_schema-validation` | Zod (`@lpa/contracts`) | Open-source library, no licence cost |

**Approved — cost-bearing, owner-recorded (artefact in §1a):**

| Decision | Capability | Selected option | Cost driver | What the approval changed |
|---|---|---|---|---|
| `prv_persistence-postgres` | Canonical transactional persistence | Self-hosted PostgreSQL 16, local via Docker for development | Compute + storage (self-hosted ⇒ no licence fee, but a real server/hosting bill for a non-local environment) | `packages/platform/src/technology-decisions.ts`'s `prv_persistence-postgres` entry: `decision_status` and `cost_approval_status` both flipped from `deferred` to `approved` — exactly those two fields, nothing else about the decision entry changed. `LPA_PERSISTENCE_ADAPTER=postgres` is now selectable (§4) |

### 1a. Recorded approval artefact

Supplied to the codebase as `config/approvals.json` (git-ignored operational
data — deliberately not committed; this table is the human-readable record
this document already promised to be):

| Field | Value |
|---|---|
| `decision_id` | `prv_persistence-postgres` |
| `approved_by` | `elaymdr@gmail.com` |
| `approved_at` | `2026-09-17T00:00:00.000Z` |
| `note` | Local PostgreSQL 16 via Docker for development; activates the already-implemented and tested adapter. Approved 2026-09-17 per `docs/superpowers/specs/2026-09-17-accounts-and-web-app-design.md`. |

**Deferred — requires an explicit, recorded owner approval before use:**

| Decision | Capability | Selected option (not yet adopted) | Cost driver | What stays working without it |
|---|---|---|---|---|
| `prv_vector-store` | Semantic retrieval over content | PostgreSQL + pgvector (HNSW) | Embedding generation + index storage | Keyword retrieval (`@lpa/knowledge-retrieval`) — implemented, no vector store needed |
| `prv_model-provider` | LLM / embedding inference | Not yet selected — capability-class routing, no vendor chosen | Tokens per task class (metered, policy-constrained) | Deterministic stub gateway — Teacher Agents run, but generate no real content |
| `prv_observability-otlp` | Distributed tracing/telemetry export | OpenTelemetry-shaped spans, in-memory exporter by default | Managed observability backend pricing, if one is chosen | In-memory/local exporter — same span shape, no export |
| `prv_workflow-runtime` | Durable workflow execution | In-process engine on the canonical event store | None beyond the database already chosen | Already the default; only relevant if scale later demands a managed orchestrator |

Every remaining deferred item has a deterministic, already-implemented, zero-cost
fallback. Approving `prv_persistence-postgres` did not remove the in-memory
adapter — it stays the default in every environment except where
`LPA_PERSISTENCE_ADAPTER=postgres` is set. The platform is fully runnable,
testable and demoable today without approving anything else here.

## 2. What each approval unblocks

- **`prv_persistence-postgres`** (approved 2026-09-17) → unblocked E2-03
  activation, which has happened: the adapter is selectable
  (`LPA_PERSISTENCE_ADAPTER=postgres`) and verified end-to-end against a real
  local PostgreSQL 16 (Docker `lpa-postgres`, port `5532`). Still open: real
  durability/restore rehearsal (E2-04, E2-05, E6-06/07) and a hosting bill for
  any non-local environment — no staging/production database is provisioned yet.
- **`prv_vector-store`** → richer retrieval; depends on `prv_persistence-postgres`,
  which is now approved (pgvector is a PostgreSQL extension).
- **`prv_model-provider`** → almost all of E3 (Teacher Agent explain/practice/
  diagnosis generation), assessment-item generation for E4-01/02, a metered API
  bill.
- **`prv_observability-otlp`** → exported dashboards/alerting (E6-04/05) beyond
  local logs; a hosting bill only if a managed backend is chosen (a self-hosted
  OTLP collector has no vendor fee, only infrastructure cost).
- **`prv_workflow-runtime`** → not needed at current scale; no functional gap
  today.

## 3. The artefact shape (`TechnologyApproval`)

From `packages/platform/src/financial-gate.ts`. `validateApprovalRegister`
rejects any entry with a blank `approved_by`, an unparseable `approved_at`, or a
blank `note` — an artefact that "forgot" to say why is treated the same as no
artefact at all.

```json
{
  "decision_id": "prv_model-provider",
  "approved_by": "<owner name/role>",
  "approved_at": "<ISO-8601 timestamp>",
  "note": "<why this is approved now — budget, scope, expected monthly cost>"
}
```

`decision_id` must be one of the four still-deferred ids in §1 (or
`prv_persistence-postgres`, whose filled-in artefact is §1a). An
`ApprovalRegister` is just `readonly TechnologyApproval[]` — one entry per
approved decision.

## 4. How adoption actually happens

1. The owner decides and records an approval artefact (the JSON shape above,
   with real values). For `prv_persistence-postgres` this is done: §1a is that
   artefact, and the codebase reads it from `config/approvals.json` via
   `LPA_APPROVALS_FILE` (default `./config/approvals.json`) at composition time
   in `apps/api`/`apps/worker` — the file itself stays git-ignored operational
   data, never committed.
2. `packages/platform/src/technology-decisions.ts` gets its `decision_status`
   / `cost_approval_status` flipped from `deferred` to `approved` for that
   `decision_id` — the second governance act ADR-0006 requires. Done for
   `prv_persistence-postgres`.
3. Only then does `assertTechnologyApproved` stop returning `NOT_IMPLEMENTED`
   for that decision, and the corresponding adapter (e.g.
   `LPA_PERSISTENCE_ADAPTER=postgres`) can be selected. For
   `prv_persistence-postgres` this is MT-E2-03, and it is done: the real `pg`
   driver is bound (`createPgSqlClient`), migrations `0001`–`0005` are applied,
   and signup/login have been verified end-to-end against the local database.

Every other decision in §1's deferred table still needs both steps above
before it can move.

---
*Prepared 2026-09-16 per MT-E2-01/02; updated 2026-09-17 to record the
`prv_persistence-postgres` approval (§1a) after the owner granted it. Every
other decision in §1's deferred table remains unapproved. Reproduce the audit
in §1 by reading `packages/platform/src/technology-decisions.ts` directly.*
