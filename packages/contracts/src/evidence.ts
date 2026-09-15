import { z } from 'zod';

import { RecordMetaSchema, TimestampSchema } from './common.js';
import { ConceptIdSchema, EvidenceIdSchema, LearnerIdSchema, SkillIdSchema } from './ids.js';

/**
 * Learning Evidence — phase 07 §18.1, master §P2.
 *
 * Evidence is an *input* to state estimation. It is never itself the learner
 * state, and no downstream projection may overwrite the canonical state with an
 * evidence payload directly.
 */

/** Where evidence came from — the approved evidence sources (master §P2). */
export const EvidenceTypeSchema = z.enum([
  'assessment_result',
  'answer_analysis',
  'explanation',
  'practical_task',
  'teacher_interaction',
  'problem_solving',
  'revision_performance',
  'retention_check',
  'activity_completion',
  'repeated_mistake',
  'diagnostic_probe',
  'self_report',
]);

/** Master §P1: capability is multidimensional; a score alone is not a capability. */
export const CapabilityAspectSchema = z.enum([
  'knowledge',
  'conceptual_understanding',
  'practical_skill',
  'problem_solving',
  'debugging',
  'application',
  'mastery',
  'retention',
  'transfer',
]);

export const ObservationOutcomeSchema = z.enum([
  'correct',
  'partially_correct',
  'incorrect',
  'not_attempted',
  'observed',
]);

export const ObservationSchema = z.object({
  outcome: ObservationOutcomeSchema,
  /** Normalised demonstration strength in [0, 1]. Deterministic layer owns this. */
  score: z.number().min(0).max(1),
  /** How much this observation should move the estimate. */
  weight: z.number().positive().max(10).default(1),
  aspect: CapabilityAspectSchema,
  target_skill_id: SkillIdSchema.optional(),
  target_concept_id: ConceptIdSchema.optional(),
  raw: z.record(z.string(), z.unknown()).optional(),
});

export const EvidenceTargetSchema = z.object({
  domain_slug: z.string().min(1),
  skill_id: SkillIdSchema.optional(),
  concept_id: ConceptIdSchema.optional(),
});

export const LearningEvidenceSchema = z
  .object({
    evidence_id: EvidenceIdSchema,
    learner_id: LearnerIdSchema,
    evidence_type: EvidenceTypeSchema,
    target: EvidenceTargetSchema,
    observations: z.array(ObservationSchema).min(1),
    observed_at: TimestampSchema,
    source_ref: z.string().min(1),
    activity_ref: z.string().optional(),
    workflow_ref: z.string().optional(),
    agent_execution_ref: z.string().optional(),
    trace_id: z.string().regex(/^trc_/).optional(),
    status: z.enum(['recorded', 'superseded', 'retracted']),
  })
  .extend(RecordMetaSchema.shape);

export type EvidenceType = z.infer<typeof EvidenceTypeSchema>;
export type CapabilityAspect = z.infer<typeof CapabilityAspectSchema>;
export type Observation = z.infer<typeof ObservationSchema>;
export type LearningEvidence = z.infer<typeof LearningEvidenceSchema>;
