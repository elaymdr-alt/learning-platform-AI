import { z } from 'zod';

import { RecordMetaSchema, TimestampSchema } from './common.js';
import { DecisionActionTypeSchema } from './decision.js';
import {
  ExperimentAssignmentIdSchema,
  ExperimentIdSchema,
  ExperimentVariantIdSchema,
  LearnerIdSchema,
  ShadowComparisonIdSchema,
} from './ids.js';

/**
 * Experimentation — phase 13 §16/§17 (`Experiment → Validate → Release`).
 *
 * Two mechanisms, with very different risk profiles, deliberately kept apart:
 *
 *  - **Shadow evaluation**: a candidate policy version is evaluated on the same
 *    state as the live decision, and compared afterwards. It is observational
 *    only — the shadow decision is never returned to a learner (phase 05 §18).
 *  - **A/B assignment**: learners are split deterministically between policy
 *    versions so outcomes can be attributed. Assignment is a pure function of
 *    (experiment, learner), so it is reproducible and does not depend on request
 *    order, process restarts or deployment topology.
 *
 * Neither mechanism may touch canonical learner state, evidence or the decision
 * that was actually served.
 */

export const ExperimentStatusSchema = z.enum(['draft', 'running', 'paused', 'stopped']);
export type ExperimentStatus = z.infer<typeof ExperimentStatusSchema>;

/** Priority signal names, mirrored from the scoring layer as data (phase 05 §16). */
export const PrioritySignalSchema = z.enum([
  'gap_magnitude',
  'importance',
  'prerequisite_blocking',
  'goal_relevance',
  'retention_risk',
  'regression_risk',
  'uncertainty',
  'repeated_failure',
  'evidence_staleness',
  'estimated_impact',
]);
export type PrioritySignal = z.infer<typeof PrioritySignalSchema>;

/** A weight change a variant proposes against the baseline policy. */
export const PriorityWeightOverrideSchema = z.object({
  signal: PrioritySignalSchema,
  weight: z.number().min(0),
});

export const ExperimentVariantSchema = z.object({
  variant_id: ExperimentVariantIdSchema,
  name: z.string().min(1),
  description: z.string().min(1),
  /** Policy version this variant routes learners onto. Recorded, never inferred. */
  policy_version: z.string().min(1),
  /** Relative traffic weight. Normalised against the variant set at assignment. */
  weight: z.number().positive(),
  priority_weight_overrides: z.array(PriorityWeightOverrideSchema).default([]),
});

export const ExperimentDefinitionSchema = z
  .object({
    experiment_id: ExperimentIdSchema,
    name: z.string().min(1),
    hypothesis: z.string().min(1),
    status: ExperimentStatusSchema,
    /** The single metric the experiment is decided on. */
    primary_metric: z.string().min(1),
    baseline_variant_id: ExperimentVariantIdSchema,
    variants: z.array(ExperimentVariantSchema).min(2),
    /** Candidate evaluated in shadow only; it never influences a live decision. */
    shadow_policy_version: z.string().min(1).nullable().default(null),
    /** Sample floor per variant before a result may be acted on. */
    min_sample_per_variant: z.number().int().positive().default(30),
  })
  .extend(RecordMetaSchema.shape);

export const ExperimentAssignmentSchema = z.object({
  assignment_id: ExperimentAssignmentIdSchema,
  experiment_id: ExperimentIdSchema,
  learner_id: LearnerIdSchema,
  variant_id: ExperimentVariantIdSchema,
  variant_name: z.string().min(1),
  /** Deterministic bucket in [0, 9999] the assignment was derived from. */
  bucket: z.number().int().min(0).max(9999),
  policy_version: z.string().min(1),
  assigned_at: TimestampSchema,
});

/**
 * One shadow comparison: what the live policy decided, what the candidate policy
 * would have decided, and how far apart they are. Recorded as an observation,
 * never as a decision (master §P10: the learner only ever sees the live policy).
 */
export const ShadowComparisonSchema = z.object({
  comparison_id: ShadowComparisonIdSchema,
  experiment_id: ExperimentIdSchema,
  learner_id: LearnerIdSchema,
  primary_decision_id: z.string().regex(/^dec_/),
  primary_action_type: DecisionActionTypeSchema,
  shadow_action_type: DecisionActionTypeSchema,
  shadow_policy_version: z.string().min(1),
  shadow_priority: z.number().min(0).max(1),
  diverged: z.boolean(),
  target_skill_changed: z.boolean(),
  priority_delta: z.number().min(-1).max(1),
  compared_at: TimestampSchema,
});

/** Aggregate result for one variant, computed from the recorded ledger. */
export const ExperimentVariantReportSchema = z.object({
  variant_id: ExperimentVariantIdSchema,
  variant_name: z.string().min(1),
  policy_version: z.string().min(1),
  assignments: z.number().int().nonnegative(),
  shadow_comparisons: z.number().int().nonnegative(),
  divergences: z.number().int().nonnegative(),
  divergence_rate: z.number().min(0).max(1),
  mean_priority_delta: z.number().min(-1).max(1),
  sample_adequate: z.boolean(),
});

export const ExperimentReportSchema = z.object({
  experiment_id: ExperimentIdSchema,
  status: ExperimentStatusSchema,
  primary_metric: z.string().min(1),
  variants: z.array(ExperimentVariantReportSchema),
  /** True only when every variant has met the sample floor. */
  ready_for_decision: z.boolean(),
  generated_at: TimestampSchema,
});

export type ExperimentVariant = z.infer<typeof ExperimentVariantSchema>;
export type ExperimentDefinition = z.infer<typeof ExperimentDefinitionSchema>;
export type ExperimentAssignment = z.infer<typeof ExperimentAssignmentSchema>;
export type ShadowComparison = z.infer<typeof ShadowComparisonSchema>;
export type ExperimentVariantReport = z.infer<typeof ExperimentVariantReportSchema>;
export type ExperimentReport = z.infer<typeof ExperimentReportSchema>;
