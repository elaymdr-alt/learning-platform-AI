import { z } from 'zod';

import { RecordMetaSchema, TimestampSchema } from './common.js';
import { DomainSlugSchema } from './domains.js';
import { LearnerIdSchema, SkillIdSchema } from './ids.js';

/**
 * Canonical learner state — phase 04 §16, master §9.
 *
 * This is the authoritative model. Everything else (diagnostics, dashboards,
 * retrieval indexes) is a rebuildable projection and must never be treated as
 * the source of truth.
 */

export const TrendSchema = z.enum(['improving', 'stable', 'declining', 'unknown']);

export const PrerequisiteStatusSchema = z.enum([
  'satisfied',
  'blocked',
  'unknown',
  'not_applicable',
]);

export const ChangeReasonSchema = z.enum([
  'new_evidence',
  'evidence_retracted',
  'retention_decay',
  'diagnostic_correction',
  'manual_override',
  'migration',
]);

/**
 * Per-skill state. Every material change must be attributable to evidence
 * (phase 04 §16: "State updates must be attributable to evidence").
 */
export const SkillStateSchema = z.object({
  skill_id: SkillIdSchema,
  domain_slug: DomainSlugSchema,
  label: z.string().min(1),
  mastery: z.number().min(0).max(1),
  confidence: z.number().min(0).max(1),
  evidence_count: z.number().int().nonnegative(),
  last_evidence_at: TimestampSchema.optional(),
  retention_signal: z.number().min(0).max(1),
  trend: TrendSchema,
  prerequisite_status: PrerequisiteStatusSchema,
  evidence_refs: z.array(z.string().regex(/^evd_/)).default([]),
  previous_mastery: z.number().min(0).max(1).nullable().default(null),
  change_reason: ChangeReasonSchema,
  version: z.number().int().positive(),
  state_updated_at: TimestampSchema,
});

export const DomainStateSchema = z.object({
  domain_slug: DomainSlugSchema,
  skills: z.record(z.string(), SkillStateSchema).default({}),
  mastery_projection: z.number().min(0).max(1),
  confidence_projection: z.number().min(0).max(1),
  active_plan_ref: z.string().regex(/^pln_/).nullable().default(null),
});

export const LearningGoalSchema = z.object({
  goal_id: z.string().min(1),
  statement: z.string().min(1),
  target_domains: z.array(DomainSlugSchema).default([]),
  target_capability: z.number().min(0).max(1),
  target_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'expected YYYY-MM-DD').optional(),
  goal_relevance_weights: z.record(z.string(), z.number().min(0).max(1)).default({}),
  status: z.enum(['active', 'paused', 'achieved', 'abandoned']),
});

export const LearnerPreferenceSchema = z.object({
  preferred_activity_types: z.array(z.string()).default([]),
  session_minutes: z.number().int().positive().max(480).default(30),
  difficulty_bias: z.number().min(-1).max(1).default(0),
  language: z.string().min(2).default('en'),
});

export const LearnerStateSchema = z
  .object({
    learner_id: LearnerIdSchema,
    /** Monotonic snapshot version. Decisions reference the exact version used. */
    snapshot_version: z.number().int().positive(),
    domains: z.record(z.string(), DomainStateSchema).default({}),
    goals: z.array(LearningGoalSchema).default([]),
    preferences: LearnerPreferenceSchema.optional(),
    state_updated_at: TimestampSchema,
    status: z.enum(['active', 'archived']),
  })
  .extend(RecordMetaSchema.shape);

/** Compact reference recorded on every decision so it stays explainable later. */
export const LearnerStateRefSchema = z.object({
  learner_id: LearnerIdSchema,
  snapshot_version: z.number().int().positive(),
  fingerprint: z.string().min(1),
});

export type Trend = z.infer<typeof TrendSchema>;
export type PrerequisiteStatus = z.infer<typeof PrerequisiteStatusSchema>;
export type ChangeReason = z.infer<typeof ChangeReasonSchema>;
export type SkillState = z.infer<typeof SkillStateSchema>;
export type DomainState = z.infer<typeof DomainStateSchema>;
export type LearningGoal = z.infer<typeof LearningGoalSchema>;
export type LearnerPreference = z.infer<typeof LearnerPreferenceSchema>;
export type LearnerState = z.infer<typeof LearnerStateSchema>;
export type LearnerStateRef = z.infer<typeof LearnerStateRefSchema>;
