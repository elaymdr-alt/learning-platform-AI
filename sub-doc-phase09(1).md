# sub-doc-phase09
## Technology Stack & Infrastructure Decision

**Project:** `learning-platform-ai`  
**Parent:** `ub-doc-master`  
**Status:** Execution Design  
**Phase:** 09

---

## 1. Purpose

This document converts the master architecture into an execution-ready specification for this phase. It does not silently change approved architecture. Any new architectural capability is explicitly marked as an Architecture Decision.

## 2. Scope

- Select implementation stack.
- Select database/search/vector technologies.
- Select model/provider strategy.
- Select deployment/runtime.
- Define cost and operational trade-offs.

## 3. Non-Goals

- Do not redesign unrelated phases.
- Do not introduce technology merely for convenience.
- Do not bypass canonical learner-state/history ownership.
- Do not allow an LLM to silently mutate authoritative state.

## 4. Architecture Method

This phase follows:
- contract-first design
- explicit ownership
- deterministic control around probabilistic AI
- durable workflows
- evidence-based decisions
- versioning and auditability
- evaluation before production release

## 5. Component Contract

Every component defined here must document:

| Field | Requirement |
|---|---|
| Mission | Why it exists |
| Inputs | Exact input contract |
| Outputs | Exact output contract |
| Dependencies | Required services/data |
| State | Persistent/ephemeral state |
| Failure | Failure modes |
| Security | Access boundary |
| Observability | Required telemetry |
| Evaluation | Quality metrics |

## 6. Data Contract

All persistent records require:
- stable identifier
- schema/version
- created_at
- updated_at where applicable
- source/evidence reference where applicable
- provenance
- status
- auditability

## 7. Workflow Contract

Every long-running workflow must define:
1. trigger
2. input validation
3. state initialization
4. execution steps
5. checkpoint
6. failure/retry behavior
7. completion
8. emitted events
9. audit record

## 8. AI Boundary

LLMs/agents may propose, interpret, generate and explain. Deterministic services validate schemas, permissions, state transitions, scoring and persistence.

## 9. Observability

At minimum capture:
- trace_id
- workflow_id
- user_id/tenant-safe identifier
- component
- model/provider where applicable
- latency
- token/cost metadata where available
- tool calls
- retrieval references
- errors
- decision outcome

## 10. Security

Apply:
- least privilege
- authenticated calls
- authorization at every boundary
- user-data isolation
- secret isolation
- tool allowlists
- prompt-injection defenses
- audit logs

## 11. Testing

Required test classes:
- unit
- contract
- workflow
- integration
- adversarial
- evaluation dataset
- regression
- load/performance where applicable

## 12. Financial/API Approval

Any paid:
- model/API
- cloud service
- managed database
- managed vector/search
- observability service

must be listed with:
- provider
- service
- why needed
- expected usage
- cost driver
- alternatives
- approval status

## 13. Acceptance Criteria

The phase is complete only when:
- scope requirements are implemented in architecture documentation
- contracts are explicit
- failure modes are covered
- security is defined
- observability is defined
- evaluation is defined
- financial decisions are isolated
- downstream dependencies are documented

## 14. Deliverables

The phase must produce:
- architecture diagrams
- component contracts
- workflow definitions
- data contracts
- event definitions where applicable
- ADRs
- test/evaluation plan
- operational requirements
- financial approval section

## 15. Exit Gate

The phase may proceed to the next phase only after:
- architecture review
- contradiction check against `ub-doc-master`
- acceptance criteria review
- unresolved risks documented
- ADRs finalized

## 16. Technology Selection

Technology selection must be scored against:
- functional fit
- reliability
- ecosystem
- operational maturity
- developer productivity
- lock-in
- performance
- security
- cost
- AI integration
- migration path

No tool is selected solely because it is popular.

## 17. Financial Gate

Every paid dependency requires explicit approval status before adoption.

## 18. Provider Decision Output Contract

Phase 09 must produce a technology decision record that Phase 10 can consume without re-opening already approved architecture constraints.

For every selected or considered paid dependency, record:
- provider
- service
- capability
- functional reason
- expected usage
- cost driver
- alternatives
- approval status
- lock-in considerations
- migration path

For model/API providers also record:
- model capability class
- supported interface/abstraction
- context/output constraints where relevant
- availability/reliability assumptions
- routing/fallback implications

Phase 09 must distinguish:

```text
Architecture Requirement
        ↓
Technology Decision
        ↓
Approved / Rejected / Deferred
        ↓
Implementation Input to Phase 10
```

A technology choice must not silently become a business or financial approval. Paid adoption remains conditional on explicit user approval.

## 19. Cost Observability vs Cost Policy

These are separate concerns.

**Cost Observability** measures:
- token usage
- model/API usage
- retrieval usage
- workflow/agent usage
- estimated or reported cost

**Cost Policy** defines constraints such as:
- budget boundary
- model-routing eligibility
- escalation conditions
- approval-required usage

Cost Policy must not be hard-coded into a provider-specific architecture decision. The exact commercial thresholds remain subject to approval.
