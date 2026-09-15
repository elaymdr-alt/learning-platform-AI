import { z } from 'zod';

import { RecordMetaSchema, TimestampSchema } from './common.js';
import { DomainSlugSchema } from './domains.js';
import { LearningDecisionIdSchema } from './ids.js';
import { LearnerStateRefSchema } from './learner-state.js';

/**
 * LearningDecision — phase 01 §16 and §19.
 *
 * The output of the decision engine is a structured decision object, never
 * free-form prose. `rationale[]` explains the decision for humans; it does not
 * replace the machine-readable `evidence_refs[]` and `learner_state_ref`.
 */

/** Activity taxonomy from phase 03 §16 plus non-teaching decision actions. */
export const DecisionActionTypeSchema = z.enum([
  'explain',
  'worked_example',
  'guided_practice',
  'independent_practice',
  'problem_solving',
  'debugging',
  'retrieval_practice',
  'review',
  'assessment',
  'diagnose',
  'request_evidence',
  'hold',
]);

/**
 * Machine-readable reason codes. Phase 05 §16 keeps feature extraction,
 * scoring and explanation separate so the reason stays inspectable.
 */
export const DecisionReasonCodeSchema = z.enum([
  'knowledge_gap',
  'skill_gap',
  'prerequisite_blocking',
  'goal_relevance',
  'mastery_target_unmet',
  'retention_decay',
  'regression_detected',
  'repeated_failure',
  'high_uncertainty',
  'recent_evidence',
  'estimated_learning_impact',
  'policy_constraint',
  'learner_preference',
  'spaced_review_due',
]);

export const DecisionReasonSchema = z.object({
  code: DecisionReasonCodeSchema,
  /** Normalised contribution of this reason to the priority score. */
  contribution: z.number().min(0).max(1),
  weight: z.number().min(0),
  detail: z.string().min(1),
  evidence_refs: z.array(z.string().regex(/^evd_/)).default([]),
});

export const DecisionConstraintSchema = z.object({
  code: z.enum([
    'prerequisite_unmet',
    'mastery_gate_pending',
    'session_time_budget',
    'goal_mismatch',
    'policy_block',
    'budget_block',
    'capacity_block',
  ]),
  message: z.string().min(1),
  blocking: z.boolean(),
  policy_ref: z.string().optional(),
});

export const ExpectedOutcomeSchema = z.object({
  statement: z.string().min(1),
  target_skill_id: z.string().regex(/^skl_/).nullable().default(null),
  expected_mastery_delta: z.number().min(-1).max(1),
  expected_evidence_types: z.array(z.string().min(1)).default([]),
  horizon_days: z.number().positive().max(365).default(7),
});

/** Set when the recommendation is later evaluated (phase 01 §19). */
export const DecisionOutcomeRefSchema = z.object({
  outcome_id: z.string().min(1),
  evaluated_at: TimestampSchema,
  accepted: z.boolean(),
  observed_mastery_delta: z.number().min(-1).max(1),
  evidence_refs: z.array(z.string().regex(/^evd_/)).default([]),
});

export const LearningDecisionSchema = z
  .object({
    decision_id: LearningDecisionIdSchema,
    learner_id: z.string().regex(/^lrn_/),
    target_domain: DomainSlugSchema,
    target_skill_id: z.string().regex(/^skl_/).nullable().default(null),
    action_type: DecisionActionTypeSchema,
    priority: z.number().min(0).max(1),
    rationale: z.array(DecisionReasonSchema).min(1),
    evidence_refs: z.array(z.string().regex(/^evd_/)),
    confidence: z.number().min(0).max(1),
    constraints: z.array(DecisionConstraintSchema).default([]),
    expected_outcome: ExpectedOutcomeSchema,
    learner_state_ref: LearnerStateRefSchema,
    policy_version: z.string().min(1),
    engine_version: z.string().min(1),
    trace_id: z.string().regex(/^trc_/).optional(),
    workflow_ref: z.string().regex(/^wfl_/).optional(),
    outcome_ref: DecisionOutcomeRefSchema.nullable().default(null),
    status: z.enum(['proposed', 'accepted', 'rejected', 'superseded', 'expired']),
  })
  .extend(RecordMetaSchema.shape);

export type DecisionActionType = z.infer<typeof DecisionActionTypeSchema>;
export type DecisionReasonCode = z.infer<typeof DecisionReasonCodeSchema>;
export type DecisionReason = z.infer<typeof DecisionReasonSchema>;
export type DecisionConstraint = z.infer<typeof DecisionConstraintSchema>;
export type ExpectedOutcome = z.infer<typeof ExpectedOutcomeSchema>;
export type DecisionOutcomeRef = z.infer<typeof DecisionOutcomeRefSchema>;
export type LearningDecision = z.infer<typeof LearningDecisionSchema>;
