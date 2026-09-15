import type {
  AssessmentBlueprint,
  AssessmentResult,
  Question,
  QuestionVersion,
  ScoringResult,
} from '@lpa/contracts';
import { clamp01, mean, normalise, ok, roundTo, tokenise, tokenOverlap, type Result } from '@lpa/shared-kernel';

import type { AdaptiveExamEngine, ScoringKpiEngine } from './pipeline.js';

/**
 * Deterministic scoring and item selection.
 *
 * These are the two assessment stages whose correctness must not depend on a
 * model (master §6: scoring formulas, KPI aggregation, item sequencing and
 * workflow guards stay deterministic). Model output may inform `AnalysisNotes`,
 * which can only *credit* points a rubric already defines — never invent score.
 */

export const SCORING_FORMULA_VERSION = 'scoring@1.0.0';

const CORRECT_THRESHOLD = 0.85;
const PARTIAL_THRESHOLD = 0.5;

export const deterministicScoringEngine: ScoringKpiEngine = {
  score(input): Result<ScoringResult> {
    const response = input.response;
    const similarity = similarityToExpected(response, input.version.expected_answer);

    const credited = new Set(input.version.rubric.filter((criterion) => matchesRubric(response, criterion)));
    for (const point of input.notes?.matched_points ?? []) {
      const owned = input.version.rubric.find((criterion) => matchesRubric(point, criterion));
      if (owned !== undefined) credited.add(owned);
    }

    // A rubric hit can improve a score but cannot fabricate one: the base value
    // always comes from the deterministic similarity measure.
    const rubricBonus =
      input.version.rubric.length === 0 ? 0 : 0.2 * (credited.size / input.version.rubric.length);
    const score = clamp01(roundTo(Math.max(similarity, similarity * 0.8 + rubricBonus), 4));

    return ok({
      answer_id: input.answer_id,
      score,
      max_score: 1,
      correctness:
        score >= CORRECT_THRESHOLD ? 'correct' : score >= PARTIAL_THRESHOLD ? 'partially_correct' : 'incorrect',
      capability_level: input.question.capability_level,
      rubric_hits: [...credited],
      scoring_formula_version: input.formula_version ?? SCORING_FORMULA_VERSION,
      deterministic: true,
    });
  },
};

export const deterministicAdaptiveExamEngine: AdaptiveExamEngine = {
  nextItem(input) {
    const served = new Set(input.served_version_ids);
    const candidates = input.pool
      .filter((entry) => !served.has(entry.version.version_id))
      // Quarantined or rejected items never reach a learner.
      .filter((entry) => entry.question.status === 'validated' && entry.version.validation_status === 'accepted');

    if (candidates.length === 0) return ok(null);

    const best = [...candidates].sort((left, right) => {
      const leftDistance = Math.abs(left.version.difficulty - input.target_difficulty);
      const rightDistance = Math.abs(right.version.difficulty - input.target_difficulty);
      if (leftDistance !== rightDistance) return leftDistance - rightDistance;
      const leftDiscrimination = left.version.discrimination ?? 0;
      const rightDiscrimination = right.version.discrimination ?? 0;
      if (leftDiscrimination !== rightDiscrimination) return rightDiscrimination - leftDiscrimination;
      return left.version.version_id.localeCompare(right.version.version_id);
    })[0];

    return best === undefined ? ok(null) : ok(best);
  },
};

export interface AggregateInput {
  readonly assessment_id: string;
  readonly blueprint: AssessmentBlueprint;
  readonly learner_id: string;
  readonly domain_slug: string;
  readonly items: readonly {
    readonly question: Question;
    readonly version: QuestionVersion;
    readonly scoring: ScoringResult;
  }[];
  readonly completed_at: string;
}

/** KPI aggregation. Pure, deterministic and reproducible from stored scores. */
export function aggregateAssessment(input: AggregateInput): AssessmentResult {
  const weights = input.items.map(
    (item) =>
      input.blueprint.objectives.find((objective) => objective.objective_id === item.question.objective_id)?.weight ?? 1,
  );
  const totalWeight = weights.reduce((total, weight) => total + weight, 0);
  const weightedScore = input.items.reduce(
    (total, item, index) => total + item.scoring.score * (weights[index] ?? 1),
    0,
  );

  const breakdown = new Map<string, number[]>();
  for (const item of input.items) {
    const bucket = breakdown.get(item.question.capability_level) ?? [];
    bucket.push(item.scoring.score);
    breakdown.set(item.question.capability_level, bucket);
  }

  return {
    assessment_id: input.assessment_id,
    blueprint_id: input.blueprint.blueprint_id,
    learner_id: input.learner_id,
    domain_slug: input.domain_slug as AssessmentResult['domain_slug'],
    item_results: input.items.map((item) => item.scoring),
    raw_score: roundTo(
      input.items.reduce((total, item) => total + item.scoring.score, 0),
      4,
    ),
    normalised_score: roundTo(totalWeight === 0 ? 0 : clamp01(weightedScore / totalWeight), 4),
    capability_breakdown: Object.fromEntries(
      [...breakdown.entries()].map(([level, values]) => [level, roundTo(mean(values), 4)]),
    ),
    completed_at: input.completed_at,
    evidence_refs: [],
    status: 'completed',
    schema_version: '1.0.0',
    created_at: input.completed_at,
    provenance: { produced_by: 'scoring-kpi-engine', producer_version: '0.1.0', method: 'deterministic' },
  };
}

// --------------------------------------------------------------- primitives
// Text normalisation and tokenisation are shared with retrieval so that scoring
// and retrieval scores remain comparable (see @lpa/shared-kernel/text.ts).

export { normalise, tokenise };

/**
 * Similarity between a response and the expected answer.
 *
 * Exact match after normalisation scores 1; otherwise the fraction of expected
 * tokens present in the response is used. Deliberately simple, deterministic and
 * explainable: the phase 11 harness is where its validity gets measured.
 */
export function similarityToExpected(response: string, expected: string): number {
  const normalisedExpected = normalise(expected);
  if (normalisedExpected.length === 0) return 0;
  if (normalise(response) === normalisedExpected) return 1;
  return clamp01(roundTo(tokenOverlap(response, expected), 4));
}

export function matchesRubric(response: string, criterion: string): boolean {
  const tokens = tokenise(criterion);
  if (tokens.length === 0) return false;
  const responseTokens = new Set(tokenise(response));
  const hits = tokens.filter((token) => responseTokens.has(token)).length;
  // Require at least half of the criterion's keywords, so one common word
  // cannot claim credit for a whole rubric point.
  return hits / tokens.length >= 0.5;
}
