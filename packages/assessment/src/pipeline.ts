import type {
  Answer,
  AssessmentBlueprint,
  AssessmentResult,
  DiagnosticResult,
  Question,
  QuestionVersion,
  RetrievalResult,
  ScoringResult,
} from '@lpa/contracts';
import type { Result } from '@lpa/shared-kernel';

/**
 * Assessment pipeline — master §4.3.
 *
 *   Educational Sources → Knowledge/Source Agent → Assessment Blueprint Engine
 *   → Question Generation Agent → Question Validation Agent → Adaptive Exam
 *   Engine → Answer Analysis Agent → Scoring & KPI Engine → Diagnostic Engine
 *   → User Learning Profile
 *
 * Boundary: generation, validation reasoning and free-text interpretation are
 * probabilistic. Scoring formulas, item selection, sequencing and persistence are
 * deterministic. Every probabilistic stage declares a deterministic fallback so
 * an unavailable model degrades the assessment instead of breaking it.
 */

export interface KnowledgeSourceInput {
  readonly domain_slug: string;
  readonly objective_ids: readonly string[];
  readonly max_sources: number;
}

export interface KnowledgeSourceOutput {
  readonly source_refs: readonly string[];
  readonly retrieval: RetrievalResult;
}

export interface KnowledgeSourceAgent {
  readonly agent_id: string;
  select(input: KnowledgeSourceInput): Promise<Result<KnowledgeSourceOutput>>;
}

export interface BlueprintEngine {
  create(domainSlug: string, sourceRefs: readonly string[]): Promise<Result<AssessmentBlueprint>>;
}

export interface QuestionGenerationInput {
  readonly blueprint: AssessmentBlueprint;
  readonly source_refs: readonly string[];
  readonly count: number;
  readonly target_difficulty: number;
}

export interface QuestionGenerationOutput {
  readonly questions: readonly { readonly question: Question; readonly version: QuestionVersion }[];
}

export interface QuestionGenerationAgent {
  readonly agent_id: string;
  generate(input: QuestionGenerationInput): Promise<Result<QuestionGenerationOutput>>;
}

export interface QuestionValidationAgent {
  /** Structural, factual and bias checks; a rejection quarantines the item. */
  validate(version: QuestionVersion): Promise<Result<QuestionVersion>>;
}

export interface AdaptiveExamEngine {
  /**
   * Deterministic item selection: the served item is chosen from the pool by
   * target difficulty and discrimination, never by a model.
   */
  nextItem(input: {
    readonly blueprint: AssessmentBlueprint;
    readonly served_version_ids: readonly string[];
    readonly pool: readonly { readonly question: Question; readonly version: QuestionVersion }[];
    readonly target_difficulty: number;
  }): Result<{ readonly question: Question; readonly version: QuestionVersion } | null>;
}

export interface AnswerAnalysisAgent {
  /** Interprets free-text responses. Output is advisory for the deterministic scorers below. */
  analyse(input: {
    readonly question: Question;
    readonly version: QuestionVersion;
    readonly answer: Answer;
    readonly retrieval?: RetrievalResult;
  }): Promise<Result<AnalysisNotes>>;
}

export interface AnalysisNotes {
  readonly matched_points: readonly string[];
  readonly missed_points: readonly string[];
  readonly misconceptions: readonly string[];
  readonly confidence: number;
  readonly degraded: boolean;
}

export interface ScoringKpiEngine {
  /** Deterministic. Owns the score; a model may only propose rubric credits. */
  score(input: {
    readonly question: Question;
    readonly version: QuestionVersion;
    readonly response: string;
    /** Answer identity, recorded on the scoring result. */
    readonly answer_id: string;
    /** Analysis may only credit rubric points that already exist. */
    readonly notes?: { readonly matched_points?: readonly string[] };
    readonly formula_version?: string;
  }): Result<ScoringResult>;
}

export interface DiagnosisInput {
  readonly assessment: AssessmentResult;
  readonly blueprint: AssessmentBlueprint;
  readonly questions: readonly Question[];
  readonly versions: readonly QuestionVersion[];
  /** answer_id → question_id; required to attribute items to objectives/skills. */
  readonly answer_questions: Readonly<Record<string, string>>;
  readonly now: string;
  readonly low_mastery_threshold?: number;
  readonly strength_threshold?: number;
}

export interface DiagnosticEngine {
  /** Produces *proposed* findings; the state boundary decides what persists. */
  diagnose(input: DiagnosisInput): Promise<Result<DiagnosticResult>>;
}
