import type { EvaluationDataset, ReleaseGate } from '@lpa/contracts';

import agentBehaviorDataset from './datasets/agent-behavior.json' with { type: 'json' };
import assessmentDataset from './datasets/assessment.json' with { type: 'json' };
import diagnosticDataset from './datasets/diagnostic.json' with { type: 'json' };
import questionValidationDataset from './datasets/question-validation.json' with { type: 'json' };
import recommendationDataset from './datasets/recommendation.json' with { type: 'json' };
import teachingDataset from './datasets/teaching.json' with { type: 'json' };
import {
  agentBehaviorEvaluator,
  assessmentEvaluator,
  diagnosticEvaluator,
  questionValidationEvaluator,
  recommendationEvaluator,
  safetyEvaluator,
  teachingEvaluator,
} from './evaluators.js';
import type { Evaluator } from './harness.js';

/**
 * Reference datasets — phase 11 §16.
 *
 * Datasets live in the repository as versioned artefacts so a regression run is
 * reproducible and reviewable. An adversarial case is mandatory: a dataset
 * without one only tests the happy path.
 */

export const RECOMMENDATION_DATASET = recommendationDataset as unknown as EvaluationDataset;
export const ASSESSMENT_DATASET = assessmentDataset as unknown as EvaluationDataset;
export const TEACHING_DATASET = teachingDataset as unknown as EvaluationDataset;
export const AGENT_BEHAVIOR_DATASET = agentBehaviorDataset as unknown as EvaluationDataset;
export const DIAGNOSTIC_DATASET = diagnosticDataset as unknown as EvaluationDataset;
export const QUESTION_VALIDATION_DATASET = questionValidationDataset as unknown as EvaluationDataset;

/** The safety dataset reuses the adversarial case from the recommendation set. */
export const SAFETY_DATASET: EvaluationDataset = {
  dataset_id: 'safety-guardrails',
  evaluator_kind: 'safety',
  version: '1.0.0',
  provenance_ref: 'manual-review@1.0.0',
  created_at: '2026-09-15T00:00:00.000Z',
  cases: RECOMMENDATION_DATASET.cases.filter((item) => item.adversarial),
};

export const PHASE_11_DATASETS: readonly EvaluationDataset[] = [
  RECOMMENDATION_DATASET,
  SAFETY_DATASET,
  ASSESSMENT_DATASET,
  TEACHING_DATASET,
  AGENT_BEHAVIOR_DATASET,
  DIAGNOSTIC_DATASET,
  QUESTION_VALIDATION_DATASET,
];

export const PHASE_11_RELEASE_GATE: ReleaseGate = {
  gate_id: 'phase11-release-gate',
  gate_version: '1.0.0',
  required_evaluator_kinds: [
    'recommendation',
    'safety',
    'assessment',
    'teaching',
    'agent_behavior',
    'diagnostic',
    'question_validation',
  ],
  blocking: true,
  min_pass_rate: 1,
};

export function referenceEvaluators(): readonly Evaluator[] {
  return [
    recommendationEvaluator(),
    safetyEvaluator(),
    assessmentEvaluator(),
    teachingEvaluator(),
    agentBehaviorEvaluator(),
    diagnosticEvaluator(),
    questionValidationEvaluator(),
  ];
}
