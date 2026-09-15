import type {
  AgentDefinition,
  AgentExecution,
  AssessmentBlueprint,
  CostRecord,
  DomainEvent,
  EvaluationDataset,
  ExperimentDefinition,
  LearningActivity,
  LearningDecision,
  LearningEvidence,
  LearningUnit,
  LearnerState,
  LearningPlan,
  LearningPath,
  Question,
  QuestionVersion,
  RetrievalResult,
  SkillState,
  WorkflowInstance,
} from '@lpa/contracts';

import { FIXTURE_IDS, FIXTURE_INSTANT } from './deps.js';

/**
 * Fixture builders.
 *
 * Every fixture is schema-valid by construction so tests fail on behaviour, not
 * on contract plumbing.
 */

const deterministicMeta = (producedBy: string) => ({
  schema_version: '1.0.0',
  created_at: FIXTURE_INSTANT,
  provenance: { produced_by: producedBy, producer_version: '0.1.0', method: 'deterministic' as const },
});

export function makeSkillState(overrides: Partial<SkillState> = {}): SkillState {
  return {
    skill_id: FIXTURE_IDS.skill,
    domain_slug: 'python',
    label: 'Debugging',
    mastery: 0.35,
    confidence: 0.2,
    evidence_count: 0,
    retention_signal: 1,
    trend: 'unknown',
    prerequisite_status: 'unknown',
    evidence_refs: [],
    previous_mastery: null,
    change_reason: 'new_evidence',
    version: 1,
    state_updated_at: FIXTURE_INSTANT,
    ...overrides,
  };
}

export function makeLearnerState(overrides: Partial<LearnerState> = {}): LearnerState {
  return {
    learner_id: FIXTURE_IDS.learner,
    snapshot_version: 1,
    domains: {
      python: {
        domain_slug: 'python',
        skills: { [FIXTURE_IDS.skill]: makeSkillState() },
        mastery_projection: 0.35,
        confidence_projection: 0.2,
        active_plan_ref: null,
      },
    },
    goals: [
      {
        goal_id: 'goal_1',
        statement: 'become productive in Python backend work',
        target_domains: ['python'],
        target_capability: 0.8,
        goal_relevance_weights: { [FIXTURE_IDS.skill]: 1 },
        status: 'active',
      },
    ],
    state_updated_at: FIXTURE_INSTANT,
    status: 'active',
    ...deterministicMeta('learner-state'),
    ...overrides,
  };
}

export function makeEvidence(overrides: Partial<LearningEvidence> = {}): LearningEvidence {
  return {
    evidence_id: FIXTURE_IDS.evidence,
    learner_id: FIXTURE_IDS.learner,
    evidence_type: 'practical_task',
    target: { domain_slug: 'python', skill_id: FIXTURE_IDS.skill },
    observations: [
      { outcome: 'partially_correct', score: 0.5, weight: 1, aspect: 'practical_skill', target_skill_id: FIXTURE_IDS.skill },
    ],
    observed_at: FIXTURE_INSTANT,
    source_ref: FIXTURE_IDS.activity,
    status: 'recorded',
    ...deterministicMeta('evidence-service'),
    ...overrides,
  };
}

export function makeDecision(overrides: Partial<LearningDecision> = {}): LearningDecision {
  return {
    decision_id: FIXTURE_IDS.decision,
    learner_id: FIXTURE_IDS.learner,
    target_domain: 'python',
    target_skill_id: FIXTURE_IDS.skill,
    action_type: 'guided_practice',
    priority: 0.8,
    rationale: [
      { code: 'skill_gap', contribution: 0.5, weight: 1, detail: 'practical skill below target', evidence_refs: [FIXTURE_IDS.evidence] },
    ],
    evidence_refs: [FIXTURE_IDS.evidence],
    confidence: 0.8,
    constraints: [],
    expected_outcome: {
      statement: 'improve Python debugging under guided practice',
      target_skill_id: FIXTURE_IDS.skill,
      expected_mastery_delta: 0.15,
      expected_evidence_types: ['practical_task'],
      horizon_days: 7,
    },
    learner_state_ref: { learner_id: FIXTURE_IDS.learner, snapshot_version: 1, fingerprint: 'fp' },
    policy_version: 'policy@1.0.0',
    engine_version: 'decision-engine@0.1.0',
    outcome_ref: null,
    status: 'proposed',
    ...deterministicMeta('decision-engine'),
    ...overrides,
  };
}

export function makeLearningUnit(overrides: Partial<LearningUnit> = {}): LearningUnit {
  return {
    unit_id: FIXTURE_IDS.unit,
    domain_slug: 'python',
    title: 'Debugging with breakpoints',
    objective: 'locate and fix defects using a debugger',
    skill_ids: [FIXTURE_IDS.skill],
    concept_ids: [],
    prerequisite_unit_ids: [],
    target_capability: 0.7,
    difficulty: 'intermediate',
    expected_evidence: ['practical_task'],
    suggested_activity_types: ['guided_practice', 'debugging'],
    mastery_criteria: {
      required_aspects: ['practical_skill'],
      mastery_threshold: 0.7,
      min_evidence_count: 3,
      min_confidence: 0.5,
      allow_assessment_gate: true,
    },
    review_policy: {
      spaced_review: true,
      initial_interval_days: 3,
      interval_multiplier: 2,
      max_interval_days: 90,
      retention_floor: 0.6,
    },
    exit_criteria: 'three guided practical tasks at or above threshold',
    estimated_minutes: 30,
    status: 'published',
    ...deterministicMeta('curriculum'),
    ...overrides,
  };
}

export function makeActivity(overrides: Partial<LearningActivity> = {}): LearningActivity {
  return {
    activity_id: FIXTURE_IDS.activity,
    learner_id: FIXTURE_IDS.learner,
    domain_slug: 'python',
    unit_id: null,
    plan_id: null,
    decision_ref: null,
    activity_type: 'guided_practice',
    teacher_agent_id: 'agn_teacher-python',
    objective: 'practice debugging with a debugger',
    stage: 'objective',
    difficulty: 0.5,
    content_ref: null,
    duration_seconds: null,
    evidence_refs: [],
    status: 'planned',
    ...deterministicMeta('activity-service'),
    ...overrides,
  };
}

export function makePath(overrides: Partial<LearningPath> = {}): LearningPath {
  return {
    path_id: FIXTURE_IDS.path,
    learner_id: FIXTURE_IDS.learner,
    items: [
      {
        unit_id: FIXTURE_IDS.unit,
        domain_slug: 'python',
        sequence: 0,
        state: 'pending',
        mastery_achieved: null,
        evidence_refs: [],
        decision_ref: null,
      },
    ],
    version: 1,
    supersedes_path_id: null,
    status: 'active',
    ...deterministicMeta('curriculum'),
    ...overrides,
  };
}

export function makePlan(overrides: Partial<LearningPlan> = {}): LearningPlan {
  return {
    plan_id: FIXTURE_IDS.plan,
    learner_id: FIXTURE_IDS.learner,
    path_id: FIXTURE_IDS.path,
    decision_ref: FIXTURE_IDS.decision,
    pacing: { sessions_per_week: 3, minutes_per_session: 30 },
    focus_skill_ids: [FIXTURE_IDS.skill],
    preserved_evidence_refs: [],
    replan_trigger: null,
    status: 'active',
    ...deterministicMeta('control-plane'),
    ...overrides,
  };
}

export function makeAgentDefinition(overrides: Partial<AgentDefinition> = {}): AgentDefinition {
  return {
    agent_id: 'agn_teacher-python',
    agent_version: '0.1.0',
    mission: 'teach Python within the approved domain',
    domain_scope: ['python'],
    input_schema_version: '1.0.0',
    output_schema_version: '1.0.0',
    tools: ['retrieve_content'],
    permissions: ['read:learner_state', 'read:knowledge', 'invoke:model'],
    model_policy: { capability_class: 'balanced', fallback: 'deterministic_stub', requires_human_approval: false },
    guardrails: [],
    memory_policy: { scope: 'learner_domain', max_turns: 20 },
    failure_behavior: { on_invalid_output: 'retry', max_retries: 1, fallback_agent_id: null },
    status: 'active',
    ...deterministicMeta('agent-runtime'),
    ...overrides,
  };
}

export function makeAgentExecution(overrides: Partial<AgentExecution> = {}): AgentExecution {
  return {
    execution_id: FIXTURE_IDS.execution,
    agent_id: 'agn_teacher-python',
    agent_version: '0.1.0',
    trace_id: FIXTURE_IDS.trace,
    workflow_id: null,
    handoff_ref: null,
    learner_id: FIXTURE_IDS.learner,
    input_fingerprint: 'fp-input',
    output_fingerprint: null,
    tool_invocations: [],
    model_invocations: [],
    retries: 0,
    latency_ms: 5,
    outcome: 'success',
    status: 'completed',
    ...deterministicMeta('agent-runtime'),
    ...overrides,
  };
}

export function makeWorkflowInstance(overrides: Partial<WorkflowInstance> = {}): WorkflowInstance {
  return {
    workflow_id: FIXTURE_IDS.workflow,
    workflow_name: 'decide_next_action',
    workflow_version: '1.0.0',
    learner_id: FIXTURE_IDS.learner,
    trace_id: FIXTURE_IDS.trace,
    current_step: 'start',
    steps: [],
    checkpoints: [],
    state: {},
    evidence_refs: [],
    decision_refs: [],
    retry_policy: {
      max_attempts: 3,
      initial_backoff_ms: 250,
      backoff_multiplier: 2,
      max_backoff_ms: 15_000,
      jitter: false,
      timeout_ms: 30_000,
    },
    circuit_breaker: { failure_threshold: 5, reset_timeout_ms: 60_000, half_open_max_calls: 1 },
    retries_total: 0,
    completion_status: 'pending',
    dead_letter_reason: null,
    ...deterministicMeta('control-plane'),
    ...overrides,
  };
}

export function makeQuestion(overrides: Partial<Question> = {}): Question {
  return {
    question_id: FIXTURE_IDS.question,
    domain_slug: 'python',
    objective_id: 'obj_1',
    capability_level: 'application',
    format: 'code',
    current_version_id: FIXTURE_IDS.questionVersion,
    source_refs: [],
    status: 'validated',
    ...deterministicMeta('question-generation'),
    ...overrides,
  };
}

export function makeQuestionVersion(overrides: Partial<QuestionVersion> = {}): QuestionVersion {
  return {
    version_id: FIXTURE_IDS.questionVersion,
    question_id: FIXTURE_IDS.question,
    version: 1,
    prompt: 'Fix the off-by-one error in this loop.',
    expected_answer: 'change < to <=',
    rubric: ['identifies boundary condition', 'explains the fix'],
    difficulty: 0.5,
    discrimination: null,
    generated_by: 'model',
    validation_status: 'accepted',
    validation_notes: [],
    ...deterministicMeta('question-generation'),
    ...overrides,
  };
}

export function makeBlueprint(overrides: Partial<AssessmentBlueprint> = {}): AssessmentBlueprint {
  return {
    blueprint_id: 'blp_1',
    domain_slug: 'python',
    objectives: [
      {
        objective_id: 'obj_1',
        statement: 'apply boundary reasoning',
        domain_slug: 'python',
        skill_id: FIXTURE_IDS.skill,
        capability_level: 'application',
        weight: 1,
      },
    ],
    target_capability_levels: ['application', 'problem_solving'],
    item_count: 10,
    difficulty_distribution: { easy: 0.3, medium: 0.5, hard: 0.2 },
    time_limit_minutes: 30,
    source_refs: [],
    status: 'validated',
    ...deterministicMeta('blueprint-engine'),
    ...overrides,
  };
}

export function makeRetrievalResult(overrides: Partial<RetrievalResult> = {}): RetrievalResult {
  return {
    query: { query_text: 'python debugging breakpoints', metadata_filters: {}, keyword_weight: 0.3, semantic_weight: 0.7, top_k: 8, skill_ids: [] },
    chunks: [],
    strategy_version: 'hybrid@1.0.0',
    latency_ms: 12,
    advisory_only: true,
    ...overrides,
  };
}

export function makeEvaluationDataset(overrides: Partial<EvaluationDataset> = {}): EvaluationDataset {
  return {
    dataset_id: 'decision-quality',
    evaluator_kind: 'recommendation',
    version: '1.0.0',
    cases: [
      {
        case_id: 'prereq-blocked',
        evaluator_kind: 'recommendation',
        input: { skill: 'python.debugging' },
        expected: { action_type: 'guided_practice' },
        tags: ['regression'],
        adversarial: false,
        notes: '',
      },
    ],
    provenance_ref: 'manual@1.0.0',
    created_at: FIXTURE_INSTANT,
    ...overrides,
  };
}

export function makeCostRecord(overrides: Partial<CostRecord> = {}): CostRecord {
  return {
    record_id: 'cst_1',
    dimension: 'learner',
    dimension_value: FIXTURE_IDS.learner,
    provider: 'stub',
    service: 'model',
    units: 100,
    unit_name: 'output_tokens',
    cost_usd: 0,
    cost_known: true,
    occurred_at: FIXTURE_INSTANT,
    trace_id: null,
    workflow_id: null,
    agent_id: null,
    ...overrides,
  };
}

export function makeExperiment(overrides: Partial<ExperimentDefinition> = {}): ExperimentDefinition {
  return {
    experiment_id: FIXTURE_IDS.experiment,
    name: 'retention-first priority weighting',
    hypothesis: 'weighting retention risk higher schedules review before decay costs mastery',
    status: 'running',
    primary_metric: 'review_completion_rate',
    baseline_variant_id: FIXTURE_IDS.experimentVariant,
    variants: [
      {
        variant_id: FIXTURE_IDS.experimentVariant,
        name: 'baseline',
        description: 'the live priority weights, unchanged',
        policy_version: 'decision-policy@1.0.0',
        weight: 1,
        priority_weight_overrides: [],
      },
      {
        variant_id: FIXTURE_IDS.experimentVariantB,
        name: 'retention_first',
        description: 'retention risk weighted higher than staleness',
        policy_version: 'decision-policy@1.1.0',
        weight: 1,
        priority_weight_overrides: [{ signal: 'retention_risk', weight: 2 }],
      },
    ],
    shadow_policy_version: 'decision-policy@1.1.0',
    min_sample_per_variant: 2,
    ...deterministicMeta('experimentation'),
    ...overrides,
  };
}

export function makeDomainEvent(overrides: Partial<DomainEvent> = {}): DomainEvent {
  return {
    event_id: 'evt_0123456789abcdef',
    event_type: 'EvidenceCaptured',
    event_version: 1,
    occurred_at: FIXTURE_INSTANT,
    recorded_at: FIXTURE_INSTANT,
    aggregate_type: 'LearningEvidence',
    aggregate_id: FIXTURE_IDS.evidence,
    learner_id: FIXTURE_IDS.learner,
    workflow_id: null,
    trace_id: null,
    correlation_id: null,
    payload: {},
    producer: 'learner-state',
    schema_version: '1.0.0',
    ...overrides,
  };
}
