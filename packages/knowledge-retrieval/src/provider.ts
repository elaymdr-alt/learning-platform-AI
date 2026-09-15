import type { ContentUnit, EducationalSource, RetrievalQuery, RetrievalResult } from '@lpa/contracts';
import type { Result } from '@lpa/shared-kernel';

/**
 * Retrieval boundary — master §11, phase 07 §18.6.
 *
 * ```
 * RAG / Search → Retrieved Evidence → Intelligence / Decision → Canonical Learner State
 * ```
 *
 * Hard rule: retrieval output must never directly become canonical learner
 * state. Every `RetrievalResult` therefore carries `advisory_only: true`, and no
 * type in this package can produce a learner-state mutation.
 *
 * A robust retrieval design combines metadata filtering, keyword retrieval,
 * semantic retrieval, reranking, source authority and version awareness. Vector
 * similarity alone is never the learner model.
 */

export interface RetrievalCorpus {
  readonly sources: readonly EducationalSource[];
  readonly contentUnits: readonly ContentUnit[];
}

export interface RetrievalProvider {
  readonly strategy_version: string;
  retrieve(query: RetrievalQuery): Promise<Result<RetrievalResult>>;
  /** Registers or refreshes a source; used by ingestion workflows. */
  index(corpus: RetrievalCorpus): Promise<void>;
}

export interface RetrievalDependencies {
  readonly corpus?: RetrievalCorpus;
  /** Semantic scoring is optional: without an embedding provider, retrieval
   *  degrades to keyword + metadata instead of failing (phase 09 §18). */
  readonly semanticScorer?: (query: RetrievalQuery, unit: ContentUnit) => Promise<number> | number;
}

/** Authority weighting — a primary reference outranks community material. */
export const AUTHORITY_WEIGHT: Readonly<Record<EducationalSource['authority'], number>> = {
  primary_reference: 1,
  academic_paper: 0.95,
  curated_course: 0.85,
  internal: 0.8,
  community: 0.6,
};

export interface RetrievalTelemetry {
  readonly queries: number;
  readonly empty_results: number;
  readonly degraded_queries: number;
}
