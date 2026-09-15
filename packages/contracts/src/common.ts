import { z } from 'zod';

/**
 * Common record envelope.
 *
 * Phase 01 §6 / phase 07 §6: every persistent record carries a stable
 * identifier, schema version, timestamps, provenance and auditability. Entity
 * schemas below compose these fields instead of re-declaring them.
 */

/** ISO-8601 UTC timestamp. All persisted timestamps use this representation. */
export const TimestampSchema = z.string().datetime();

export const SchemaVersionSchema = z.string().regex(/^\d+\.\d+\.\d+$/, 'expected semver schema version');

/**
 * How a record came to exist. `method` is the critical discriminator: it tells
 * downstream consumers whether a value is authoritative (deterministic),
 * advisory (model) or externally supplied (human/import).
 */
export const ProvenanceSchema = z.object({
  produced_by: z.string().min(1),
  producer_version: z.string().min(1),
  method: z.enum(['deterministic', 'model', 'human', 'import']),
  model_ref: z.string().optional(),
  prompt_version: z.string().optional(),
  source_ref: z.string().optional(),
});

export const AuditRefSchema = z.object({
  audit_id: z.string().min(1),
  actor: z.string().min(1),
  recorded_at: TimestampSchema,
});

/** Shared header for persisted entities. */
export const RecordMetaSchema = z.object({
  schema_version: SchemaVersionSchema,
  created_at: TimestampSchema,
  updated_at: TimestampSchema.optional(),
  provenance: ProvenanceSchema,
  audit_ref: AuditRefSchema.optional(),
});

/** Optimistic-concurrency / traceability reference to any versioned record. */
export const RecordRefSchema = z.object({
  ref_id: z.string().min(1),
  ref_type: z.string().min(1),
  version: z.union([z.number().int().nonnegative(), z.string()]).optional(),
  fingerprint: z.string().optional(),
});

/** Bounded confidence/uncertainty signal. Phase 04 §17: uncertainty is explicit. */
export const ConfidenceSchema = z.number().min(0).max(1);

export type Timestamp = z.infer<typeof TimestampSchema>;
export type SchemaVersion = z.infer<typeof SchemaVersionSchema>;
export type Provenance = z.infer<typeof ProvenanceSchema>;
export type AuditRef = z.infer<typeof AuditRefSchema>;
export type RecordMeta = z.infer<typeof RecordMetaSchema>;
export type RecordRef = z.infer<typeof RecordRefSchema>;
export type Confidence = z.infer<typeof ConfidenceSchema>;
