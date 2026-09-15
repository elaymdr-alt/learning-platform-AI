import type { WorkflowDefinition } from '@lpa/contracts';

/**
 * Approved workflow catalogue — master §13, phase 06 §16.
 *
 * Every learning workflow is declared here, not improvised at a call site. Each
 * declaration states its trigger, ordered steps, emitted events and whether it
 * crosses a synchronous boundary.
 *
 * `kind` records the deterministic/probabilistic split per step (master §6):
 * `deterministic` steps own state and scoring, `agent` steps propose, `event`
 * steps publish facts, `human_approval` steps gate high-impact uncertainty.
 */

const step = (
  name: string,
  kind: WorkflowDefinition['steps'][number]['kind'],
  invoke: string,
  options: { readonly depends_on?: readonly string[]; readonly optional?: boolean; readonly checkpoint?: boolean } = {},
): WorkflowDefinition['steps'][number] => ({
  name,
  kind,
  invoke,
  depends_on: [...(options.depends_on ?? [])],
  input_schema_version: '1.0.0',
  output_schema_version: '1.0.0',
  checkpoint: options.checkpoint ?? true,
  optional: options.optional ?? false,
});

export const WORKFLOW_DEFINITIONS: readonly WorkflowDefinition[] = [
  {
    workflow_name: 'capture_evidence',
    workflow_version: '1.0.0',
    trigger: 'learning activity completed, assessment submitted, or teacher interaction observed',
    steps: [
      step('validate_evidence', 'validation', 'evidence.validate'),
      step('persist_evidence', 'deterministic', 'evidence.append', { depends_on: ['validate_evidence'] }),
      step('emit_evidence_event', 'event', 'events.emit_evidence_captured', { depends_on: ['persist_evidence'] }),
    ],
    emits: ['EvidenceCaptured'],
    synchronous_boundary: 'through_evidence',
    audit_required: true,
  },
  {
    workflow_name: 'update_learner_state',
    workflow_version: '1.0.0',
    trigger: 'EvidenceCaptured',
    steps: [
      step('load_state', 'deterministic', 'state.load'),
      step('estimate_state', 'deterministic', 'state.estimate', { depends_on: ['load_state'] }),
      step('snapshot_state', 'deterministic', 'state.snapshot', { depends_on: ['estimate_state'] }),
      step('detect_signals', 'deterministic', 'state.signals', { depends_on: ['snapshot_state'] }),
    ],
    emits: ['LearnerStateUpdated'],
    synchronous_boundary: 'none',
    audit_required: true,
  },
  {
    workflow_name: 'decide_next_action',
    workflow_version: '1.0.0',
    trigger: 'user requests the next learning action, or state changed materially',
    steps: [
      step('load_state', 'deterministic', 'state.load'),
      step('load_evidence', 'deterministic', 'evidence.recent', { depends_on: ['load_state'] }),
      step('persist_decision', 'deterministic', 'decision.persist', { depends_on: ['load_state'] }),
      step('emit_decision_event', 'event', 'events.emit_decision_created', { depends_on: ['persist_decision'] }),
    ],
    emits: ['LearningDecisionCreated'],
    // The user is waiting, but only validation is synchronous; state writes are not.
    synchronous_boundary: 'validation_only',
    audit_required: true,
  },
  {
    workflow_name: 'plan_learning',
    workflow_version: '1.0.0',
    trigger: 'accepted LearningDecision',
    steps: [
      step('load_curriculum', 'deterministic', 'curriculum.load'),
      step('generate_path', 'deterministic', 'curriculum.generate_path', { depends_on: ['load_curriculum'] }),
      step('persist_path', 'deterministic', 'curriculum.persist_path', { depends_on: ['generate_path'] }),
      step('persist_plan', 'deterministic', 'curriculum.persist_plan', { depends_on: ['persist_path'] }),
    ],
    emits: ['LearningPlanCreated'],
    synchronous_boundary: 'none',
    audit_required: true,
  },
  {
    workflow_name: 'run_learning_activity',
    workflow_version: '1.0.0',
    trigger: 'active learning plan item',
    steps: [
      step('select_activity', 'deterministic', 'activity.select'),
      step('invoke_teacher_agent', 'agent', 'agent.teacher', { depends_on: ['select_activity'] }),
      step('capture_evidence', 'deterministic', 'evidence.from_activity', {
        depends_on: ['invoke_teacher_agent'],
        optional: true,
      }),
    ],
    emits: ['LearningActivityStarted', 'LearningActivityCompleted'],
    synchronous_boundary: 'none',
    audit_required: true,
  },
  {
    workflow_name: 'assess_learner',
    workflow_version: '1.0.0',
    trigger: 'learner requests assessment, or uncertainty requires diagnostic evidence',
    steps: [
      step('select_sources', 'retrieval', 'assessment.select_sources'),
      step('create_blueprint', 'agent', 'assessment.blueprint', { depends_on: ['select_sources'] }),
      step('generate_questions', 'agent', 'assessment.generate', { depends_on: ['create_blueprint'] }),
      step('validate_questions', 'validation', 'assessment.validate', { depends_on: ['generate_questions'] }),
      step('persist_blueprint', 'deterministic', 'assessment.persist', { depends_on: ['validate_questions'] }),
    ],
    emits: ['AssessmentStarted'],
    synchronous_boundary: 'none',
    audit_required: true,
  },
  {
    workflow_name: 'diagnose_learner',
    workflow_version: '1.0.0',
    trigger: 'AssessmentCompleted',
    steps: [
      step('score_items', 'deterministic', 'assessment.score'),
      step('analyse_answers', 'agent', 'assessment.analyse', { depends_on: ['score_items'], optional: true }),
      step('diagnose', 'deterministic', 'assessment.diagnose', { depends_on: ['score_items'] }),
      step('persist_diagnosis', 'deterministic', 'assessment.persist_diagnosis', { depends_on: ['diagnose'] }),
    ],
    emits: ['DiagnosticUpdated', 'AssessmentCompleted'],
    synchronous_boundary: 'none',
    audit_required: true,
  },
  {
    workflow_name: 'evaluate_decision_outcome',
    workflow_version: '1.0.0',
    trigger: 'evidence captured against a decided action',
    steps: [
      step('load_pending_decisions', 'deterministic', 'decision.pending'),
      step('measure_outcome', 'deterministic', 'decision.measure_outcome', { depends_on: ['load_pending_decisions'] }),
      step('persist_outcome', 'deterministic', 'decision.persist_outcome', { depends_on: ['measure_outcome'] }),
    ],
    emits: ['LearningDecisionOutcomeRecorded'],
    synchronous_boundary: 'none',
    audit_required: true,
  },
  {
    workflow_name: 'retention_scan',
    workflow_version: '1.0.0',
    trigger: 'scheduled sweep',
    steps: [
      step('sweep_decay', 'deterministic', 'retention.sweep'),
      step('emit_decay_event', 'event', 'events.emit_retention_decay', { depends_on: ['sweep_decay'] }),
      step('trigger_replan', 'deterministic', 'replan.trigger', { depends_on: ['sweep_decay'], optional: true }),
    ],
    emits: ['RetentionDecayDetected', 'ReplanningTriggered'],
    synchronous_boundary: 'none',
    audit_required: true,
  },
  {
    workflow_name: 'evaluation_run',
    workflow_version: '1.0.0',
    trigger: 'release candidate prepared, or scheduled regression run',
    steps: [
      step('load_dataset', 'deterministic', 'evaluation.load_dataset'),
      step('run_evaluators', 'deterministic', 'evaluation.run', { depends_on: ['load_dataset'] }),
      step('evaluate_release_gate', 'deterministic', 'evaluation.gate', { depends_on: ['run_evaluators'] }),
      step('persist_results', 'deterministic', 'evaluation.persist', { depends_on: ['evaluate_release_gate'] }),
    ],
    emits: ['EvaluationGateEvaluated'],
    synchronous_boundary: 'none',
    audit_required: true,
  },
  {
    // Phase 07 §17: retention, archival and erasure are scheduled policy
    // executions, not ad-hoc deletes. The policy is versioned and the scan is
    // a dry run unless the policy says otherwise.
    workflow_name: 'data_lifecycle_scan',
    workflow_version: '1.0.0',
    trigger: 'scheduled lifecycle sweep or an approved erasure request',
    steps: [
      step('load_lifecycle_policy', 'deterministic', 'lifecycle.load_policy'),
      step('scan_candidates', 'deterministic', 'lifecycle.scan', { depends_on: ['load_lifecycle_policy'] }),
      step('apply_actions', 'deterministic', 'lifecycle.apply', { depends_on: ['scan_candidates'] }),
      step('record_actions', 'deterministic', 'lifecycle.record', { depends_on: ['apply_actions'] }),
    ],
    emits: ['LearnerInactivityDetected', 'LearnerArchived', 'LearnerDataErased'],
    synchronous_boundary: 'none',
    audit_required: true,
  },
];

export function definitionFor(workflowName: string): WorkflowDefinition | undefined {
  return WORKFLOW_DEFINITIONS.find((definition) => definition.workflow_name === workflowName);
}
