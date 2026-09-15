import { describe, expect, it } from 'vitest';
import { FIXTURE_IDS, makeBlueprint, makeQuestion, makeQuestionVersion } from '@lpa/test-support';

import { diagnose } from './diagnosis.js';
import {
  aggregateAssessment,
  deterministicAdaptiveExamEngine,
  deterministicScoringEngine,
  matchesRubric,
  similarityToExpected,
} from './scoring.js';

const question = makeQuestion();
const version = makeQuestionVersion();

describe('deterministic scoring (master §6)', () => {
  it('scores an exact match as correct and marks itself deterministic', () => {
    const result = deterministicScoringEngine.score({
      question,
      version,
      answer_id: FIXTURE_IDS.answer,
      response: 'change < to <=',
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.score).toBe(1);
    expect(result.value.correctness).toBe('correct');
    expect(result.value.deterministic).toBe(true);
    expect(result.value.capability_level).toBe('application');
    expect(result.value.scoring_formula_version).toMatch(/^scoring@/);
  });

  it('never awards full credit for an answer that only echoes the question', () => {
    const result = deterministicScoringEngine.score({
      question,
      version,
      answer_id: FIXTURE_IDS.answer,
      response: 'the loop error',
    });
    if (!result.ok) throw new Error('scoring failed');
    expect(result.value.score).toBeLessThan(0.85);
    expect(result.value.correctness).not.toBe('correct');
  });

  it('cannot fabricate score from model notes outside the rubric', () => {
    const result = deterministicScoringEngine.score({
      question,
      version,
      answer_id: FIXTURE_IDS.answer,
      response: 'unrelated',
      notes: { matched_points: ['a completely invented insight'] },
    });
    if (!result.ok) throw new Error('scoring failed');
    expect(result.value.rubric_hits).toEqual([]);
    expect(result.value.score).toBe(0);
  });

  it('credits a rubric point the analysis identified', () => {
    const result = deterministicScoringEngine.score({
      question,
      version,
      answer_id: FIXTURE_IDS.answer,
      response: 'the boundary condition changes the comparison to less-than-or-equal',
      notes: { matched_points: ['identifies boundary condition'] },
    });
    if (!result.ok) throw new Error('scoring failed');
    expect(result.value.rubric_hits).toContain('identifies boundary condition');
    // similarity 0, one of two rubric points credited → 0.2 × 1/2 = 0.1
    expect(result.value.score).toBeCloseTo(0.1, 4);
    expect(result.value.score).toBeGreaterThan(0);
  });

  it('exposes explainable similarity and rubric primitives', () => {
    expect(similarityToExpected('abc', '')).toBe(0);
    expect(similarityToExpected('Fix the loop', 'fix the loop')).toBe(1);
    expect(matchesRubric('boundary condition identified', 'identifies boundary condition')).toBe(true);
    expect(matchesRubric('nothing relevant', 'identifies boundary condition')).toBe(false);
  });
});

describe('KPI aggregation (master §4.3)', () => {
  it('weights items by objective and reports a capability breakdown', () => {
    const blueprint = makeBlueprint();
    const scoring = deterministicScoringEngine.score({
      question,
      version,
      answer_id: FIXTURE_IDS.answer,
      response: 'change < to <=',
    });
    if (!scoring.ok) throw new Error('scoring failed');

    const result = aggregateAssessment({
      assessment_id: FIXTURE_IDS.assessment,
      blueprint,
      learner_id: FIXTURE_IDS.learner,
      domain_slug: 'python',
      items: [{ question, version, scoring: scoring.value }],
      completed_at: '2026-09-15T10:00:00.000Z',
    });

    expect(result.normalised_score).toBe(1);
    expect(result.capability_breakdown.application).toBe(1);
    expect(result.provenance.method).toBe('deterministic');
  });
});

describe('adaptive item selection (deterministic sequencing)', () => {
  it('selects the unserved item closest to the target difficulty', () => {
    const easy = { question: makeQuestion({ question_id: 'qst_easy00000000' }), version: makeQuestionVersion({ version_id: 'qvr_easy00000000', difficulty: 0.2 }) };
    const hard = { question: makeQuestion({ question_id: 'qst_hard00000000' }), version: makeQuestionVersion({ version_id: 'qvr_hard00000000', difficulty: 0.9 }) };

    const chosen = deterministicAdaptiveExamEngine.nextItem({
      blueprint: makeBlueprint(),
      served_version_ids: [],
      pool: [easy, hard],
      target_difficulty: 0.85,
    });

    expect(chosen.ok).toBe(true);
    if (chosen.ok) expect(chosen.value?.version.version_id).toBe('qvr_hard00000000');
  });

  it('never serves a quarantined item and returns null when the pool is exhausted', () => {
    const quarantined = {
      question: makeQuestion({ status: 'quarantined' }),
      version: makeQuestionVersion(),
    };

    const chosen = deterministicAdaptiveExamEngine.nextItem({
      blueprint: makeBlueprint(),
      served_version_ids: [],
      pool: [quarantined],
      target_difficulty: 0.5,
    });

    expect(chosen.ok).toBe(true);
    if (chosen.ok) expect(chosen.value).toBeNull();
  });
});

describe('diagnosis (master §4.3)', () => {
  it('attributes a gap to a skill through the blueprint objective', () => {
    const scoring = deterministicScoringEngine.score({
      question,
      version,
      answer_id: FIXTURE_IDS.answer,
      response: 'something wrong',
    });
    if (!scoring.ok) throw new Error('scoring failed');

    const result = diagnose({
      assessment: {
        assessment_id: FIXTURE_IDS.assessment,
        blueprint_id: 'blp_1',
        learner_id: FIXTURE_IDS.learner,
        domain_slug: 'python',
        item_results: [scoring.value],
        raw_score: scoring.value.score,
        normalised_score: scoring.value.score,
        capability_breakdown: { application: scoring.value.score },
        completed_at: '2026-09-15T10:00:00.000Z',
        evidence_refs: [],
        status: 'completed',
        schema_version: '1.0.0',
        created_at: '2026-09-15T10:00:00.000Z',
        provenance: { produced_by: 'scoring-kpi-engine', producer_version: '0.1.0', method: 'deterministic' },
      },
      blueprint: makeBlueprint(),
      questions: [question],
      versions: [version],
      answer_questions: { [FIXTURE_IDS.answer]: question.question_id },
      now: '2026-09-15T10:00:00.000Z',
    });

    expect(result.status).toBe('proposed');
    expect(result.findings.map((finding) => finding.finding_type)).toEqual(
      expect.arrayContaining(['knowledge_gap', 'skill_gap', 'uncertainty']),
    );
    expect(result.proposed_state_updates.every((update) => update.skill_id === FIXTURE_IDS.skill)).toBe(true);
    expect(result.requires_evidence).toBe(true);
  });

  it('flags a prerequisite gap when recall far exceeds application', () => {
    const result = diagnose({
      assessment: {
        assessment_id: FIXTURE_IDS.assessment,
        blueprint_id: 'blp_1',
        learner_id: FIXTURE_IDS.learner,
        domain_slug: 'python',
        item_results: [],
        raw_score: 0,
        normalised_score: 0,
        capability_breakdown: { memorization: 0.95, application: 0.2 },
        completed_at: '2026-09-15T10:00:00.000Z',
        evidence_refs: [],
        status: 'completed',
        schema_version: '1.0.0',
        created_at: '2026-09-15T10:00:00.000Z',
        provenance: { produced_by: 'scoring-kpi-engine', producer_version: '0.1.0', method: 'deterministic' },
      },
      blueprint: makeBlueprint(),
      questions: [],
      versions: [],
      answer_questions: {},
      now: '2026-09-15T10:00:00.000Z',
    });

    expect(result.findings.map((finding) => finding.finding_type)).toContain('prerequisite_gap');
  });
});
