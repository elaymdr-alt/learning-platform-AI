import type { DomainSlug, LearnerState, PrerequisiteStatus, SkillState } from '@lpa/contracts';
import { CurriculumGraph, evaluateMasteryGate, type MasteryGateResult } from '@lpa/curriculum';

/**
 * Curriculum readiness — phase 02 §17 applied to a real learner state.
 *
 * The planner is deliberately read-only: it projects canonical state onto the
 * curriculum graph so the teaching loop can decide *what may be taught now*,
 * without ever writing to learner state. State mutations stay behind
 * `@lpa/learner-state` (master §8: deterministic control disposes).
 *
 * Everything here is derived, therefore rebuildable, therefore not part of the
 * canonical data surface (phase 07 §16).
 */

export interface UnitReadiness {
  readonly unit_id: string;
  readonly title: string;
  readonly objective: string;
  readonly skill_ids: readonly string[];
  readonly prerequisite_unit_ids: readonly string[];
  /** Position in the topological order, prerequisites first. */
  readonly sequence: number;
  readonly gate: MasteryGateResult;
  /** Prerequisite units whose gate has not passed yet. */
  readonly blocked_by: readonly string[];
  readonly available: boolean;
}

export interface DomainPlan {
  readonly domain_slug: string;
  readonly units: readonly UnitReadiness[];
  /** First unit that is available but not yet mastered; the natural next step. */
  readonly current_unit_id: string | null;
  readonly completed_unit_ids: readonly string[];
  /** Curriculum-derived prerequisite status per skill, for the decision engine. */
  readonly prerequisite_status_by_skill: Readonly<Record<string, PrerequisiteStatus>>;
}

export function buildDomainPlan(
  graph: CurriculumGraph,
  state: LearnerState,
  domainSlug: DomainSlug,
): DomainPlan {
  const ordered = graph.topologicalOrder();
  const units = ordered.ok ? ordered.value : graph.units();
  const skills = (state.domains[domainSlug]?.skills ?? {}) as Readonly<Record<string, SkillState>>;

  const gateById = new Map<string, MasteryGateResult>();
  for (const unit of units) gateById.set(unit.unit_id, evaluateMasteryGate(unit, skills));

  const readiness: UnitReadiness[] = units.map((unit, index) => {
    const blockedBy = unit.prerequisite_unit_ids.filter(
      (prerequisiteId) => gateById.get(prerequisiteId)?.passed !== true,
    );
    return {
      unit_id: unit.unit_id,
      title: unit.title,
      objective: unit.objective,
      skill_ids: [...unit.skill_ids],
      prerequisite_unit_ids: [...unit.prerequisite_unit_ids],
      sequence: index,
      gate: gateById.get(unit.unit_id) ?? { passed: false, reasons: [], skill_results: [] },
      blocked_by: blockedBy,
      available: blockedBy.length === 0,
    };
  });

  const current = readiness.find((unit) => unit.available && !unit.gate.passed);

  return {
    domain_slug: domainSlug,
    units: readiness,
    current_unit_id: current?.unit_id ?? null,
    completed_unit_ids: readiness.filter((unit) => unit.gate.passed).map((unit) => unit.unit_id),
    prerequisite_status_by_skill: prerequisiteStatuses(readiness),
  };
}

/**
 * Prerequisite status per skill.
 *
 * `not_applicable` for a unit that declares no prerequisites, `satisfied` when
 * every prerequisite unit has passed its mastery gate, `blocked` otherwise.
 * Status is derived from evidence-backed mastery, so it is attributable — which
 * is why the decision engine may consume it without weakening the evidence rule.
 */
function prerequisiteStatuses(
  readiness: readonly UnitReadiness[],
): Readonly<Record<string, PrerequisiteStatus>> {
  const statuses: Record<string, PrerequisiteStatus> = {};
  for (const unit of readiness) {
    const status: PrerequisiteStatus =
      unit.prerequisite_unit_ids.length === 0
        ? 'not_applicable'
        : unit.blocked_by.length > 0
          ? 'blocked'
          : 'satisfied';
    for (const skillId of unit.skill_ids) statuses[skillId] = status;
  }
  return statuses;
}

/** The first prerequisite unit whose gate has not passed, if any. */
export function firstBlocker(unit: UnitReadiness, units: readonly UnitReadiness[]): UnitReadiness | undefined {
  const blockerId = unit.blocked_by[0];
  if (blockerId === undefined) return undefined;
  return units.find((candidate) => candidate.unit_id === blockerId);
}
