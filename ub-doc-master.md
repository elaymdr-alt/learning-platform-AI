# ub-doc-master
## Personal AI Learning Platform — Master Architecture
**Project:** `learning-platform-ai`  
**Version:** 2.0 — Architecture Baseline  
**Date:** 2026-09-14  
**Status:** Approved Architecture Baseline + Approved Design Direction  
**Purpose:** Master architecture and execution roadmap

---

## 1. Executive Summary

`learning-platform-ai` is a Personal AI Learning Platform in which the user is modeled as a learner whose real capability must be continuously estimated, taught, observed, and updated.

The primary objective is not maximizing assessment scores. The primary objective is maintaining a trustworthy, multidimensional representation of actual capability and using that representation to make better learning decisions.

The architecture therefore follows this closed loop:

```text
Assess
  ↓
Diagnose
  ↓
Model Learner State
  ↓
Plan
  ↓
Teach
  ↓
Observe Evidence
  ↓
Update Learner State
  ↓
Evaluate
  ↓
Adapt / Re-plan
```

The platform is designed as an AI-native system, but AI is not used where deterministic software is more reliable. Business rules, state transitions, authorization, scoring formulas, audit records, workflow control and critical validations remain deterministic wherever practical. LLMs/agents are used for reasoning, interpretation, generation, personalization and domain teaching.

This hybrid principle is foundational:

```text
Deterministic Control + Probabilistic Intelligence
```

---

# 2. Architectural Principles

## P1 — Capability over Score

A score is evidence, not the learner model.

```text
Score ≠ Learning State
```

The system must distinguish:

- Knowledge
- Conceptual Understanding
- Practical Skill
- Problem Solving
- Debugging
- Application
- Mastery
- Retention
- Prerequisites
- Knowledge Gaps
- Strengths
- Weaknesses
- Progress
- Regression
- Confidence
- Uncertainty

## P2 — Evidence-driven Adaptation

Learning decisions must be based on accumulated evidence rather than a single test.

Evidence may come from:

- Assessment
- Answers
- Explanations
- Practical tasks
- Teacher interactions
- Problem solving
- Revision performance
- Retention checks
- Learning activity completion
- Repeated mistakes

## P3 — State is First-Class

The learner state is persistent, versioned and historically traceable.

A current state must always be explainable from prior evidence.

## P4 — Least Necessary Complexity

The platform uses the lowest orchestration complexity that reliably satisfies the requirement.

Multi-agent architecture is used because specialization, isolation and domain ownership justify it—not merely because agents are fashionable.

## P5 — Explicit Contracts

Every major component has explicit:

- Mission
- Inputs
- Outputs
- Dependencies
- Preconditions
- Postconditions
- Failure behavior
- Observability requirements

## P6 — Human-centered UX

Internal AI complexity must not become user-facing complexity.

The user should understand:

1. Where am I?
2. What should I learn now?
3. Why?
4. What should I do next?
5. What evidence will show progress?

## P7 — Explainable Decisions

Every important learning decision must have a machine-readable reason.

Example:

```text
Decision:
Study "Python debugging"

Reasons:
- Practical skill below target
- High prerequisite relevance
- Repeated debugging errors
- Recent retention decay
- Confidence in diagnosis = 0.86
```

## P8 — Evaluation is Continuous

Evaluation is not only for the learner. The platform itself must be evaluated.

Agent quality, assessment quality, retrieval quality, recommendation quality, safety, latency and cost must be measurable.

## P9 — Auditability

Important state mutations, assessments, decisions, agent actions and model outputs must be traceable.

## P10 — Model Independence

Business architecture must not be coupled to one LLM vendor.

---

# 3. Approved Educational Scope

The platform contains 34 educational domains:

1. AI
2. LLM
3. Prompt Engineering
4. AI Agents
5. RAG & Embedding
6. Machine Learning
7. Deep Learning
8. Python
9. Programming & Algorithms
10. Web Development
11. Backend / API
12. Frontend
13. Databases
14. Linux
15. Networking
16. Cybersecurity
17. DevOps
18. Docker & Kubernetes
19. Cloud Computing
20. Git & GitHub
21. Software Architecture
22. System Design
23. Data Science
24. Data Engineering
25. Mathematics & Statistics
26. Technical English
27. Problem Solving
28. Research & Learning Skills
29. Productivity & Time Management
30. Business & Entrepreneurship
31. Financial Literacy
32. Communication Skills
33. Critical Thinking
34. Research & Paper Reading

For each domain:

```text
1 Teacher Agent / Domain
```

Therefore:

```text
34 Domains → 34 Teacher Agents
```

This baseline is inherited from the updated source document. 

---

# 4. Core Agent Architecture

## 4.1 Master Orchestrator / Learning Director

Mission:
Coordinate the learner's overall journey.

Responsibilities:

- Receive high-level learning state
- Coordinate Assessment and Learning flows
- Route to appropriate Teacher Agent
- Maintain workflow context
- Enforce policy and workflow boundaries
- Trigger replanning
- Coordinate with history/supervision functions

It is not the owner of every business decision. Domain knowledge remains with Teacher Agents and specialized services.

## 4.2 Teacher Agents

One specialized Teacher Agent exists per educational domain.

Mission:
Teach and interact with the learner within its domain.

Responsibilities:

- Explain
- Demonstrate
- Ask questions
- Give exercises
- Analyze learner responses
- Adapt teaching style within the assigned domain
- Produce learning evidence
- Report unresolved gaps

## 4.3 Assessment Components

Approved Assessment architecture:

```text
Educational Sources
        ↓
Knowledge / Source Agent
        ↓
Assessment Blueprint Engine
        ↓
Question Generation Agent
        ↓
Question Validation Agent
        ↓
Adaptive Exam Engine
        ↓
Answer Analysis Agent
        ↓
Scoring & KPI Engine
        ↓
Diagnostic Engine
        ↓
User Learning Profile
```

Question Bank is persistent and reusable.

The Assessment system must distinguish memorization, understanding, application, problem solving and practical ability.

## 4.4 Learning History

Learning History is the longitudinal record.

It stores:

- Assessments
- Learning activities
- Evidence
- Decisions
- Progress
- Regression
- Failures
- Successes
- Completed learning
- Reports

## 4.5 Educational Supervisor

Provides higher-level educational monitoring and trend analysis.

## 4.6 Learning Guardian

Focuses on persistence and follow-through:

- Reminders
- Missed learning
- Continuity
- Re-engagement

## 4.7 Learning Coach

Focuses on learner support:

- Interpretation
- Encouragement
- Recommendations
- Progress reflection

---

# 5. Platform Architecture

The target architecture is organized into logical planes.

```text
┌─────────────────────────────────────────────────────┐
│ Experience Plane                                    │
│ Web / Mobile / Conversation / Learning UI           │
└───────────────────────┬─────────────────────────────┘
                        │
┌───────────────────────▼─────────────────────────────┐
│ Learning Control Plane                              │
│ Master Orchestrator / Workflow / Policy / Routing   │
└───────────────┬───────────────────┬─────────────────┘
                │                   │
      ┌─────────▼────────┐ ┌────────▼───────────────┐
      │ Learning          │ │ Assessment &           │
      │ Intelligence      │ │ Evaluation             │
      │                   │ │                        │
      │ Profile           │ │ Assessment             │
      │ Adaptive Planning │ │ Diagnosis              │
      │ Path              │ │ Question Bank          │
      └─────────┬────────┘ └────────┬───────────────┘
                │                   │
┌───────────────▼───────────────────▼─────────────────┐
│ Agent Runtime / AI Services                         │
│ Teacher Agents / Analysis / Generation / Retrieval  │
└────────────────────────┬────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────┐
│ Knowledge & Data Plane                              │
│ Learner State / History / Content / Question Bank  │
│ Knowledge Graph / Search / Embeddings / Events      │
└────────────────────────┬────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────┐
│ Platform Foundation                                │
│ Auth / Secrets / Observability / Evaluation / Jobs  │
│ Policy / Security / Reliability / Infrastructure   │
└─────────────────────────────────────────────────────┘
```

This layered approach aligns with current production AI reference architectures that separate data/context, model serving, agentic runtime/orchestration, and cross-cutting governance/observability. citeturn0search1turn0search2

---

# 6. AI Architecture Strategy

The system uses a hybrid architecture:

### Deterministic

Use deterministic logic for:

- State transitions
- Permissions
- Identity
- Persistence
- Financial/accounting-like records if ever introduced
- Assessment scoring formulas
- KPI aggregation
- Workflow guards
- Retry/circuit breaker rules
- Validation schemas
- Scheduling
- Audit records

### Probabilistic

Use LLM/agents for:

- Natural-language understanding
- Explanation
- Teaching
- Question generation
- Answer interpretation
- Diagnostic reasoning
- Personalized recommendations
- Content transformation
- Semantic retrieval

### Principle

```text
LLM proposes / interprets
System validates / decides / records
```

---

# 7. Adaptive Learning Architecture

Adaptive Learning converts learner state into learning decisions.

```text
User Learning Profile
        ↓
Learning Need Detection
        ↓
Gap Classification
        ↓
Priority Evaluation
        ↓
Prerequisite Analysis
        ↓
Path Selection
        ↓
Learning Plan
        ↓
Teacher Agent
        ↓
Learning Activity
        ↓
Evidence
        ↓
Profile Update
        ↓
Replanning
```

## Learning Priority

Priority is derived from multiple dimensions rather than a single weakness score.

Core signals:

- Knowledge gap
- Skill gap
- Prerequisite importance
- Goal relevance
- Mastery target
- Retention decay
- Regression
- Repeated failure
- Confidence/uncertainty
- Recent evidence
- Estimated learning impact

A deterministic scoring/ranking layer should combine these signals, while an AI reasoning layer may explain or enrich the decision.

---

# 8. Learning Path Model

A learning path is not simply a list of topics.

Each learning unit should have:

- Objective
- Required prerequisites
- Target capability
- Difficulty
- Expected evidence
- Suggested activities
- Mastery criteria
- Review policy
- Exit criteria

Example:

```text
Learning Unit
 ├── Objective
 ├── Prerequisites
 ├── Concepts
 ├── Practice
 ├── Problem Solving
 ├── Evidence
 ├── Mastery Gate
 └── Review Trigger
```

---

# 9. Learner Model

The learner model is a multidimensional state, not a profile paragraph.

Conceptual structure:

```text
Learner
 ├── Domain State
 │    ├── Skill State
 │    ├── Knowledge State
 │    ├── Mastery
 │    ├── Retention
 │    ├── Confidence
 │    └── Evidence
 │
 ├── Goals
 ├── Preferences
 ├── Learning History
 ├── Current Path
 └── Decision History
```

Each important state should support:

- Current value
- Confidence
- Evidence references
- Timestamp
- Previous value
- Change reason

---

# 10. Knowledge Architecture

The knowledge layer should separate:

### Source of Knowledge

Educational sources, documents, lessons, references.

### Knowledge Representation

Canonical concepts, skills, prerequisites, relationships and metadata.

### Retrieval

Search/retrieval mechanisms for relevant source material.

### Learner Knowledge

What the system believes the learner knows.

These are different concepts and must not be conflated.

---

# 11. RAG Strategy

RAG is a platform capability, not the entire intelligence architecture.

Use RAG for:

- Source-grounded teaching
- Educational content retrieval
- Assessment source grounding
- Citation/evidence retrieval
- Teacher Agent domain knowledge

Do not use vector similarity alone as the learner model.

A robust retrieval design should support:

```text
Metadata filtering
+
Keyword retrieval
+
Semantic retrieval
+
Reranking
+
Source authority
+
Version awareness
```

---

# 12. Agent Orchestration

The platform should support multiple orchestration patterns, but not use all of them indiscriminately.

Current default:

```text
Deterministic Workflow
+
Specialized Agent Invocation
+
Validated Handoffs
```

Possible patterns:

- Sequential
- Concurrent
- Handoff
- Manager/Planner
- Human approval where required

Current architecture favors explicit workflow control for educational decisions.

Modern agent architecture guidance emphasizes choosing the lowest necessary complexity and validating outputs between agents to prevent error propagation. citeturn0search3turn0search5

---

# 13. State and Workflow

Long-running learning processes require durable state.

A learning workflow must survive:

- User disconnect
- Agent failure
- Retry
- Model timeout
- Partial completion
- Deployment
- Replanning

Conceptually:

```text
Workflow Instance
 ├── State
 ├── Current Step
 ├── Evidence
 ├── Decisions
 ├── Retries
 ├── Checkpoints
 └── Completion Status
```

---

# 14. Event-Driven Learning Loop

Important state changes should produce domain events.

Examples:

```text
AssessmentCompleted
DiagnosticUpdated
LearningPlanCreated
LearningActivityStarted
LearningActivityCompleted
EvidenceCaptured
MasteryChanged
RetentionDecayDetected
RegressionDetected
LearningPlanReplanned
```

Events support:

- History
- Analytics
- Notifications
- Supervisor reports
- Replanning
- Auditability

---

# 15. Evaluation Architecture

The platform needs two evaluation layers.

## Learner Evaluation

Measures:

- Capability
- Mastery
- Retention
- Practical ability
- Progress

## Platform Evaluation

Measures:

- Assessment validity
- Question quality
- Agent quality
- Retrieval quality
- Recommendation quality
- Hallucination rate
- Safety
- Latency
- Cost
- Reliability

Production GenAI guidance increasingly treats evaluation as a measurable engineering discipline rather than subjective "vibes-based" testing. citeturn0search8

---

# 16. Observability

AI systems require traceability across:

```text
User
 ↓
Workflow
 ↓
Agent
 ↓
Model
 ↓
Tool
 ↓
Retrieval
 ↓
Output
 ↓
Decision
```

Telemetry should support:

- Trace ID
- Workflow ID
- Agent ID
- Model ID
- Prompt/version identifier
- Tool calls
- Retrieval sources
- Latency
- Token usage
- Errors
- Decision metadata

OpenTelemetry-compatible tracing is a suitable architectural requirement because agent behavior is nondeterministic and execution traces are essential for diagnosing failures and bottlenecks. citeturn0search19

---

# 17. Security Architecture

Security is cross-cutting.

Required principles:

- Authentication
- Authorization
- Least privilege
- Tenant/user isolation
- Secret management
- Data encryption
- Tool permission boundaries
- Retrieval access control
- Prompt-injection defense
- Audit logging
- Agent action controls

Each agent must only receive the minimum data and tools necessary for its responsibility.

Modern multi-agent guidance specifically emphasizes identity propagation, security trimming, least privilege and guardrails at multiple orchestration points. citeturn0search5

---

# 18. Reliability

The system must assume:

- LLM failures
- malformed outputs
- tool failures
- unavailable retrieval
- timeout
- rate limits
- conflicting agent outputs
- stale knowledge

Required controls:

- Schema validation
- Retries
- Exponential backoff
- Circuit breakers
- Timeouts
- Checkpoints
- Idempotency
- Dead-letter handling
- Fallback behavior
- Human escalation for high-impact uncertainty

---

# 19. Data Architecture Principles

Canonical data should be separated from derived projections.

Core conceptual entities:

```text
User
LearnerProfile
Domain
Skill
Concept
Prerequisite
Assessment
Question
QuestionVersion
Answer
AssessmentResult
LearningEvidence
LearningActivity
LearningPlan
LearningPath
LearningDecision
LearningHistoryEvent
EducationalSource
ContentUnit
AgentExecution
EvaluationResult
```

Detailed physical schema is defined later in `sub-doc-phase07`.

---

# 20. Technology Strategy

Technology is selected after architecture, not before it.

Required characteristics:

- API-first
- Model-agnostic
- Container-friendly
- Observable
- Horizontally scalable
- Async workflow capable
- Transactional persistence
- Vector/search support
- Strong typing/schema validation
- Automated testing
- CI/CD
- Secrets management

The final stack decision is delegated to `sub-doc-phase09`.

---

# 21. Scalability Strategy

The platform must scale independently in these dimensions:

```text
Users
Domains
Teacher Agents
Assessment volume
Learning activities
Knowledge sources
LLM calls
Background workflows
Telemetry
```

Avoid making one central agent a throughput bottleneck.

The Master Orchestrator is a coordination authority, not a single-process bottleneck.

---

# 22. Cost Architecture

Cost must be measurable per:

- User
- Workflow
- Agent
- Model
- Token
- Retrieval
- Assessment
- Learning session

The platform should support model routing by task:

```text
Simple task → lower-cost model
Complex reasoning → stronger model
Deterministic task → no LLM
```

Any paid API, managed service or cloud resource must be listed in the financial approval section of the relevant phase.

---

# 23. Governance

The platform requires:

- Versioned prompts
- Versioned agent definitions
- Versioned knowledge
- Versioned assessments
- Versioned learning policies
- Decision audit
- Model registry
- Evaluation datasets
- Release gates

No model/prompt/content change should silently alter historical interpretation.

---

# 24. Architecture Decision Records

Every major architecture decision must have:

```text
Problem
Context
Options
Trade-offs
Decision
Consequences
Status
Date
```

Status values:

- Approved
- Proposed
- Superseded
- Rejected

---

# 25. Roadmap

| Phase | Scope | Document |
|---|---|---|
| 01 | Adaptive Learning Decision Architecture | `sub-doc-phase01` |
| 02 | Learning Path & Curriculum Architecture | `sub-doc-phase02` |
| 03 | Learning Activity & Teaching Flow | `sub-doc-phase03` |
| 04 | Learner Model & Learning State Evolution | `sub-doc-phase04` |
| 05 | Learning Intelligence & Decision Engine | `sub-doc-phase05` |
| 06 | Platform/System Architecture Refinement | `sub-doc-phase06` |
| 07 | Data Architecture & Persistence | `sub-doc-phase07` |
| 08 | AI / Agent Runtime Architecture | `sub-doc-phase08` |
| 09 | Technology Stack & Infrastructure Decision | `sub-doc-phase09` |
| 10 | Implementation Architecture | `sub-doc-phase10` |
| 11 | Evaluation, Quality & Safety | `sub-doc-phase11` |
| 12 | Deployment, SRE & Operations | `sub-doc-phase12` |
| 13 | MLOps, Continuous Improvement & System Evolution | `sub-doc-phase13` |

---

# 26. Definition of Done for Architecture

The architecture is considered implementation-ready only when:

- Responsibilities are explicit.
- Data ownership is explicit.
- Workflow ownership is explicit.
- Failure modes are defined.
- Security boundaries are defined.
- Evaluation metrics exist.
- Observability exists.
- Versioning exists.
- Cost drivers are measurable.
- Technology decisions are recorded.
- Acceptance criteria exist for every major component.

---

# 27. Master Architecture Status

## Approved

- 34 educational domains
- 34 Teacher Agents
- Master Orchestrator / Learning Director
- Assessment architecture
- User Learning Profile
- Learning History
- Educational Supervisor
- Learning Guardian
- Learning Coach
- Adaptive Learning as the next architectural layer
- Evidence-driven learning loop
- Modern layered AI-platform design principles

## Approved Direction

- Hybrid deterministic + probabilistic architecture
- Explicit contracts
- Durable workflows
- Event-driven evidence/history
- Evaluation and observability as first-class architecture
- Security and governance as cross-cutting concerns
- Model/provider independence
- Minimum necessary agent complexity

## Deferred to Execution Phases

- Exact database
- Exact vector database
- Exact LLM provider
- Exact embedding provider
- Exact agent framework
- Exact cloud/infrastructure
- Exact implementation topology

---

# 28. Next Execution Document

The first execution document is:

`sub-doc-phase01`

**Adaptive Learning Decision Architecture**

It defines the exact decision mechanism that converts learner state into the next best learning action.
