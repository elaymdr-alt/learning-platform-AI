import { depthFor, nextSkillOf, type DepthQuestion } from '@lpa/content';
import type { LearningEvidence } from '@lpa/contracts';
import { lpaError, type Result } from '@lpa/shared-kernel';

import { skillInfo, type CoachDeps } from './context.js';

type Layer = 'pro' | 'master';

/** A question as the learner sees it: no answer index, no explanation. */
const hide = (questions: readonly DepthQuestion[]) => questions.map(({ prompt, options }) => ({ prompt, options }));

/** The deeper layers of a skill (answers stripped) plus where to go next. */
export function deepLesson(skillId: string) {
  const depth = depthFor(skillId);
  const next = nextSkillOf(skillId);
  return {
    skill_id: skillId,
    label: skillInfo(skillId)?.label ?? skillId,
    available: depth !== undefined,
    pro: depth === undefined ? null : { ...depth.pro, questions: hide(depth.pro.questions) },
    master: depth === undefined ? null : { ...depth.master, questions: hide(depth.master.questions) },
    next: next === undefined ? null : { ...next, hook: depthFor(next.skill_id)?.pro.hook ?? null },
  };
}

/**
 * Scores one deep-layer choice on the server. Professional answers count as application
 * evidence, mastery answers as transfer — the two aspects the basic lessons never reached.
 */
export async function answerDeep(
  deps: CoachDeps,
  learnerId: string,
  skillId: string,
  layer: Layer,
  index: number,
  choice: number,
): Promise<Result<{ readonly correct: boolean; readonly answer_index: number; readonly why: string }>> {
  const question = depthFor(skillId)?.[layer].questions[index];
  const info = skillInfo(skillId);
  if (question === undefined || info === undefined) {
    return { ok: false, error: lpaError('NOT_FOUND', `no ${layer} question ${index} for ${skillId}`, { retryable: false }) };
  }
  const correct = choice === question.answer_index;
  const now = deps.clock.now().toISOString();
  const aspect = layer === 'pro' ? 'application' : 'transfer';
  const evidence = {
    evidence_id: deps.idGenerator('evd'),
    learner_id: learnerId,
    evidence_type: 'assessment_result',
    target: { domain_slug: info.domain_slug, skill_id: skillId },
    observations: [
      { outcome: correct ? 'correct' : 'incorrect', score: correct ? 1 : 0, weight: 1, aspect, target_skill_id: skillId },
    ],
    observed_at: now,
    source_ref: `deep:${layer}:${skillId}:${index}`,
    status: 'recorded',
    schema_version: '1.0.0',
    created_at: now,
    provenance: { produced_by: 'coach', producer_version: '0.1.0', method: 'deterministic' },
  } as LearningEvidence;
  const ingested = await deps.stateService.ingestEvidence(evidence);
  if (!ingested.ok) return ingested;
  return { ok: true, value: { correct, answer_index: question.answer_index, why: question.why } };
}
