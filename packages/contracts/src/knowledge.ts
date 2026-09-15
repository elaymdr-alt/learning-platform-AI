import { z } from 'zod';

import { RecordMetaSchema } from './common.js';
import { DomainSlugSchema } from './domains.js';
import { ConceptIdSchema, ContentUnitIdSchema, SkillIdSchema, SourceIdSchema } from './ids.js';

/**
 * Knowledge architecture — master §10 and §11.
 *
 * Four distinct things that must never be conflated:
 *   1. source of knowledge (documents, lessons)
 *   2. knowledge representation (concepts, skills, prerequisites)
 *   3. retrieval (search mechanisms)
 *   4. learner knowledge (canonical learner state — a different package entirely)
 */

export const SourceAuthoritySchema = z.enum([
  'primary_reference',
  'curated_course',
  'academic_paper',
  'community',
  'internal',
]);

export const EducationalSourceSchema = z
  .object({
    source_id: SourceIdSchema,
    title: z.string().min(1),
    domain_slug: DomainSlugSchema,
    authority: SourceAuthoritySchema,
    uri: z.string().min(1).optional(),
    version_label: z.string().min(1),
    language: z.string().min(2).default('en'),
    license: z.string().min(1).optional(),
    ingested_at: z.string().datetime(),
    status: z.enum(['registered', 'ingesting', 'indexed', 'failed', 'retired']),
  })
  .extend(RecordMetaSchema.shape);

export const ContentUnitSchema = z
  .object({
    content_unit_id: ContentUnitIdSchema,
    source_id: SourceIdSchema,
    domain_slug: DomainSlugSchema,
    heading: z.string().min(1),
    body_ref: z.string().min(1),
    concept_ids: z.array(ConceptIdSchema).default([]),
    skill_ids: z.array(SkillIdSchema).default([]),
    embedding_ref: z.string().nullable().default(null),
    chunk_index: z.number().int().nonnegative(),
    status: z.enum(['indexed', 'stale', 'removed']),
  })
  .extend(RecordMetaSchema.shape);

export const ConceptSchema = z
  .object({
    concept_id: ConceptIdSchema,
    domain_slug: DomainSlugSchema,
    label: z.string().min(1),
    description: z.string().min(1),
    canonical_source_refs: z.array(z.string().regex(/^src_/)).default([]),
    status: z.enum(['canonical', 'proposed', 'deprecated']),
  })
  .extend(RecordMetaSchema.shape);

export const SkillSchema = z
  .object({
    skill_id: SkillIdSchema,
    domain_slug: DomainSlugSchema,
    label: z.string().min(1),
    capability_aspects: z.array(z.string().min(1)).default([]),
    concept_ids: z.array(ConceptIdSchema).default([]),
    prerequisite_skill_ids: z.array(SkillIdSchema).default([]),
    status: z.enum(['canonical', 'proposed', 'deprecated']),
  })
  .extend(RecordMetaSchema.shape);

/**
 * Retrieval boundary — phase 07 §18.6.
 *
 * Retrieval systems are evidence *providers* only. Vector similarity or
 * retrieval output must never directly become the canonical learner state.
 */
export const RetrievalQuerySchema = z.object({
  query_text: z.string().min(1),
  domain_slug: DomainSlugSchema.optional(),
  skill_ids: z.array(SkillIdSchema).default([]),
  metadata_filters: z.record(z.string(), z.string()).default({}),
  keyword_weight: z.number().min(0).max(1).default(0.3),
  semantic_weight: z.number().min(0).max(1).default(0.7),
  min_authority: SourceAuthoritySchema.optional(),
  source_version: z.string().optional(),
  top_k: z.number().int().positive().max(50).default(8),
});

export const RetrievedChunkSchema = z.object({
  content_unit_id: ContentUnitIdSchema,
  source_id: SourceIdSchema,
  authority: SourceAuthoritySchema,
  source_version: z.string().min(1),
  text: z.string().min(1),
  keyword_score: z.number().min(0).max(1),
  semantic_score: z.number().min(0).max(1),
  rerank_score: z.number().min(0).max(1).nullable().default(null),
  final_score: z.number().min(0).max(1),
});

export const RetrievalResultSchema = z.object({
  query: RetrievalQuerySchema,
  chunks: z.array(RetrievedChunkSchema),
  strategy_version: z.string().min(1),
  latency_ms: z.number().nonnegative(),
  /** Always advisory: consumers must treat this as evidence input, not truth. */
  advisory_only: z.literal(true),
});

export type SourceAuthority = z.infer<typeof SourceAuthoritySchema>;
export type EducationalSource = z.infer<typeof EducationalSourceSchema>;
export type ContentUnit = z.infer<typeof ContentUnitSchema>;
export type Concept = z.infer<typeof ConceptSchema>;
export type Skill = z.infer<typeof SkillSchema>;
export type RetrievalQuery = z.infer<typeof RetrievalQuerySchema>;
export type RetrievedChunk = z.infer<typeof RetrievedChunkSchema>;
export type RetrievalResult = z.infer<typeof RetrievalResultSchema>;
