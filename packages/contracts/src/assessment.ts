import { z } from 'zod';

import { RecordMetaSchema, TimestampSchema } from './common.js';
import { DomainSlugSchema } from './domains.js';
import {
  AnswerIdSchema,
  AssessmentIdSchema,
  QuestionIdSchema,
  QuestionVersionIdSchema,
} from './ids.js';

/**
 * Assessment architecture — master §4.3.
 *
 * `Educational Sources → Knowledge/Source Agent → Assessment Blueprint Engine →
 * Question Generation Agent → Question Validation Agent → Adaptive Exam Engine →
 * Answer Analysis Agent → Scoring & KPI Engine → Diagnostic Engine → Learning
 * Profile`.
 *
 * Generation and interpretation are probabilistic; scoring formulas, state
 * transitions and persistence are deterministic.
 */

/** Master §4.3: the assessment must distinguish these capability levels. */
export const AssessmentCapabilityLevelSchema = z.enum([
  'memorization',
  'understanding',
  'application',
  'problem_solving',
  'practical_ability',
]);

export const QuestionFormatSchema = z.enum([
  'multiple_choice',
  'short_answer',
  'free_response',
  'code',
  'practical_task',
  'debugging_scenario',
]);

export const LearningObjectiveSchema = z.object({
  objective_id: z.string().min(1),
  statement: z.string().min(1),
  domain_slug: DomainSlugSchema,
  skill_id: z.string().regex(/^skl_/).optional(),
  capability_level: AssessmentCapabilityLevelSchema,
  weight: z.number().positive().default(1),
});

export const AssessmentBlueprintSchema = z
  .object({
    blueprint_id: z.string().min(1),
    domain_slug: DomainSlugSchema,
    objectives: z.array(LearningObjectiveSchema).min(1),
    target_capability_levels: z.array(AssessmentCapabilityLevelSchema).min(1),
    item_count: z.number().int().positive(),
    difficulty_distribution: z.record(z.string(), z.number().min(0).max(1)),
    time_limit_minutes: z.number().int().positive().nullable().default(null),
    source_refs: z.array(z.string().regex(/^src_/)).default([]),
    status: z.enum(['draft', 'validated', 'retired']),
  })
  .extend(RecordMetaSchema.shape);

export const QuestionSchema = z
  .object({
    question_id: QuestionIdSchema,
    domain_slug: DomainSlugSchema,
    objective_id: z.string().min(1),
    capability_level: AssessmentCapabilityLevelSchema,
    format: QuestionFormatSchema,
    current_version_id: QuestionVersionIdSchema,
    source_refs: z.array(z.string().regex(/^src_/)).default([]),
    status: z.enum(['draft', 'validated', 'retired', 'quarantined']),
  })
  .extend(RecordMetaSchema.shape);

export const QuestionVersionSchema = z
  .object({
    version_id: QuestionVersionIdSchema,
    question_id: QuestionIdSchema,
    version: z.number().int().positive(),
    prompt: z.string().min(1),
    expected_answer: z.string().min(1),
    rubric: z.array(z.string().min(1)).default([]),
    difficulty: z.number().min(0).max(1),
    discrimination: z.number().min(-1).max(1).nullable().default(null),
    generated_by: z.enum(['model', 'human', 'import']),
    validation_status: z.enum(['pending', 'accepted', 'rejected', 'needs_review']),
    validation_notes: z.array(z.string()).default([]),
  })
  .extend(RecordMetaSchema.shape);

export const AnswerSchema = z
  .object({
    answer_id: AnswerIdSchema,
    assessment_id: AssessmentIdSchema,
    question_version_id: QuestionVersionIdSchema,
    learner_id: z.string().regex(/^lrn_/),
    response: z.string(),
    submitted_at: TimestampSchema,
    duration_seconds: z.number().int().nonnegative().nullable().default(null),
    status: z.enum(['submitted', 'analysed', 'invalidated']),
  })
  .extend(RecordMetaSchema.shape);

/**
 * Deterministic scoring output. The formula is owned by the Scoring & KPI
 * engine; the model may only interpret free-text answers before this stage.
 */
export const ScoringResultSchema = z.object({
  answer_id: AnswerIdSchema,
  score: z.number().min(0).max(1),
  max_score: z.number().positive().default(1),
  correctness: z.enum(['correct', 'partially_correct', 'incorrect']),
  capability_level: AssessmentCapabilityLevelSchema,
  rubric_hits: z.array(z.string()).default([]),
  scoring_formula_version: z.string().min(1),
  deterministic: z.literal(true),
});

export const AssessmentResultSchema = z
  .object({
    assessment_id: AssessmentIdSchema,
    blueprint_id: z.string().min(1),
    learner_id: z.string().regex(/^lrn_/),
    domain_slug: DomainSlugSchema,
    item_results: z.array(ScoringResultSchema),
    raw_score: z.number().min(0),
    normalised_score: z.number().min(0).max(1),
    capability_breakdown: z.record(z.string(), z.number().min(0).max(1)),
    completed_at: TimestampSchema,
    evidence_refs: z.array(z.string().regex(/^evd_/)).default([]),
    status: z.enum(['completed', 'invalidated', 'abandoned']),
  })
  .extend(RecordMetaSchema.shape);

/** Diagnostic output is a proposal; the state boundary decides what persists. */
export const DiagnosticFindingSchema = z.object({
  domain_slug: DomainSlugSchema,
  skill_id: z.string().regex(/^skl_/).nullable().default(null),
  finding_type: z.enum([
    'knowledge_gap',
    'skill_gap',
    'misconception',
    'prerequisite_gap',
    'retention_risk',
    'strength',
    'uncertainty',
  ]),
  severity: z.number().min(0).max(1),
  confidence: z.number().min(0).max(1),
  rationale: z.string().min(1),
  evidence_refs: z.array(z.string().regex(/^evd_/)).default([]),
});

export const DiagnosticResultSchema = z
  .object({
    assessment_id: AssessmentIdSchema,
    learner_id: z.string().regex(/^lrn_/),
    findings: z.array(DiagnosticFindingSchema),
    proposed_state_updates: z.array(z.record(z.string(), z.unknown())).default([]),
    requires_evidence: z.boolean().default(false),
    status: z.enum(['proposed', 'committed', 'rejected']),
  })
  .extend(RecordMetaSchema.shape);

export type AssessmentCapabilityLevel = z.infer<typeof AssessmentCapabilityLevelSchema>;
export type QuestionFormat = z.infer<typeof QuestionFormatSchema>;
export type LearningObjective = z.infer<typeof LearningObjectiveSchema>;
export type AssessmentBlueprint = z.infer<typeof AssessmentBlueprintSchema>;
export type Question = z.infer<typeof QuestionSchema>;
export type QuestionVersion = z.infer<typeof QuestionVersionSchema>;
export type Answer = z.infer<typeof AnswerSchema>;
export type ScoringResult = z.infer<typeof ScoringResultSchema>;
export type AssessmentResult = z.infer<typeof AssessmentResultSchema>;
export type DiagnosticFinding = z.infer<typeof DiagnosticFindingSchema>;
export type DiagnosticResult = z.infer<typeof DiagnosticResultSchema>;
