# Architecture Decision Records

One file per decision, numbered, never deleted. A decision that changes is
superseded, not edited (phase 13 §17). The lifecycle is enforced by
`packages/governance/src/adr.ts`; `/specs/adr` on the API lists the corpus.

| ADR | Decision | Status |
|---|---|---|
| [0001](ADR-0001-record-architecture-decisions.md) | Record architecture decisions | accepted |
| [0002](ADR-0002-technology-stack.md) | Technology stack: TypeScript, Node 24, npm workspaces, zod | accepted |
| [0003](ADR-0003-workspace-and-module-boundaries.md) | Workspace and module boundaries | accepted |
| [0004](ADR-0004-model-provider-independence.md) | Model provider independence | accepted |
| [0005](ADR-0005-canonical-learner-state-boundary.md) | Canonical learner state boundary | accepted |
| [0006](ADR-0006-financial-gate-no-paid-dependency-by-default.md) | Financial gate: no paid dependency by default | accepted |
| [0007](ADR-0007-retrieval-is-an-evidence-provider.md) | Retrieval is an evidence provider, not a decision maker | accepted |
| [0008](ADR-0008-durable-workflow-engine-in-process-first.md) | Durable workflow engine, in-process first | accepted |
| [0009](ADR-0009-data-lifecycle-auditable-erasure.md) | Data lifecycle as versioned policy with auditable erasure | accepted |
| [0010](ADR-0010-experiments-observe-before-they-serve.md) | Experiments observe before they serve | accepted |
| [0011](ADR-0011-model-provider-openai-compatible-router.md) | Model provider: OpenAI-compatible router (9router), free-tier only | accepted |
| [0012](ADR-0012-mentor-explanations-guardrails.md) | Mentor explanations: model-assisted, deterministic fallback, rate-limited | accepted |
| [0013](ADR-0013-personal-coach-and-local-code-execution.md) | Personal coach: local Python execution, tutor and assessor | accepted |
| [0014](ADR-0014-academy-grounded-courses.md) | Academy: courses grounded in official sources with local RAG | accepted |

## How to read these

Each ADR states the context, the decision, the consequences, the alternatives that
were rejected and why, and the conditions under which the decision should be
revisited. ADR-0006 is the one that gates real spend: it is the reason the default
provider is a stub and PostgreSQL is deferred despite being the documented target.
