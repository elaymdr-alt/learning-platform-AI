# ADR-0011: Model provider is an OpenAI-compatible endpoint (local 9router), free-tier only

**Date:** 2026-10-12
**Status:** Approved by the owner (`elaymdr@gmail.com`, 2026-10-12)
**Relates to:** ADR-0004 (provider independence), ADR-0006 (financial gate)

## Problem

The platform ran only on a deterministic stub, so no teaching flow could use a real model.
ADR-0006 forbids binding a model provider until the owner approves it, and the catalogue entry
`prv_model-provider` was `deferred` with no provider selected.

## Context

- The owner runs a local **9router**: an OpenAI-compatible proxy that connects many providers
  and lets the owner build named *combos* (an ordered fallback list of models). The combo for
  this project is called `learning` and currently contains only free-tier models.
- ADR-0004 requires agents to ask for a capability class, never a vendor or model name.
- CLAUDE.md §3/§4: an unapproved provider must throw, never silently degrade, and tests must
  pass with no network and no API key.

## Options considered

1. **A vendor SDK for one provider (e.g. OpenRouter directly).** Rejected: couples the code to
   one vendor and puts fallback logic in this repository.
2. **One gateway for any OpenAI-compatible `/chat/completions` endpoint, configured by URL, key
   and model name.** Fallback and model choice live in the router. Chosen.
3. **Keep the stub only.** Safe, but leaves the product unable to teach.

## Decision

Adopt option 2.

- `@lpa/agent-runtime` gains `OpenAiCompatibleGateway` and `createProviderRegistry`.
  `LPA_MODEL_PROVIDER=openai-compatible` selects it; `stub` stays the default.
- Configuration: `LPA_MODEL_BASE_URL`, `LPA_MODEL_API_KEY`, `LPA_MODEL_NAME` (the combo name).
  Config validation refuses a non-stub provider without a URL and a model name.
- `prv_model-provider` is recorded as `approved` (both `decision_status` and
  `cost_approval_status`), and the approval artefact lives in `config/approvals.json`
  (git-ignored). `compose()` runs `assertTechnologyApproved('prv_model-provider')` and returns
  `NOT_IMPLEMENTED` without it; it never serves the stub in its place.
- The registry registers the real provider **before** the stub, because `resolve` takes the first
  eligible entry; the stub still serves `no_model` and `embedding`.
- The gateway returns classified errors (`RATE_LIMITED`, `TIMEOUT`, `PROVIDER_FAILURE`) and never
  invents a reply. An unknown price is `null`, not `0`. The API key never appears in an error.
- Entry points (`apps/api`, `apps/worker`) load a local `.env` via `loadLocalEnvFile`; real
  environment variables win, a missing file is fine, any other read failure throws.
- **The CI financial gate now expects exactly 4 approved decisions** (language, schema, postgres,
  model provider) instead of 3. CLAUDE.md §3 is updated to match.

## Consequences

- The approval covers **free-tier models only**. Adding a paid model to the `learning` combo is a
  new cost decision: record it here before doing it, and set `LPA_COST_POLICY_MODE=enforce` with
  `LPA_MONTHLY_BUDGET_USD`.
- Free-tier providers may retain prompts. Until the combo is restricted to non-retaining models,
  no real learner personal data may be sent to the model.
- Model choice and fallback order are changed in 9router, not in this repository.
- Agents still declare their own deterministic fallback (`model_policy.fallback`); the gateway
  does not degrade for them.

## Revisit when

A paid model enters the combo, the platform is deployed beyond the owner's machine (the router is
local), or embeddings are needed (the gateway serves chat classes only).
