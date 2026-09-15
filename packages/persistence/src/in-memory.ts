import type {
  AgentExecution,
  CostRecord,
  DomainEvent,
  EducationalSource,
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
  WorkflowInstance,
} from '@lpa/contracts';

import type {
  ActivityRepository,
  AgentExecutionRepository,
  CostStore,
  DataStore,
  DataStoreFactory,
  DecisionRepository,
  ErasureCounts,
  EvaluationRepository,
  EvidenceQuery,
  EvidenceRepository,
  EventStore,
  EventStoreFilter,
  LearnerStateRepository,
  LifecycleRepository,
  PathRepository,
  PlanRepository,
  QuestionBankRepository,
  SourceRepository,
  WorkflowRepository,
} from './repositories.js';

/**
 * In-memory adapter.
 *
 * Purpose: local development, unit tests and evaluation runs without a
 * database. It implements the same contracts as the PostgreSQL adapter so
 * behaviour tested here remains meaningful there.
 *
 * Known differences, documented rather than hidden:
 *  - no real transaction isolation (see `unit-of-work.ts`)
 *  - no vector search; retrieval uses the retrieval package, not this store
 */

class InMemoryLearnerStateRepository implements LearnerStateRepository {
  private readonly snapshots = new Map<string, LearnerState>();
  private readonly current = new Map<string, number>();

  public async getCurrent(learnerId: string): Promise<LearnerState | undefined> {
    const version = this.current.get(learnerId);
    return version === undefined ? undefined : this.snapshots.get(`${learnerId}@${version}`);
  }

  public async getSnapshot(learnerId: string, version: number): Promise<LearnerState | undefined> {
    return this.snapshots.get(`${learnerId}@${version}`);
  }

  public async listVersions(learnerId: string): Promise<readonly LearnerState[]> {
    return [...this.snapshots.entries()]
      .filter(([key]) => key.startsWith(`${learnerId}@`))
      .map(([, state]) => state)
      .sort((left, right) => left.snapshot_version - right.snapshot_version);
  }

  public async listLearnerIds(): Promise<readonly string[]> {
    return [...this.current.keys()].sort();
  }

  public async saveSnapshot(state: LearnerState): Promise<LearnerState> {
    const key = `${state.learner_id}@${state.snapshot_version}`;
    if (this.snapshots.has(key)) {
      throw new Error(`learner state snapshot is immutable: ${key}`);
    }
    this.snapshots.set(key, state);
    this.current.set(state.learner_id, state.snapshot_version);
    return state;
  }

  /** Adapter-internal erasure surface (phase 07 §17); not part of the contract. */
  public async removeSnapshot(key: string): Promise<boolean> {
    const deleted = this.snapshots.delete(key);
    const [learnerId, version] = key.split('@');
    if (learnerId !== undefined && this.current.get(learnerId) === Number(version)) {
      this.current.delete(learnerId);
    }
    return deleted;
  }
}

class InMemoryEvidenceRepository implements EvidenceRepository {
  private readonly items = new Map<string, LearningEvidence>();

  public async append(evidence: LearningEvidence): Promise<LearningEvidence> {
    if (this.items.has(evidence.evidence_id)) {
      throw new Error(`evidence is append-only: ${evidence.evidence_id} already exists`);
    }
    this.items.set(evidence.evidence_id, evidence);
    return evidence;
  }

  public async get(evidenceId: string): Promise<LearningEvidence | undefined> {
    return this.items.get(evidenceId);
  }

  public async listByLearner(learnerId: string, query?: EvidenceQuery): Promise<readonly LearningEvidence[]> {
    return [...this.items.values()]
      .filter((evidence) => evidence.learner_id === learnerId)
      .filter((evidence) => query?.since === undefined || evidence.observed_at >= query.since)
      .filter((evidence) => query?.until === undefined || evidence.observed_at <= query.until)
      .sort((left, right) => left.observed_at.localeCompare(right.observed_at))
      .slice(0, query?.limit ?? Number.MAX_SAFE_INTEGER);
  }

  public async listBySkill(skillId: string): Promise<readonly LearningEvidence[]> {
    return [...this.items.values()].filter((evidence) =>
      evidence.observations.some((observation) => observation.target_skill_id === skillId),
    );
  }

  /** Adapter-internal erasure surface (phase 07 §17); not part of the contract. */
  public async remove(evidenceId: string): Promise<boolean> {
    return this.items.delete(evidenceId);
  }
}

class InMemoryDecisionRepository implements DecisionRepository {
  private readonly items = new Map<string, LearningDecision>();

  public async save(decision: LearningDecision): Promise<LearningDecision> {
    this.items.set(decision.decision_id, decision);
    return decision;
  }

  public async get(decisionId: string): Promise<LearningDecision | undefined> {
    return this.items.get(decisionId);
  }

  public async listByLearner(
    learnerId: string,
    status?: LearningDecision['status'],
  ): Promise<readonly LearningDecision[]> {
    return [...this.items.values()]
      .filter((decision) => decision.learner_id === learnerId)
      .filter((decision) => status === undefined || decision.status === status)
      .sort((left, right) => right.created_at.localeCompare(left.created_at));
  }

  public async listPendingOutcome(learnerId: string): Promise<readonly LearningDecision[]> {
    return [...this.items.values()].filter(
      (decision) =>
        decision.learner_id === learnerId &&
        decision.outcome_ref === null &&
        (decision.status === 'accepted' || decision.status === 'proposed'),
    );
  }

  /** Adapter-internal erasure surface (phase 07 §17); not part of the contract. */
  public async remove(decisionId: string): Promise<boolean> {
    return this.items.delete(decisionId);
  }
}

class InMemoryPathRepository implements PathRepository {
  private readonly items = new Map<string, LearningPath>();

  public async save(path: LearningPath): Promise<LearningPath> {
    this.items.set(path.path_id, path);
    return path;
  }

  public async get(pathId: string): Promise<LearningPath | undefined> {
    return this.items.get(pathId);
  }

  public async getActive(learnerId: string): Promise<LearningPath | undefined> {
    return [...this.items.values()]
      .filter((path) => path.learner_id === learnerId && path.status === 'active')
      .sort((left, right) => right.version - left.version)[0];
  }

  public async listVersions(learnerId: string): Promise<readonly LearningPath[]> {
    return [...this.items.values()]
      .filter((path) => path.learner_id === learnerId)
      .sort((left, right) => left.version - right.version);
  }

  /** Adapter-internal erasure surface (phase 07 §17); not part of the contract. */
  public async remove(pathId: string): Promise<boolean> {
    return this.items.delete(pathId);
  }
}

class InMemoryPlanRepository implements PlanRepository {
  private readonly items = new Map<string, LearningPlan>();

  public async save(plan: LearningPlan): Promise<LearningPlan> {
    this.items.set(plan.plan_id, plan);
    return plan;
  }

  public async get(planId: string): Promise<LearningPlan | undefined> {
    return this.items.get(planId);
  }

  public async getActive(learnerId: string): Promise<LearningPlan | undefined> {
    return [...this.items.values()].find((plan) => plan.learner_id === learnerId && plan.status === 'active');
  }

  /** Adapter-internal: every plan version of a learner (used by erasure). */
  public async listByLearner(learnerId: string): Promise<readonly LearningPlan[]> {
    return [...this.items.values()].filter((plan) => plan.learner_id === learnerId);
  }

  /** Adapter-internal erasure surface (phase 07 §17); not part of the contract. */
  public async remove(planId: string): Promise<boolean> {
    return this.items.delete(planId);
  }
}

class InMemoryActivityRepository implements ActivityRepository {
  private readonly items = new Map<string, LearningActivity>();

  public async save(activity: LearningActivity): Promise<LearningActivity> {
    this.items.set(activity.activity_id, activity);
    return activity;
  }

  public async get(activityId: string): Promise<LearningActivity | undefined> {
    return this.items.get(activityId);
  }

  public async listOpenByLearner(learnerId: string): Promise<readonly LearningActivity[]> {
    return [...this.items.values()].filter(
      (activity) =>
        activity.learner_id === learnerId &&
        activity.status !== 'completed' &&
        activity.status !== 'abandoned',
    );
  }

  public async listByLearner(learnerId: string): Promise<readonly LearningActivity[]> {
    return [...this.items.values()]
      .filter((activity) => activity.learner_id === learnerId)
      .sort((left, right) => (left.started_at ?? '').localeCompare(right.started_at ?? ''));
  }

  /** Adapter-internal erasure surface (phase 07 §17); not part of the contract. */
  public async remove(activityId: string): Promise<boolean> {
    return this.items.delete(activityId);
  }
}

class InMemoryEventStore implements EventStore {
  private readonly items: DomainEvent[] = [];

  public async append(events: readonly DomainEvent[]): Promise<void> {
    for (const event of events) {
      if (this.items.some((existing) => existing.event_id === event.event_id)) {
        throw new Error(`event store is append-only: ${event.event_id} already exists`);
      }
      this.items.push(event);
    }
  }

  public async read(filter?: EventStoreFilter): Promise<readonly DomainEvent[]> {
    return this.items.filter((event) => {
      if (filter?.aggregate_id !== undefined && event.aggregate_id !== filter.aggregate_id) return false;
      if (filter?.learner_id !== undefined && event.learner_id !== filter.learner_id) return false;
      if (filter?.event_type !== undefined && event.event_type !== filter.event_type) return false;
      if (filter?.since !== undefined && event.occurred_at < filter.since) return false;
      return true;
    });
  }

  public async count(): Promise<number> {
    return this.items.length;
  }

  /** Adapter-internal erasure surface (phase 07 §17); not part of the contract. */
  public async remove(eventId: string): Promise<boolean> {
    const before = this.items.length;
    const index = this.items.findIndex((event) => event.event_id === eventId);
    if (index === -1) return false;
    this.items.splice(index, 1);
    return this.items.length === before - 1;
  }
}

class InMemoryAgentExecutionRepository implements AgentExecutionRepository {
  private readonly items = new Map<string, AgentExecution>();

  public async save(execution: AgentExecution): Promise<AgentExecution> {
    this.items.set(execution.execution_id, execution);
    return execution;
  }

  public async get(executionId: string): Promise<AgentExecution | undefined> {
    return this.items.get(executionId);
  }

  public async listByTrace(traceId: string): Promise<readonly AgentExecution[]> {
    return [...this.items.values()].filter((execution) => execution.trace_id === traceId);
  }

  /** Adapter-internal: executions of one learner (used by erasure). */
  public async listByLearner(learnerId: string): Promise<readonly AgentExecution[]> {
    return [...this.items.values()].filter((execution) => execution.learner_id === learnerId);
  }

  /** Adapter-internal erasure surface (phase 07 §17); not part of the contract. */
  public async remove(executionId: string): Promise<boolean> {
    return this.items.delete(executionId);
  }
}

class InMemoryWorkflowRepository implements WorkflowRepository {
  private readonly items = new Map<string, WorkflowInstance>();

  public async save(instance: WorkflowInstance): Promise<WorkflowInstance> {
    this.items.set(instance.workflow_id, instance);
    return instance;
  }

  public async get(workflowId: string): Promise<WorkflowInstance | undefined> {
    return this.items.get(workflowId);
  }

  public async listIncomplete(): Promise<readonly WorkflowInstance[]> {
    return [...this.items.values()].filter(
      (instance) => instance.completion_status === 'pending' || instance.completion_status === 'running',
    );
  }

  /** Adapter-internal: every workflow instance of a learner (used by erasure). */
  public async listByLearner(learnerId: string): Promise<readonly WorkflowInstance[]> {
    return [...this.items.values()].filter((instance) => instance.learner_id === learnerId);
  }

  /** Adapter-internal erasure surface (phase 07 §17); not part of the contract. */
  public async remove(workflowId: string): Promise<boolean> {
    return this.items.delete(workflowId);
  }
}

class InMemoryQuestionBankRepository implements QuestionBankRepository {
  private readonly questions = new Map<string, Question>();
  private readonly versions = new Map<string, QuestionVersion>();

  public async saveQuestion(question: Question): Promise<Question> {
    this.questions.set(question.question_id, question);
    return question;
  }

  public async saveVersion(version: QuestionVersion): Promise<QuestionVersion> {
    const key = `${version.question_id}@${version.version}`;
    if (this.versions.has(key)) throw new Error(`question version is immutable: ${key}`);
    this.versions.set(version.version_id, version);
    return version;
  }

  public async getQuestion(questionId: string): Promise<Question | undefined> {
    return this.questions.get(questionId);
  }

  public async getVersion(versionId: string): Promise<QuestionVersion | undefined> {
    return this.versions.get(versionId);
  }

  public async listByObjective(objectiveId: string): Promise<readonly Question[]> {
    return [...this.questions.values()].filter((question) => question.objective_id === objectiveId);
  }
}

class InMemorySourceRepository implements SourceRepository {
  private readonly items = new Map<string, EducationalSource>();

  public async saveSource(source: EducationalSource): Promise<EducationalSource> {
    this.items.set(source.source_id, source);
    return source;
  }

  public async getSource(sourceId: string): Promise<EducationalSource | undefined> {
    return this.items.get(sourceId);
  }

  public async listByDomain(domainSlug: string): Promise<readonly EducationalSource[]> {
    return [...this.items.values()].filter((source) => source.domain_slug === domainSlug);
  }
}

class InMemoryEvaluationRepository implements EvaluationRepository {
  private readonly items = new Map<string, EvaluationResult>();

  public async saveResult(result: EvaluationResult): Promise<EvaluationResult> {
    this.items.set(result.result_id, result);
    return result;
  }

  public async getResult(resultId: string): Promise<EvaluationResult | undefined> {
    return this.items.get(resultId);
  }

  public async listByDataset(datasetId: string): Promise<readonly EvaluationResult[]> {
    return [...this.items.values()].filter((result) => result.dataset_id === datasetId);
  }
}

class InMemoryCostStore implements CostStore {
  private readonly items: CostRecord[] = [];

  public async append(record: CostRecord): Promise<CostRecord> {
    this.items.push(record);
    return record;
  }

  public async listByDimension(dimension: CostRecord['dimension']): Promise<readonly CostRecord[]> {
    return this.items.filter((record) => record.dimension === dimension);
  }
}

class InMemoryLifecycleRepository implements LifecycleRepository {
  private readonly items: LifecycleActionRecord[] = [];

  public async append(record: LifecycleActionRecord): Promise<LifecycleActionRecord> {
    if (this.items.some((existing) => existing.action_id === record.action_id)) {
      throw new Error(`lifecycle log is append-only: ${record.action_id} already exists`);
    }
    this.items.push(record);
    return record;
  }

  public async listByLearner(learnerId: string): Promise<readonly LifecycleActionRecord[]> {
    return this.items.filter((record) => record.learner_id === learnerId);
  }

  public async count(): Promise<number> {
    return this.items.length;
  }
}

export class InMemoryDataStore implements DataStore {
  public readonly learnerStates = new InMemoryLearnerStateRepository();
  public readonly evidence = new InMemoryEvidenceRepository();
  public readonly decisions = new InMemoryDecisionRepository();
  public readonly paths = new InMemoryPathRepository();
  public readonly plans = new InMemoryPlanRepository();
  public readonly activities = new InMemoryActivityRepository();
  public readonly events = new InMemoryEventStore();
  public readonly agentExecutions = new InMemoryAgentExecutionRepository();
  public readonly workflows = new InMemoryWorkflowRepository();
  public readonly questions = new InMemoryQuestionBankRepository();
  public readonly sources = new InMemorySourceRepository();
  public readonly evaluations = new InMemoryEvaluationRepository();
  public readonly costs = new InMemoryCostStore();
  public readonly lifecycle = new InMemoryLifecycleRepository();

  /**
   * Physical erasure of every learner-scoped record (phase 07 §17).
   *
   * Append-only stores (evidence, events) are the exception to their own rule:
   * an approved erasure removes them, and the count of what was removed is
   * returned so the caller can record it on the lifecycle log.
   */
  public async purgeLearner(learnerId: string): Promise<ErasureCounts> {
    const learnerScopedEvents = (await this.events.read({ learner_id: learnerId })).map(
      (event) => event.event_id,
    );
    const decisions = (await this.decisions.listByLearner(learnerId)).map((decision) => decision.decision_id);
    const activities = (await this.activities.listByLearner(learnerId)).map((activity) => activity.activity_id);
    const paths = (await this.paths.listVersions(learnerId)).map((path) => path.path_id);
    const plans = (await this.plans.listByLearner(learnerId)).map((plan) => plan.plan_id);
    const executions = (await this.agentExecutions.listByLearner(learnerId)).map(
      (execution) => execution.execution_id,
    );
    const workflows = (await this.workflows.listByLearner(learnerId)).map((instance) => instance.workflow_id);
    const evidence = (await this.evidence.listByLearner(learnerId, { limit: Number.MAX_SAFE_INTEGER })).map(
      (record) => record.evidence_id,
    );
    const snapshots = (await this.learnerStates.listVersions(learnerId)).map(
      (state) => `${state.learner_id}@${state.snapshot_version}`,
    );

    for (const id of evidence) await this.evidence.remove(id);
    for (const id of decisions) await this.decisions.remove(id);
    for (const id of activities) await this.activities.remove(id);
    for (const id of paths) await this.paths.remove(id);
    for (const id of plans) await this.plans.remove(id);
    for (const id of executions) await this.agentExecutions.remove(id);
    for (const id of workflows) await this.workflows.remove(id);
    for (const id of learnerScopedEvents) await this.events.remove(id);
    for (const key of snapshots) await this.learnerStates.removeSnapshot(key);

    return {
      evidence: evidence.length,
      events: learnerScopedEvents.length,
      decisions: decisions.length,
      activities: activities.length,
      paths: paths.length,
      plans: plans.length,
      agent_executions: executions.length,
      workflows: workflows.length,
      state_snapshots: snapshots.length,
    };
  }
}

export function inMemoryDataStoreFactory(): DataStoreFactory {
  return {
    adapter: 'memory',
    connect: async () => new InMemoryDataStore(),
    close: async () => undefined,
  };
}
