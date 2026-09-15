# Technology approval artefact — prepared, not granted

MT-E2-01 / MT-E2-02. This document does two things: (1) restates the ADR-0006
audit so the owner has everything needed to decide in one place, and (2) gives
the exact, ready-to-fill artefact shape the codebase already knows how to
validate and gate on. **Nothing in this file is an approval.** No decision below
is adopted until the owner records one, and no code was changed or activated to
produce this document.

## 1. Audit (MT-E2-01): what's approved, deferred, or blocked

Source: `packages/platform/src/technology-decisions.ts`, gated by
`packages/platform/src/financial-gate.ts` (ADR-0006).

**Approved — zero cost, already in use:**

| Decision | Selected option | Why it needs no approval |
|---|---|---|
| `prv_language-runtime` | TypeScript on Node.js | Open-source runtime, no licence cost |
| `prv_schema-validation` | Zod (`@lpa/contracts`) | Open-source library, no licence cost |

**Deferred — requires an explicit, recorded owner approval before use:**

| Decision | Capability | Selected option (not yet adopted) | Cost driver | What stays working without it |
|---|---|---|---|---|
| `prv_persistence-postgres` | Canonical transactional persistence | Self-hosted PostgreSQL 16+ | Compute + storage (self-hosted ⇒ no licence fee, but a real server/hosting bill) | In-memory `DataStore` adapter — fully tested, used everywhere today |
| `prv_vector-store` | Semantic retrieval over content | PostgreSQL + pgvector (HNSW) | Embedding generation + index storage | Keyword retrieval (`@lpa/knowledge-retrieval`) — implemented, no vector store needed |
| `prv_model-provider` | LLM / embedding inference | Not yet selected — capability-class routing, no vendor chosen | Tokens per task class (metered, policy-constrained) | Deterministic stub gateway — Teacher Agents run, but generate no real content |
| `prv_observability-otlp` | Distributed tracing/telemetry export | OpenTelemetry-shaped spans, in-memory exporter by default | Managed observability backend pricing, if one is chosen | In-memory/local exporter — same span shape, no export |
| `prv_workflow-runtime` | Durable workflow execution | In-process engine on the canonical event store | None beyond the database already chosen | Already the default; only relevant if scale later demands a managed orchestrator |

Every deferred item has a deterministic, already-implemented, zero-cost fallback.
The platform is fully runnable, testable and demoable today without approving
anything here.

## 2. What each approval unblocks

- **`prv_persistence-postgres`** → E2-03 activation, real durability/restore
  testing (E2-04, E2-05, E6-06/07), a live PostgreSQL bill.
- **`prv_vector-store`** → richer retrieval; depends on `prv_persistence-postgres`
  first (pgvector is a PostgreSQL extension).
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

`decision_id` must be one of the five deferred ids in §1. An `ApprovalRegister`
is just `readonly TechnologyApproval[]` — one entry per approved decision.

## 4. How adoption actually happens (unchanged by this document)

1. The owner decides and records an approval artefact (the JSON shape above,
   with real values — not this file, which stays a template).
2. `packages/platform/src/technology-decisions.ts` gets its `decision_status`
   / `cost_approval_status` flipped from `deferred` to `approved` for that
   `decision_id` — the second governance act ADR-0006 requires.
3. Only then does `assertTechnologyApproved` stop returning `NOT_IMPLEMENTED`
   for that decision, and the corresponding adapter (e.g.
   `LPA_PERSISTENCE_ADAPTER=postgres`) can be selected — MT-E2-03 and beyond.

**No loader currently reads an approval register from a file or environment
variable at boot** — every existing call site (`postgres.test.ts`,
`platform.test.ts`) passes the register in code. Wiring a real loader (e.g. an
`LPA_APPROVALS_FILE` path read at composition time) is itself a small,
reviewable piece of E2-03 work, not something this preparation task should
pre-empt.

---
*Prepared 2026-09-16 per MT-E2-01/02. Records no approval. Reproduce the audit
in §1 by reading `packages/platform/src/technology-decisions.ts` directly.*
