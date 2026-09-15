import { z } from 'zod';

import { RecordMetaSchema, TimestampSchema } from './common.js';
import { DomainSlugSchema } from './domains.js';
import {
  ConceptIdSchema,
  LearningPlanIdSchema,
  LearningPathIdSchema,
  LearningUnitIdSchema,
  PrerequisiteIdSchema,
  SkillIdSchema,
} from './ids.js';

/**
 * Curriculum, path and plan — phase 02.
 *
 * Curriculum is a directed prerequisite graph (`Concept/Skill → prerequisite →
 * Concept/Skill`). A learning path is a personalised traversal of it. Path
 * revision must preserve completed evidence and only modify the remaining plan.
 */

export const DifficultySchema = z.enum(['introductory', 'intermediate', 'advanced', 'expert']);

export const MasteryCriteriaSchema = z.object({
  /** Evidence must match the capability being claimed, not content consumption. */
  required_aspects: z.array(z.string().min(1)).min(1),
  mastery_threshold: z.number().min(0).max(1),
  min_evidence_count: z.number().int().positive(),
  min_confidence: z.number().min(0).max(1),
  allow_assessment_gate: z.boolean().default(true),
});

export const ReviewPolicySchema = z.object({
  spaced_review: z.boolean().default(true),
  initial_interval_days: z.number().positive().default(3),
  interval_multiplier: z.number().min(1).default(2),
  max_interval_days: z.number().positive().default(90),
  retention_floor: z.number().min(0).max(1).default(0.6),
});

export const LearningUnitSchema = z
  .object({
    unit_id: LearningUnitIdSchema,
    domain_slug: DomainSlugSchema,
    title: z.string().min(1),
    objective: z.string().min(1),
    skill_ids: z.array(SkillIdSchema).default([]),
    concept_ids: z.array(ConceptIdSchema).default([]),
    prerequisite_unit_ids: z.array(LearningUnitIdSchema).default([]),
    target_capability: z.number().min(0).max(1),
    difficulty: DifficultySchema,
    expected_evidence: z.array(z.string().min(1)).min(1),
    suggested_activity_types: z.array(z.string().min(1)).default([]),
    mastery_criteria: MasteryCriteriaSchema,
    review_policy: ReviewPolicySchema,
    exit_criteria: z.string().min(1),
    estimated_minutes: z.number().int().positive().default(30),
    status: z.enum(['draft', 'published', 'retired']),
  })
  .extend(RecordMetaSchema.shape);

export const PrerequisiteSchema = z.object({
  prerequisite_id: PrerequisiteIdSchema,
  from_unit_id: LearningUnitIdSchema,
  to_unit_id: LearningUnitIdSchema,
  /** Hard prerequisites block progress; soft ones only affect ordering. */
  strength: z.enum(['hard', 'soft']),
  rationale: z.string().min(1).optional(),
});

export const CurriculumGraphSchema = z.object({
  graph_version: z.string().min(1),
  units: z.array(LearningUnitSchema),
  prerequisites: z.array(PrerequisiteSchema),
});

export const PathItemSchema = z.object({
  unit_id: LearningUnitIdSchema,
  domain_slug: DomainSlugSchema,
  sequence: z.number().int().nonnegative(),
  state: z.enum(['pending', 'in_progress', 'completed', 'remediated', 'skipped']),
  mastery_achieved: z.number().min(0).max(1).nullable().default(null),
  evidence_refs: z.array(z.string().regex(/^evd_/)).default([]),
  scheduled_for: TimestampSchema.optional(),
  decision_ref: z.string().regex(/^dec_/).nullable().default(null),
});

export const LearningPathSchema = z
  .object({
    path_id: LearningPathIdSchema,
    learner_id: z.string().regex(/^lrn_/),
    goal_id: z.string().min(1).optional(),
    items: z.array(PathItemSchema),
    version: z.number().int().positive(),
    supersedes_path_id: z.string().nullable().default(null),
    status: z.enum(['active', 'completed', 'abandoned', 'superseded']),
  })
  .extend(RecordMetaSchema.shape);

export const LearningPlanSchema = z
  .object({
    plan_id: LearningPlanIdSchema,
    learner_id: z.string().regex(/^lrn_/),
    path_id: LearningPathIdSchema,
    decision_ref: z.string().regex(/^dec_/),
    pacing: z.object({
      sessions_per_week: z.number().int().positive().default(3),
      minutes_per_session: z.number().int().positive().default(30),
    }),
    focus_skill_ids: z.array(SkillIdSchema).default([]),
    /** Completed evidence is immutable across replanning. */
    preserved_evidence_refs: z.array(z.string().regex(/^evd_/)).default([]),
    replan_trigger: z.string().min(1).nullable().default(null),
    status: z.enum(['active', 'replanned', 'completed', 'abandoned']),
  })
  .extend(RecordMetaSchema.shape);

export type Difficulty = z.infer<typeof DifficultySchema>;
export type MasteryCriteria = z.infer<typeof MasteryCriteriaSchema>;
export type ReviewPolicy = z.infer<typeof ReviewPolicySchema>;
export type LearningUnit = z.infer<typeof LearningUnitSchema>;
export type Prerequisite = z.infer<typeof PrerequisiteSchema>;
export type CurriculumGraph = z.infer<typeof CurriculumGraphSchema>;
export type PathItem = z.infer<typeof PathItemSchema>;
export type LearningPath = z.infer<typeof LearningPathSchema>;
export type LearningPlan = z.infer<typeof LearningPlanSchema>;
