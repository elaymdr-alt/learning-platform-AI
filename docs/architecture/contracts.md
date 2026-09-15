# Cross-plane contract map (master §19, phase 10 §19)

`@lpa/contracts` is the only package every other package may depend on. It has no
runtime dependencies beyond `zod`, so the contract surface can never be broken by a
change in an adapter. Every schema here is verified at its boundary; nothing crosses
a plane as an untyped object.

## Contract groups

| File | Contracts | Producer | Consumer |
|---|---|---|---|
| `common.ts` | `Timestamp`, `SchemaVersion`, `Provenance`, `AuditRef`, `RecordMeta`, `RecordRef`, `Confidence` | all | all |
| `ids.ts` | branded ids for all 25 canonical entities — `LearnerId`, `SkillId`, `LearningUnitId`, `LearningDecisionId`, `EvidenceId`, `WorkflowId`, `AgentExecutionId`, `TraceId` … | all | all |
| `domains.ts` | `Domain`, `DomainSlug`, `EducationDomain`, `DOMAIN`, `teacherAgentIdForDomain` | curriculum plane | intelligence, assessment, agent-runtime |
| `learner-state.ts` | `SkillState`, `DomainState`, `LearnerState`, `LearnerStateRef`, `ChangeReason`, `Trend`, `PrerequisiteStatus`, `LearningGoal`, `LearnerPreference` | phase 04 | 01, 05, 11, 12 |
| `evidence.ts` | `LearningEvidence`, `EvidenceType`, `CapabilityAspect`, `Observation` | phase 03 activities | 04, 05, 11 |
| `decision.ts` | `LearningDecision`, `DecisionReason`, `DecisionReasonCode`, `DecisionConstraint`, `DecisionOutcomeRef`, `ExpectedOutcome`, `DecisionActionType` | phase 01/05 | 03, 12, 11 |
| `curriculum.ts` | `CurriculumGraph`, `LearningUnit`, `Prerequisite`, `MasteryCriteria`, `LearningPlan`, `LearningPath`, `PathItem`, `ReviewPolicy` | phase 02 | 01, 03, 04 |
| `activity.ts` | `LearningActivity`, `ActivityType`, `TeachingLoopStage`, `InteractionSession` | phase 03 | 08 agents, 06 workflows |
| `assessment.ts` | `AssessmentBlueprint`, `Question`, `QuestionVersion`, `Answer`, `ScoringResult`, `AssessmentResult`, `DiagnosticFinding`, `DiagnosticResult`, `LearningObjective` | assessment plane | 04, 05, 11 |
| `knowledge.ts` | `EducationalSource`, `SourceAuthority`, `ContentUnit`, `Concept`, `Skill`, `RetrievalQuery`, `RetrievedChunk`, `RetrievalResult` | phase 11 / 07 §18.6 | 08 agents, 12 API |
| `agent.ts` | `AgentDefinition`, `HandoffEnvelope`, `ToolInvocation`, `ModelInvocationRecord`, `AgentExecution`, `Guardrail`, `ModelPolicy`, `PermissionScope` | phase 08 | 06 workflows, 13 governance |
| `events.ts` | `DomainEventType` (replanning triggers, learner-state changes, workflow lifecycle), `DomainEvent`, `EventDelivery` | 01, 04, 06, 12, 13 | `@lpa/events`, 12 API |
| `workflow.ts` | `WorkflowInstance`, `WorkflowDefinition`, `WorkflowStepDefinition`, `WorkflowStepRecord`, `WorkflowCheckpoint`, `RetryPolicy`, `CircuitBreaker`, `WorkflowName` | phase 06 | 12 worker, 13 |
| `observability.ts` | `TraceContext`, `Span`, `SpanKind`, `TelemetryRecord` | master §16 | all |
| `cost.ts` | `CostRecord`, `CostDimension`, `RoutingRule`, `CostPolicy` | master §16 / phase 09 | 12 API, 13 |
| `governance.ts` | `VersionedArtefact`, `VersionedArtefactType`, `ArchitectureDecisionRecord`, `AdrStatus`, `TechnologyDecision`, `ApprovalStatus` | phase 13 | 11, 12 |
| `evaluation.ts` | `EvaluationDataset`, `EvaluationCase`, `EvaluationResult`, `EvaluationMetric`, `EvaluatorKind`, `ReleaseGate`, `ReleaseGateDecision` | phase 11 | 12 worker, CI |

## Invariants that hold across planes

1. **Ids are branded.** A `LearningUnitId` cannot be passed where a `SkillId` is
   required; the compiler rejects it. This is why `@lpa/contracts` owns the id module
   rather than each package minting its own.
2. **Timestamps are ISO-8601 UTC strings**, never `Date` objects, so an event or
   snapshot is byte-identical after a JSON round-trip and hashable for integrity.
3. **Probabilities are constrained, not clipped silently.** `mastery`, `confidence`
   and `retention` are validated into `[0, 1]` at the boundary; a value out of range
   is a bug that surfaces at the edge instead of corrupting state that surfaces later.
4. **Every artefact carries its version.** `SchemaVersion`, `WorkflowName` and
   `Provenance.policy_version` are required, so any decision can be replayed against
   the policy that produced it.
5. **Evidence is referenced, never inlined.** `DecisionReason` and `LearningDecision`
   cite `EvidenceId` values; payloads stay in the append-only evidence store.
6. **Provenance distinguishes deterministic from model-derived.** `Provenance.method`
   is `deterministic` | `model` | `human`. The decision engine must report
   `deterministic`, and the contract makes a lie detectable by a test.
7. **Two representations of a domain exist on purpose.** `DomainSlugSchema`
   (`maths`, `physics`, …) is the routing/agent key; the education-domain object
   carries the human-facing definition. Do not derive one from the other by
   string manipulation.

## Verifying contracts

`packages/contracts/src/contracts.test.ts` exercises the parse/refine behaviour of
every schema group, including the rejection cases (unknown activity type, mastery out
of range, missing policy version, malformed evidence reference). Contract changes
must keep that suite green before any consumer is touched.
