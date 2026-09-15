import type {
  LearningDecision,
  LearningPath,
  LearningUnit,
  LearnerState,
  PathItem,
  SkillState,
} from '@lpa/contracts';
import { lpaError, ok, type IdPrefix, type Result } from '@lpa/shared-kernel';

import { CurriculumGraph, evaluateMasteryGate } from './graph.js';

/**
 * Path generation and revision — phase 02 §16 and §18.
 *
 * Rules encoded here:
 *  - a path never places a unit before its hard prerequisites
 *  - blocked units are reported, not silently dropped
 *  - revision preserves completed evidence and only modifies the remaining plan
 */

export interface PathGenerationInput {
  readonly graph: CurriculumGraph;
  readonly state: LearnerState;
  readonly decision: LearningDecision;
  readonly now: Date;
  readonly idGenerator: (prefix: IdPrefix) => string;
  readonly pathVersion?: number;
  readonly goalId?: string;
  readonly maxUnits?: number;
}

export interface BlockedUnit {
  readonly unit_id: string;
  readonly blocking_unit_ids: readonly string[];
  readonly reasons: readonly string[];
}

export interface PathGenerationOutcome {
  readonly path: LearningPath;
  readonly blocked: readonly BlockedUnit[];
  readonly rationale: readonly string[];
}

export function generatePath(input: PathGenerationInput): Result<PathGenerationOutcome> {
  const { graph, state, decision } = input;
  const ordered = graph.topologicalOrder();
  if (!ordered.ok) return ordered;

  const skillStates = collectSkillStates(state);
  const domainUnits = ordered.value.filter((unit) => unit.domain_slug === decision.target_domain);

  const included: PathItem[] = [];
  const blocked: BlockedUnit[] = [];
  const rationale: string[] = [];
  const completedAhead = new Set<string>();

  for (const unit of domainUnits) {
    const hardPrerequisites = graph.prerequisitesOf(unit.unit_id, 'hard');
    const blocking = hardPrerequisites.filter(
      (prerequisite) => !completedAhead.has(prerequisite.unit_id) && !isMastered(prerequisite, skillStates),
    );

    if (blocking.length > 0) {
      blocked.push({
        unit_id: unit.unit_id,
        blocking_unit_ids: blocking.map((prerequisite) => prerequisite.unit_id),
        reasons: blocking.map(
          (prerequisite) => `${prerequisite.unit_id} not yet mastered (${evaluateMasteryGate(prerequisite, skillStates).reasons[0] ?? 'unmet criteria'})`,
        ),
      });
      continue;
    }

    // A unit whose gate is already passed is not re-taught; it is recorded as
    // completed so the path reflects demonstrated capability.
    const gate = evaluateMasteryGate(unit, skillStates);
    included.push({
      unit_id: unit.unit_id,
      domain_slug: unit.domain_slug,
      sequence: included.length,
      state: gate.passed ? 'completed' : 'pending',
      mastery_achieved: gate.passed ? averageMastery(unit, skillStates) : null,
      evidence_refs: collectEvidenceRefs(unit, skillStates),
      decision_ref: decision.decision_id,
    });
    if (gate.passed) completedAhead.add(unit.unit_id);
  }

  if (included.length === 0) {
    return {
      ok: false,
      error: lpaError(
        'VALIDATION_FAILED',
        `no units available in domain ${decision.target_domain}: ${blocked.length} blocked by prerequisites`,
        { details: { blocked: blocked.map((entry) => entry.unit_id) } },
      ),
    };
  }

  rationale.push(
    `${included.filter((item) => item.state === 'pending').length} units scheduled, ` +
      `${included.filter((item) => item.state === 'completed').length} already evidenced`,
  );
  if (blocked.length > 0) {
    rationale.push(`${blocked.length} units blocked by unmet prerequisites and excluded from the path`);
  }

  const now = input.now.toISOString();
  const path: LearningPath = {
    path_id: input.idGenerator('pth'),
    learner_id: state.learner_id,
    ...(input.goalId === undefined ? {} : { goal_id: input.goalId }),
    items: included.slice(0, input.maxUnits ?? included.length),
    version: input.pathVersion ?? 1,
    supersedes_path_id: null,
    status: 'active',
    schema_version: '1.0.0',
    created_at: now,
    provenance: {
      produced_by: 'curriculum',
      producer_version: '0.1.0',
      method: 'deterministic',
    },
  };

  return ok({ path, blocked, rationale });
}

export interface PathRevisionInput {
  readonly path: LearningPath;
  readonly graph: CurriculumGraph;
  readonly state: LearnerState;
  readonly now: Date;
  readonly idGenerator: (prefix: IdPrefix) => string;
  /** Evidence added since the last revision; drives which items are complete. */
  readonly newEvidenceUnitIds?: readonly string[];
}

/**
 * Revisions produce a new path version. Completed items keep their evidence
 * references verbatim; only pending items are recomputed.
 */
export function revisePath(input: PathRevisionInput): Result<LearningPath> {
  const { path, graph, state } = input;
  const skillStates = collectSkillStates(state);
  const evidenceUnits = new Set(input.newEvidenceUnitIds ?? []);

  const items: PathItem[] = path.items.map((item) => {
    if (item.state === 'completed' || item.state === 'skipped') return item;

    const unit = graph.getUnit(item.unit_id);
    if (unit === undefined) {
      return {
        ...item,
        state: 'skipped',
        evidence_refs: [...item.evidence_refs],
      };
    }

    const gate = evaluateMasteryGate(unit, skillStates);
    if (gate.passed || evidenceUnits.has(item.unit_id)) {
      return {
        ...item,
        state: gate.passed ? 'completed' : 'in_progress',
        mastery_achieved: gate.passed ? averageMastery(unit, skillStates) : item.mastery_achieved,
        evidence_refs: collectEvidenceRefs(unit, skillStates),
      };
    }
    return { ...item, evidence_refs: [...item.evidence_refs] };
  });

  const ordered = [...items].sort((left, right) => left.sequence - right.sequence);

  return ok({
    ...path,
    path_id: input.idGenerator('pth'),
    items: ordered.map((item, index) => ({ ...item, sequence: index })),
    version: path.version + 1,
    supersedes_path_id: path.path_id,
    status: 'active',
    created_at: input.now.toISOString(),
  });
}

// ---------------------------------------------------------------- helpers

function collectSkillStates(state: LearnerState): Record<string, SkillState> {
  const collected: Record<string, SkillState> = {};
  for (const domain of Object.values(state.domains)) {
    for (const [skillId, skillState] of Object.entries(domain.skills)) collected[skillId] = skillState;
  }
  return collected;
}

function isMastered(unit: LearningUnit, skillStates: Readonly<Record<string, SkillState>>): boolean {
  return evaluateMasteryGate(unit, skillStates).passed;
}

function averageMastery(unit: LearningUnit, skillStates: Readonly<Record<string, SkillState>>): number {
  if (unit.skill_ids.length === 0) return 0;
  const total = unit.skill_ids.reduce(
    (sum, skillId) => sum + (skillStates[skillId]?.mastery ?? 0),
    0,
  );
  return total / unit.skill_ids.length;
}

function collectEvidenceRefs(
  unit: LearningUnit,
  skillStates: Readonly<Record<string, SkillState>>,
): string[] {
  const refs = new Set<string>();
  for (const skillId of unit.skill_ids) {
    for (const evidenceRef of skillStates[skillId]?.evidence_refs ?? []) refs.add(evidenceRef);
  }
  return [...refs];
}
