import { describe, expect, it } from 'vitest';
import { FIXTURE_IDS, FIXTURE_INSTANT } from '@lpa/test-support';
import type { ContentUnit, EducationalSource, RetrievalQuery } from '@lpa/contracts';

import { InMemoryRetrievalProvider, RETRIEVAL_STRATEGY_VERSION } from './in-memory.js';

const meta = {
  schema_version: '1.0.0',
  created_at: FIXTURE_INSTANT,
  provenance: { produced_by: 'ingestion', producer_version: '1.0.0', method: 'import' as const },
};

function source(overrides: Partial<EducationalSource> = {}): EducationalSource {
  return {
    source_id: FIXTURE_IDS.source,
    title: 'Python reference',
    domain_slug: 'python',
    authority: 'primary_reference',
    version_label: '2026.1',
    language: 'en',
    ingested_at: FIXTURE_INSTANT,
    status: 'indexed',
    ...meta,
    ...overrides,
  };
}

function unit(overrides: Partial<ContentUnit> = {}): ContentUnit {
  return {
    content_unit_id: FIXTURE_IDS.contentUnit,
    source_id: FIXTURE_IDS.source,
    domain_slug: 'python',
    heading: 'Debugging with breakpoints',
    body_ref: 'set a breakpoint and inspect the call stack to locate the defect',
    concept_ids: [],
    skill_ids: [FIXTURE_IDS.skill],
    embedding_ref: null,
    chunk_index: 0,
    status: 'indexed',
    ...meta,
    ...overrides,
  };
}

function query(overrides: Partial<RetrievalQuery> = {}): RetrievalQuery {
  return {
    query_text: 'breakpoint call stack defect',
    metadata_filters: {},
    keyword_weight: 0.3,
    semantic_weight: 0.7,
    top_k: 8,
    skill_ids: [],
    ...overrides,
  };
}

describe('retrieval boundary (phase 07 §18.6)', () => {
  it('returns advisory-only evidence, never learner state', async () => {
    const provider = new InMemoryRetrievalProvider({
      corpus: { sources: [source()], contentUnits: [unit()] },
    });

    const result = await provider.retrieve(query());
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.advisory_only).toBe(true);
    expect(result.value.chunks[0]?.content_unit_id).toBe(FIXTURE_IDS.contentUnit);
    expect(result.value.chunks[0]?.final_score).toBeGreaterThan(0);
  });

  it('reports degradation instead of failing when semantic retrieval is unavailable', async () => {
    const provider = new InMemoryRetrievalProvider({ corpus: { sources: [source()], contentUnits: [unit()] } });
    await provider.retrieve(query());
    expect(provider.stats().degraded_queries).toBe(1);
  });

  it('uses semantic scoring when an embedding provider is present', async () => {
    const provider = new InMemoryRetrievalProvider({
      corpus: { sources: [source()], contentUnits: [unit()] },
      semanticScorer: () => 1,
    });

    const result = await provider.retrieve(query({ keyword_weight: 0, semantic_weight: 1 }));
    if (!result.ok) throw new Error('retrieval failed');
    expect(result.value.chunks[0]?.semantic_score).toBe(1);
    expect(provider.stats().degraded_queries).toBe(0);
  });

  it('filters by metadata, authority and pinned source version', async () => {
    const provider = new InMemoryRetrievalProvider({
      corpus: {
        sources: [source(), source({ source_id: 'src_community00000000', authority: 'community', version_label: 'old' })],
        contentUnits: [unit(), unit({ content_unit_id: 'cnt_community000000', source_id: 'src_community00000000' })],
      },
    });

    const pinned = await provider.retrieve(query({ source_version: '2026.1' }));
    if (!pinned.ok) throw new Error('retrieval failed');
    expect(pinned.value.chunks.map((chunk) => chunk.content_unit_id)).toEqual([FIXTURE_IDS.contentUnit]);

    const highAuthority = await provider.retrieve(query({ min_authority: 'curated_course' }));
    if (!highAuthority.ok) throw new Error('retrieval failed');
    expect(highAuthority.value.chunks.every((chunk) => chunk.authority !== 'community')).toBe(true);

    const wrongDomain = await provider.retrieve(query({ domain_slug: 'linux' }));
    if (!wrongDomain.ok) throw new Error('retrieval failed');
    expect(wrongDomain.value.chunks).toHaveLength(0);
    expect(provider.stats().empty_results).toBeGreaterThan(0);
  });

  it('never returns a unit that is not indexed', async () => {
    const provider = new InMemoryRetrievalProvider({
      corpus: { sources: [source()], contentUnits: [unit({ status: 'stale' })] },
    });
    const result = await provider.retrieve(query());
    if (!result.ok) throw new Error('retrieval failed');
    expect(result.value.chunks).toHaveLength(0);
  });

  it('is deterministic for identical queries', async () => {
    const provider = new InMemoryRetrievalProvider({ corpus: { sources: [source()], contentUnits: [unit()] } });
    const first = await provider.retrieve(query());
    const second = await provider.retrieve(query());
    if (!first.ok || !second.ok) throw new Error('retrieval failed');
    expect(first.value.chunks).toEqual(second.value.chunks);
    expect(first.value.strategy_version).toBe(RETRIEVAL_STRATEGY_VERSION);
  });
});
