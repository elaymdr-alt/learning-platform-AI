import type {
  AgentExecution,
  CostRecord,
  DomainEvent,
  EvaluationResult,
  LearningActivity,
  LearningDecision,
  LearningEvidence,
  LearningPath,
  LearningPlan,
  LearnerState,
  LifecycleActionRecord,
  Question,
  QuestionVersion,
  EducationalSource,
  WorkflowInstance,
} from '@lpa/contracts';

/**
 * Canonical persistence contracts — phase 07 §16.
 *
 * Ownership rules encoded here:
 *  - learner state is canonical and versioned; snapshots are never overwritten
 *  - evidence is append-only (corrections produce compensating records)
 *  - events are append-only and delivered outside the write transaction
 *  - derived projections are rebuildable and therefore absent from this surface
 *
 * These interfaces are deliberately dialect-neutral. The in-memory adapter
 * implements them for local development and tests; a PostgreSQL adapter
 * implements the same contract against `migrations/`.
 */

export interface Repository<T> {
  get(id: string): Promise<T | undefined>;
  save(entity: T): Promise<T>;
  delete(id: string): Promise<boolean>;
  list(predicate?: (entity: T) => boolean): Promise<readonly T[]>;
  count(): Promise<number>;
}

export interface EvidenceQuery {
  readonly since?: string;
  readonly until?: string;
  readonly limit?: number;
}

/** Versioned canonical learner state. History is never destroyed. */
export interface LearnerStateRepository {
  getCurrent(learnerId: string): Promise<LearnerState | undefined>;
  getSnapshot(learnerId: string, version: number): Promise<LearnerState | undefined>;
  listVersions(learnerId: string): Promise<readonly LearnerState[]>;
  /** Drives scheduled sweeps (retention, cost, supervisor reports). */
  listLearnerIds(): Promise<readonly string[]>;
  saveSnapshot(state: LearnerState): Promise<LearnerState>;
}

/** Append-only evidence log (phase 07 §18.1). */
export interface EvidenceRepository {
  append(evidence: LearningEvidence): Promise<LearningEvidence>;
  get(evidenceId: string): Promise<LearningEvidence | undefined>;
  listByLearner(learnerId: string, query?: EvidenceQuery): Promise<readonly LearningEvidence[]>;
  listBySkill(skillId: string): Promise<readonly LearningEvidence[]>;
}

export interface DecisionRepository {
  save(decision: LearningDecision): Promise<LearningDecision>;
  get(decisionId: string): Promise<LearningDecision | undefined>;
  listByLearner(learnerId: string, status?: LearningDecision['status']): Promise<readonly LearningDecision[]>;
  /** Decisions awaiting outcome evaluation (phase 01 §19). */
  listPendingOutcome(learnerId: string): Promise<readonly LearningDecision[]>;
}

export interface PathRepository {
  save(path: LearningPath): Promise<LearningPath>;
  get(pathId: string): Promise<LearningPath | undefined>;
  getActive(learnerId: string): Promise<LearningPath | undefined>;
  listVersions(learnerId: string): Promise<readonly LearningPath[]>;
}

export interface PlanRepository {
  save(plan: LearningPlan): Promise<LearningPlan>;
  get(planId: string): Promise<LearningPlan | undefined>;
  getActive(learnerId: string): Promise<LearningPlan | undefined>;
}

export interface ActivityRepository {
  save(activity: LearningActivity): Promise<LearningActivity>;
  get(activityId: string): Promise<LearningActivity | undefined>;
  listOpenByLearner(learnerId: string): Promise<readonly LearningActivity[]>;
  /** Full history, newest last; drives remediation credit and session replay. */
  listByLearner(learnerId: string): Promise<readonly LearningActivity[]>;
}

export interface EventStoreFilter {
  readonly aggregate_id?: string;
  readonly learner_id?: string;
  readonly event_type?: DomainEvent['event_type'];
  readonly since?: string;
}

export interface EventStore {
  append(events: readonly DomainEvent[]): Promise<void>;
  read(filter?: EventStoreFilter): Promise<readonly DomainEvent[]>;
  count(): Promise<number>;
}

export interface AgentExecutionRepository {
  save(execution: AgentExecution): Promise<AgentExecution>;
  get(executionId: string): Promise<AgentExecution | undefined>;
  listByTrace(traceId: string): Promise<readonly AgentExecution[]>;
}

export interface WorkflowRepository {
  save(instance: WorkflowInstance): Promise<WorkflowInstance>;
  get(workflowId: string): Promise<WorkflowInstance | undefined>;
  /** Used by the recovery sweeper after a restart (phase 12 §17). */
  listIncomplete(): Promise<readonly WorkflowInstance[]>;
}

export interface QuestionBankRepository {
  saveQuestion(question: Question): Promise<Question>;
  saveVersion(version: QuestionVersion): Promise<QuestionVersion>;
  getQuestion(questionId: string): Promise<Question | undefined>;
  getVersion(versionId: string): Promise<QuestionVersion | undefined>;
  listByObjective(objectiveId: string): Promise<readonly Question[]>;
}

export interface SourceRepository {
  saveSource(source: EducationalSource): Promise<EducationalSource>;
  getSource(sourceId: string): Promise<EducationalSource | undefined>;
  listByDomain(domainSlug: string): Promise<readonly EducationalSource[]>;
}

export interface EvaluationRepository {
  saveResult(result: EvaluationResult): Promise<EvaluationResult>;
  getResult(resultId: string): Promise<EvaluationResult | undefined>;
  listByDataset(datasetId: string): Promise<readonly EvaluationResult[]>;
}

export interface CostStore {
  append(record: CostRecord): Promise<CostRecord>;
  listByDimension(dimension: CostRecord['dimension']): Promise<readonly CostRecord[]>;
}

/**
 * Lifecycle action log (phase 07 §17). Append-only: an executed archival or
 * erasure is a fact and is never rewritten.
 */
export interface LifecycleRepository {
  append(record: LifecycleActionRecord): Promise<LifecycleActionRecord>;
  listByLearner(learnerId: string): Promise<readonly LifecycleActionRecord[]>;
  count(): Promise<number>;
}

/** Per-repository counts removed by a learner erasure, for the audit record. */
export type ErasureCounts = Readonly<Record<string, number>> & {
  readonly evidence: number;
  readonly events: number;
  readonly decisions: number;
  readonly activities: number;
  readonly paths: number;
  readonly plans: number;
  readonly agent_executions: number;
  readonly workflows: number;
  readonly state_snapshots: number;
};

/**
 * Learner erasure — phase 07 §17 ("deletion").
 *
 * Removes every canonical record that belongs to one learner. It must be called
 * inside the lifecycle transaction: evidence and events are append-only for
 * normal operation, but an approved erasure is the one operation allowed to
 * remove them, and it records what it removed via `LifecycleActionRecord`.
 */
export interface DataStore extends RepositorySupport {
  /** Physically removes all learner-scoped records; returns what was removed. */
  purgeLearner(learnerId: string): Promise<ErasureCounts>;
}

/** Structural alias so the DataStore declaration stays one object literal. */
export interface RepositorySupport {
  readonly learnerStates: LearnerStateRepository;
  readonly evidence: EvidenceRepository;
  readonly decisions: DecisionRepository;
  readonly paths: PathRepository;
  readonly plans: PlanRepository;
  readonly activities: ActivityRepository;
  readonly events: EventStore;
  readonly agentExecutions: AgentExecutionRepository;
  readonly workflows: WorkflowRepository;
  readonly questions: QuestionBankRepository;
  readonly sources: SourceRepository;
  readonly evaluations: EvaluationRepository;
  readonly costs: CostStore;
  readonly lifecycle: LifecycleRepository;
}

export interface DataStoreFactory {
  readonly adapter: 'memory' | 'postgres';
  connect(): Promise<DataStore>;
  close(): Promise<void>;
}
