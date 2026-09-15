import type {
  ContentUnit,
  EducationalSource,
  RetrievalQuery,
  RetrievalResult,
  RetrievedChunk,
} from '@lpa/contracts';
import { clamp01, ok, roundTo, tokenOverlap, type Result } from '@lpa/shared-kernel';

import {
  AUTHORITY_WEIGHT,
  type RetrievalCorpus,
  type RetrievalDependencies,
  type RetrievalProvider,
  type RetrievalTelemetry,
} from './provider.js';

/**
 * In-memory hybrid retrieval adapter.
 *
 * Implements the required retrieval shape — metadata filtering, keyword
 * retrieval, semantic retrieval (optional), reranking, source authority and
 * version awareness — without a vector database. A pgvector adapter implements
 * the same interface behind the same financial gate (ADR-0006).
 *
 * Fail-open by design: if semantic scoring is unavailable, retrieval degrades to
 * keyword + metadata and reports `degraded` rather than failing the request.
 */

export const RETRIEVAL_STRATEGY_VERSION = 'hybrid-keyword@1.0.0';

const AUTHORITY_ORDER: readonly EducationalSource['authority'][] = [
  'primary_reference',
  'academic_paper',
  'curated_course',
  'internal',
  'community',
];

export class InMemoryRetrievalProvider implements RetrievalProvider {
  public readonly strategy_version = RETRIEVAL_STRATEGY_VERSION;

  private readonly sources = new Map<string, EducationalSource>();
  private readonly contentUnits = new Map<string, ContentUnit>();
  private readonly semanticScorer: RetrievalDependencies['semanticScorer'];
  private readonly telemetry: { queries: number; empty: number; degraded: number } = {
    queries: 0,
    empty: 0,
    degraded: 0,
  };

  public constructor(deps: RetrievalDependencies = {}) {
    this.semanticScorer = deps.semanticScorer;
    if (deps.corpus !== undefined) void this.index(deps.corpus);
  }

  public async index(corpus: RetrievalCorpus): Promise<void> {
    for (const source of corpus.sources) this.sources.set(source.source_id, source);
    for (const unit of corpus.contentUnits) this.contentUnits.set(unit.content_unit_id, unit);
  }

  public stats(): RetrievalTelemetry {
    return {
      queries: this.telemetry.queries,
      empty_results: this.telemetry.empty,
      degraded_queries: this.telemetry.degraded,
    };
  }

  public async retrieve(query: RetrievalQuery): Promise<Result<RetrievalResult>> {
    const startedAt = process.hrtime.bigint();
    this.telemetry.queries += 1;
    const degraded = this.semanticScorer === undefined;
    if (degraded) this.telemetry.degraded += 1;

    const minAuthorityRank = query.min_authority === undefined ? undefined : AUTHORITY_ORDER.indexOf(query.min_authority);
    const candidates: RetrievedChunk[] = [];

    for (const unit of this.contentUnits.values()) {
      if (unit.status !== 'indexed') continue;
      if (query.domain_slug !== undefined && unit.domain_slug !== query.domain_slug) continue;

      const source = this.sources.get(unit.source_id);
      if (source === undefined) continue;
      if (source.status !== 'indexed' && source.status !== 'registered') continue;

      // Version awareness: a pinned version never silently resolves to another.
      if (query.source_version !== undefined && source.version_label !== query.source_version) continue;
      if (minAuthorityRank !== undefined && AUTHORITY_ORDER.indexOf(source.authority) > minAuthorityRank) continue;
      if (!matchesMetadataFilters(unit, query.metadata_filters)) continue;
      if (query.skill_ids.length > 0 && !query.skill_ids.some((skillId) => unit.skill_ids.includes(skillId))) {
        continue;
      }

      const keywordScore = clamp01(tokenOverlap(`${unit.heading} ${unit.body_ref}`, query.query_text));
      const semanticScore = this.semanticScorer === undefined ? 0 : clamp01(await resolve(this.semanticScorer(query, unit)));
      if (keywordScore === 0 && semanticScore === 0) continue;

      const blended =
        (keywordScore * query.keyword_weight + semanticScore * query.semantic_weight) /
        Math.max(query.keyword_weight + query.semantic_weight, Number.EPSILON);
      const authority = AUTHORITY_WEIGHT[source.authority];
      const rerankScore = clamp01(blended * authority);

      candidates.push({
        content_unit_id: unit.content_unit_id,
        source_id: unit.source_id,
        authority: source.authority,
        source_version: source.version_label,
        text: unit.body_ref,
        keyword_score: roundTo(keywordScore, 4),
        semantic_score: roundTo(semanticScore, 4),
        rerank_score: roundTo(rerankScore, 4),
        final_score: roundTo(rerankScore, 4),
      });
    }

    const chunks = candidates
      .sort(
        (left, right) =>
          right.final_score - left.final_score ||
          left.content_unit_id.localeCompare(right.content_unit_id),
      )
      .slice(0, query.top_k);

    if (chunks.length === 0) this.telemetry.empty += 1;

    const latencyMs = Number(process.hrtime.bigint() - startedAt) / 1_000_000;

    return ok({
      query,
      chunks,
      strategy_version: this.strategy_version,
      latency_ms: roundTo(latencyMs, 3),
      advisory_only: true,
    });
  }
}

function matchesMetadataFilters(unit: ContentUnit, filters: Readonly<Record<string, string>>): boolean {
  for (const [key, expected] of Object.entries(filters)) {
    switch (key) {
      case 'source_id':
        if (unit.source_id !== expected) return false;
        break;
      case 'heading':
        if (unit.heading !== expected) return false;
        break;
      case 'concept_id':
        if (!unit.concept_ids.includes(expected)) return false;
        break;
      case 'index':
        if (String(unit.chunk_index) !== expected) return false;
        break;
      default:
        // Unknown filters never match silently: an unrecognised filter is a bug
        // in the caller, not a licence to ignore it.
        return false;
    }
  }
  return true;
}

async function resolve(value: number | Promise<number>): Promise<number> {
  return typeof value === 'number' ? value : await value;
}
