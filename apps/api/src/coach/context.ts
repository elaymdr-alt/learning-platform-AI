import { CONTENT_PACKS } from '@lpa/content';
import type { LearningFlowService } from '@lpa/learning-flow';
import type { LearnerStateService } from '@lpa/learner-state';
import type { Clock, IdPrefix } from '@lpa/shared-kernel';

import type { CodeRunner } from './runner.js';
import type { LabJudge } from './lab-judge.js';
import type { PersonalStore } from './store.js';
import type { Tutor, TutorMaterial } from './tutor.js';

/** Everything the coach needs; injected so tests use fakes for Python and the model. */
export interface CoachDeps {
  readonly store: PersonalStore;
  readonly stateService: LearnerStateService;
  readonly flow: LearningFlowService;
  readonly tutor: Tutor;
  /** Judge of the lesson labs; without one the labs run with deterministic verdicts only. */
  readonly judge?: LabJudge;
  readonly runner: CodeRunner;
  readonly clock: Clock;
  readonly idGenerator: (prefix: IdPrefix) => string;
}

/** Daily study goal the owner set: two hours. */
export const DAILY_GOAL_MINUTES = 120;

interface SkillInfo {
  readonly domain_slug: string;
  readonly label: string;
}

const SKILLS: ReadonlyMap<string, SkillInfo> = new Map(
  CONTENT_PACKS.flatMap((pack) =>
    pack.skills.map((skill) => [skill.skill_id, { domain_slug: pack.domain_slug, label: skill.label }] as const),
  ),
);

export function skillInfo(skillId: string): SkillInfo | undefined {
  return SKILLS.get(skillId);
}

export function materialFor(deps: CoachDeps, skillId: string): TutorMaterial | null {
  const material = deps.flow.libraryInstance().material(skillId);
  if (material === undefined) return null;
  return {
    label: material.label,
    explanation: material.explanation,
    key_points: material.key_points,
    worked_example: material.worked_example,
  };
}

/** A tiny stable hash, used to ignore re-running identical code as new evidence. */
export function hashCode(text: string): string {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}
