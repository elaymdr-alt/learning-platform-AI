import { z } from 'zod';

import { TimestampSchema } from './common.js';

/**
 * Data lifecycle — phase 07 §17.
 *
 * "Define retention, archival, deletion, versioning and migration policies."
 *
 * The lifecycle is deterministic, versioned policy — not an ad-hoc delete. Every
 * action names the policy version that authorised it, so an archival or erasure
 * is always explainable after the fact (master §P7, §P9).
 */

export const LifecycleActionSchema = z.enum(['archive', 'delete']);
export type LifecycleAction = z.infer<typeof LifecycleActionSchema>;

/** Why the policy applied: inactivity, erasure request, or policy floor. */
export const LifecycleTriggerSchema = z.enum(['inactivity', 'erasure_request']);
export type LifecycleTrigger = z.infer<typeof LifecycleTriggerSchema>;

/** Versioned retention policy consumed by the lifecycle scan (master §23). */
export const DataLifecyclePolicySchema = z.object({
  policy_version: z.string().min(1),
  /** A learner inactive at least this many days is a candidate for archival. */
  archive_after_days: z.number().int().positive(),
  /** An archived learner idle this many more days becomes a deletion candidate. */
  delete_after_days: z.number().int().positive(),
  /** Dry runs report what would happen without writing (default: true). */
  dry_run: z.boolean().default(true),
});
export type DataLifecyclePolicy = z.infer<typeof DataLifecyclePolicySchema>;

/** Approved default: conservative — archive after a year, delete after two more. */
export const DEFAULT_LIFECYCLE_POLICY: DataLifecyclePolicy = {
  policy_version: 'lifecycle-policy@1.0.0',
  archive_after_days: 365,
  delete_after_days: 730,
  dry_run: true,
};

/**
 * Record of one executed lifecycle action.
 *
 * Archival is reversible bookkeeping (state `status` flips to `archived` and a
 * closing snapshot is written). Deletion is physical: evidence, events, agent
 * executions, decisions, activities, paths, plans, workflows and every state
 * snapshot for the learner are removed, and the deletion itself is recorded
 * against a tombstone learner reference — the log survives so the erasure is
 * auditable even though the data is gone (master §P9, §17 GDPR-style erasure).
 */
export const LifecycleActionRecordSchema = z.object({
  action_id: z.string().regex(/^lca_/),
  learner_id: z.string().regex(/^lrn_/),
  action: LifecycleActionSchema,
  trigger: LifecycleTriggerSchema,
  /** True when the scan only reported the candidate without executing. */
  dry_run: z.boolean(),
  policy_version: z.string().min(1),
  counts: z.record(z.string(), z.number().int().nonnegative()),
  executed_at: TimestampSchema,
  provenance: z.object({
    produced_by: z.string().min(1),
    producer_version: z.string().min(1),
    method: z.literal('deterministic'),
  }),
});
export type LifecycleActionRecord = z.infer<typeof LifecycleActionRecordSchema>;
