import { z } from 'zod';

import { RecordMetaSchema, TimestampSchema } from './common.js';
import { DomainSlugSchema } from './domains.js';
import { LearningActivityIdSchema, SessionIdSchema } from './ids.js';

/**
 * Learning activity and teaching flow — phase 03.
 *
 * The system chooses the activity type from the learner gap instead of always
 * generating more explanation (phase 03 §16).
 */

export const ActivityTypeSchema = z.enum([
  'explain',
  'worked_example',
  'guided_practice',
  'independent_practice',
  'problem_solving',
  'debugging',
  'retrieval_practice',
  'review',
  'assessment',
]);

/** The teaching loop is a deterministic state machine (phase 03 §17). */
export const TeachingLoopStageSchema = z.enum([
  'objective',
  'teach',
  'practice',
  'observe',
  'feedback',
  'check',
  'continue',
  'adapt',
  'closed',
]);

export const LearningActivitySchema = z
  .object({
    activity_id: LearningActivityIdSchema,
    learner_id: z.string().regex(/^lrn_/),
    domain_slug: DomainSlugSchema,
    unit_id: z.string().regex(/^unt_/).nullable().default(null),
    plan_id: z.string().regex(/^pln_/).nullable().default(null),
    decision_ref: z.string().regex(/^dec_/).nullable().default(null),
    activity_type: ActivityTypeSchema,
    teacher_agent_id: z.string().regex(/^agn_/),
    objective: z.string().min(1),
    stage: TeachingLoopStageSchema,
    difficulty: z.number().min(0).max(1),
    content_ref: z.string().nullable().default(null),
    started_at: TimestampSchema.optional(),
    completed_at: TimestampSchema.optional(),
    duration_seconds: z.number().int().nonnegative().nullable().default(null),
    evidence_refs: z.array(z.string().regex(/^evd_/)).default([]),
    status: z.enum(['planned', 'in_progress', 'awaiting_evidence', 'completed', 'abandoned']),
  })
  .extend(RecordMetaSchema.shape);

/**
 * Interaction session — phase 12 §18.
 *
 * Session state is explicitly *not* learner state. Partial streamed output never
 * becomes durable evidence; only the validated result crosses the boundary.
 */
export const InteractionSessionSchema = z.object({
  session_id: SessionIdSchema,
  learner_id: z.string().regex(/^lrn_/),
  trace_id: z.string().regex(/^trc_/),
  workflow_ref: z.string().regex(/^wfl_/).nullable().default(null),
  activity_ref: z.string().regex(/^act_/).nullable().default(null),
  request_id: z.string().min(1),
  streaming_state: z.enum(['idle', 'streaming', 'cancelled', 'completed', 'failed']),
  partial_output: z.boolean().default(false),
  finalization_status: z.enum(['pending', 'validated', 'persisted', 'discarded']),
  started_at: TimestampSchema,
  last_heartbeat_at: TimestampSchema,
  reconnect_count: z.number().int().nonnegative().default(0),
  cancelled_at: TimestampSchema.optional(),
  timeout_at: TimestampSchema.optional(),
});

export type ActivityType = z.infer<typeof ActivityTypeSchema>;
export type TeachingLoopStage = z.infer<typeof TeachingLoopStageSchema>;
export type LearningActivity = z.infer<typeof LearningActivitySchema>;
export type InteractionSession = z.infer<typeof InteractionSessionSchema>;
