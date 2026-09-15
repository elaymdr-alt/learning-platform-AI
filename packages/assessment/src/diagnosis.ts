import type { DiagnosticFinding, DiagnosticResult } from '@lpa/contracts';
import { clamp01, mean, ok, roundTo, type Result } from '@lpa/shared-kernel';

import type { DiagnosisInput, DiagnosticEngine } from './pipeline.js';

/**
 * Diagnostic engine — master §4.3, the stage before the learning profile.
 *
 * Findings are *proposed*, never committed: `proposed_state_updates` is advisory
 * and `status` stays `'proposed'` until the deterministic state boundary accepts
 * them (master §8, phase 08 §18).
 *
 * Detection is deterministic threshold reasoning over scored items. A model may
 * later enrich `rationale`; finding types and severities come from the data.
 */

export interface DiagnosisOutcome extends DiagnosticResult {
  /** Convenience view used by supervisor reporting; not persisted. */
  readonly summary: Readonly<Record<string, number>>;
}

export function diagnose(input: DiagnosisInput): DiagnosisOutcome {
  const lowThreshold = input.low_mastery_threshold ?? 0.5;
  const strengthThreshold = input.strength_threshold ?? 0.85;

  const questionsById = new Map(input.questions.map((question) => [question.question_id, question]));
  const objectiveById = new Map(input.blueprint.objectives.map((objective) => [objective.objective_id, objective]));

  const findings: DiagnosticFinding[] = [];
  const skillScores = new Map<string, number[]>();
  const skillFailures = new Map<string, number>();

  for (const scoring of input.assessment.item_results) {
    const questionId = input.answer_questions[scoring.answer_id];
    if (questionId === undefined) continue;
    const question = questionsById.get(questionId);
    if (question === undefined) continue;
    const objective = objectiveById.get(question.objective_id);
    const skillId = objective?.skill_id;

    if (skillId !== undefined) {
      const bucket = skillScores.get(skillId) ?? [];
      bucket.push(scoring.score);
      skillScores.set(skillId, bucket);
      if (scoring.correctness === 'incorrect') {
        skillFailures.set(skillId, (skillFailures.get(skillId) ?? 0) + 1);
      }
    }

    if (scoring.correctness === 'correct') continue;
    const missed = input.versions.find((version) => version.version_id === question.current_version_id);
    if (missed === undefined || missed.rubric.length === 0) continue;
    findings.push({
      domain_slug: input.assessment.domain_slug,
      skill_id: skillId ?? null,
      finding_type: 'knowledge_gap',
      severity: clamp01(1 - scoring.score),
      confidence: 0.5,
      rationale:
        `${question.capability_level} item scored ${roundTo(scoring.score, 4)}; ` +
        `rubric expects: ${missed.rubric.join('; ')}`,
      evidence_refs: [...input.assessment.evidence_refs],
    });
  }

  for (const [skillId, scores] of skillScores) {
    const score = mean(scores);
    if (score >= strengthThreshold) {
      findings.push({
        domain_slug: input.assessment.domain_slug,
        skill_id: skillId,
        finding_type: 'strength',
        severity: 0,
        confidence: clamp01(scores.length / 3),
        rationale: `skill scored ${roundTo(score, 4)} across ${scores.length} item(s)`,
        evidence_refs: [...input.assessment.evidence_refs],
      });
      continue;
    }
    if (score < lowThreshold) {
      findings.push({
        domain_slug: input.assessment.domain_slug,
        skill_id: skillId,
        finding_type: 'skill_gap',
        severity: clamp01(1 - score),
        confidence: clamp01(scores.length / 3),
        rationale: `skill scored ${roundTo(score, 4)} across ${scores.length} item(s), below the ${lowThreshold} threshold`,
        evidence_refs: [...input.assessment.evidence_refs],
      });
    }
  }

  // Repeated failures on one skill indicate a misconception rather than a slip.
  for (const [skillId, failures] of skillFailures) {
    if (failures < 2) continue;
    findings.push({
      domain_slug: input.assessment.domain_slug,
      skill_id: skillId,
      finding_type: 'misconception',
      severity: clamp01(failures / 4),
      confidence: 0.5,
      rationale: `${failures} items on this skill were answered incorrectly, suggesting a systematic misconception`,
      evidence_refs: [...input.assessment.evidence_refs],
    });
  }

  // Knowing facts but failing to apply them points upstream, at a prerequisite.
  const recall = input.assessment.capability_breakdown.memorization;
  const application = input.assessment.capability_breakdown.application ?? input.assessment.capability_breakdown.problem_solving;
  if (recall !== undefined && application !== undefined && recall >= strengthThreshold && application < lowThreshold) {
    findings.push({
      domain_slug: input.assessment.domain_slug,
      skill_id: null,
      finding_type: 'prerequisite_gap',
      severity: clamp01(recall - application),
      confidence: 0.6,
      rationale: `recall scored ${roundTo(recall, 4)} but application scored ${roundTo(application, 4)}: a prerequisite is likely missing`,
      evidence_refs: [...input.assessment.evidence_refs],
    });
  }

  // Uncertainty is first-class (phase 04 §17): a thin sample must not be
  // reported as a precise capability estimate.
  if (input.assessment.item_results.length < 3) {
    findings.push({
      domain_slug: input.assessment.domain_slug,
      skill_id: null,
      finding_type: 'uncertainty',
      severity: clamp01(1 - input.assessment.item_results.length / 3),
      confidence: 0,
      rationale: `only ${input.assessment.item_results.length} item(s) scored; the estimate is not yet reliable`,
      evidence_refs: [...input.assessment.evidence_refs],
    });
  }

  return {
    assessment_id: input.assessment.assessment_id,
    learner_id: input.assessment.learner_id,
    findings,
    proposed_state_updates: findings
      .filter((finding) => finding.skill_id !== null && finding.finding_type !== 'uncertainty')
      .map((finding) => ({
        skill_id: finding.skill_id,
        finding_type: finding.finding_type,
        severity: finding.severity,
        confidence: finding.confidence,
      })),
    requires_evidence: findings.some((finding) => finding.finding_type === 'uncertainty'),
    status: 'proposed',
    schema_version: '1.0.0',
    created_at: input.now,
    provenance: { produced_by: 'diagnostic-engine', producer_version: '0.1.0', method: 'deterministic' },
    summary: summariseFindings(findings),
  };
}

export function createDiagnosticEngine(): DiagnosticEngine {
  return {
    diagnose: async (input: DiagnosisInput): Promise<Result<DiagnosticResult>> => ok(diagnose(input)),
  };
}

/** Mean severity per finding type; used by supervisor trend reporting. */
export function summariseFindings(findings: readonly DiagnosticFinding[]): Readonly<Record<string, number>> {
  const grouped = new Map<string, number[]>();
  for (const finding of findings) {
    const bucket = grouped.get(finding.finding_type) ?? [];
    bucket.push(finding.severity);
    grouped.set(finding.finding_type, bucket);
  }
  return Object.fromEntries([...grouped.entries()].map(([type, severities]) => [type, roundTo(mean(severities), 4)]));
}
