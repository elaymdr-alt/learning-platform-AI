import { z } from 'zod';

import { TimestampSchema } from './common.js';

/**
 * Governance — master §23/§24, phase 09 §18, phase 13 §16.
 *
 * No model, prompt or content change may silently alter historical
 * interpretation. Every decision is recorded, versioned and reviewable.
 */

export const ApprovalStatusSchema = z.enum([
  'approved',
  'proposed',
  'deferred',
  'rejected',
  'superseded',
]);

/** Phase 09 §18 provider/technology decision output contract. */
export const TechnologyDecisionSchema = z.object({
  decision_id: z.string().regex(/^prv_/),
  capability: z.string().min(1),
  selected_option: z.string().min(1),
  provider: z.string().min(1).nullable().default(null),
  service: z.string().min(1).nullable().default(null),
  functional_reason: z.string().min(1),
  expected_usage: z.string().min(1),
  cost_driver: z.string().min(1),
  alternatives_considered: z.array(z.string().min(1)).default([]),
  decision_status: ApprovalStatusSchema,
  architecture_constraints: z.array(z.string().min(1)).default([]),
  operational_constraints: z.array(z.string().min(1)).default([]),
  security_constraints: z.array(z.string().min(1)).default([]),
  cost_approval_status: ApprovalStatusSchema,
  lock_in_considerations: z.string().min(1),
  migration_path: z.string().min(1),
  model_capability_class: z
    .enum(['no_model', 'economy', 'balanced', 'reasoning', 'embedding'])
    .nullable()
    .default(null),
  interface_abstraction: z.string().min(1).nullable().default(null),
  decided_at: TimestampSchema,
});

export const AdrStatusSchema = z.enum(['approved', 'proposed', 'superseded', 'rejected']);

export const ArchitectureDecisionRecordSchema = z.object({
  adr_id: z.string().regex(/^ADR-\d{4}$/),
  title: z.string().min(1),
  problem: z.string().min(1),
  context: z.string().min(1),
  options: z.array(z.string().min(1)).min(1),
  trade_offs: z.array(z.string().min(1)).min(1),
  decision: z.string().min(1),
  consequences: z.array(z.string().min(1)).min(1),
  status: AdrStatusSchema,
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  superseded_by: z.string().nullable().default(null),
});

/** Immutable, versioned artefacts. Registries reject silent overwrites. */
export const VersionedArtefactSchema = z.object({
  artefact_id: z.string().min(1),
  artefact_type: z.enum([
    'prompt',
    'agent_definition',
    'model',
    'knowledge',
    'assessment',
    'learning_policy',
    'evaluation_dataset',
    'scoring_formula',
  ]),
  version: z.string().min(1),
  content_fingerprint: z.string().min(1),
  registered_at: TimestampSchema,
  registered_by: z.string().min(1),
  status: z.enum(['active', 'shadow', 'deprecated', 'rolled_back']),
  supersedes_version: z.string().nullable().default(null),
  notes: z.string().default(''),
});

export type ApprovalStatus = z.infer<typeof ApprovalStatusSchema>;
export type TechnologyDecision = z.infer<typeof TechnologyDecisionSchema>;
export type AdrStatus = z.infer<typeof AdrStatusSchema>;
export type ArchitectureDecisionRecord = z.infer<typeof ArchitectureDecisionRecordSchema>;
export type VersionedArtefact = z.infer<typeof VersionedArtefactSchema>;
export type VersionedArtefactType = VersionedArtefact['artefact_type'];
