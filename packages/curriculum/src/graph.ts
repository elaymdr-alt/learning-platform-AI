import type { LearningUnit, Prerequisite, SkillState } from '@lpa/contracts';
import { conflict, notFound, ok, policyViolation, type Result } from '@lpa/shared-kernel';

/**
 * Curriculum graph — phase 02 §16.
 *
 * `Concept/Skill → prerequisite → Concept/Skill`, represented here at unit
 * granularity because that is the level at which mastery gates are enforced.
 * A learning path is a traversed, personalised view of this graph.
 */

export type GraphIssueCode =
  | 'cycle'
  | 'missing_unit'
  | 'self_edge'
  | 'duplicate_edge'
  | 'inconsistent_prerequisite_list';

export interface GraphIssue {
  readonly code: GraphIssueCode;
  readonly message: string;
  readonly unit_ids: readonly string[];
}

export class CurriculumGraph {
  private readonly unitsById = new Map<string, LearningUnit>();
  private readonly edges: Prerequisite[] = [];
  private readonly adjacency = new Map<string, Set<string>>();

  public constructor(units: readonly LearningUnit[] = [], prerequisites: readonly Prerequisite[] = []) {
    for (const unit of units) this.unitsById.set(unit.unit_id, unit);
    // Derive edges from the unit declaration so the two representations cannot
    // silently diverge (validated explicitly by `validate`).
    for (const unit of units) {
      for (const prerequisiteId of unit.prerequisite_unit_ids) {
        this.edges.push({
          prerequisite_id: `prq_${prerequisiteId}-${unit.unit_id}`,
          from_unit_id: prerequisiteId,
          to_unit_id: unit.unit_id,
          strength: 'hard',
        });
      }
    }
    for (const prerequisite of prerequisites) this.edges.push(prerequisite);
    this.rebuildAdjacency();
  }

  public get size(): number {
    return this.unitsById.size;
  }

  public units(): readonly LearningUnit[] {
    return [...this.unitsById.values()];
  }

  public prerequisites(): readonly Prerequisite[] {
    return this.edges;
  }

  public getUnit(unitId: string): LearningUnit | undefined {
    return this.unitsById.get(unitId);
  }

  public addUnit(unit: LearningUnit): Result<LearningUnit> {
    if (this.unitsById.has(unit.unit_id)) {
      return { ok: false, error: conflict(`unit already exists: ${unit.unit_id}`) };
    }
    this.unitsById.set(unit.unit_id, unit);
    for (const prerequisiteId of unit.prerequisite_unit_ids) {
      this.edges.push({
        prerequisite_id: `prq_${prerequisiteId}-${unit.unit_id}`,
        from_unit_id: prerequisiteId,
        to_unit_id: unit.unit_id,
        strength: 'hard',
      });
    }
    this.rebuildAdjacency();
    return ok(unit);
  }

  /** Adding an edge that would create a cycle is rejected, not repaired. */
  public addPrerequisite(prerequisite: Prerequisite): Result<Prerequisite> {
    if (prerequisite.from_unit_id === prerequisite.to_unit_id) {
      return { ok: false, error: policyViolation(`self prerequisite on unit ${prerequisite.to_unit_id}`) };
    }
    if (!this.unitsById.has(prerequisite.from_unit_id) || !this.unitsById.has(prerequisite.to_unit_id)) {
      return {
        ok: false,
        error: notFound('prerequisite endpoint', `${prerequisite.from_unit_id}→${prerequisite.to_unit_id}`),
      };
    }
    if (this.hasPath(prerequisite.to_unit_id, prerequisite.from_unit_id)) {
      return {
        ok: false,
        error: policyViolation(
          `prerequisite ${prerequisite.from_unit_id}→${prerequisite.to_unit_id} would create a cycle`,
        ),
      };
    }
    const duplicate = this.edges.some(
      (edge) => edge.from_unit_id === prerequisite.from_unit_id && edge.to_unit_id === prerequisite.to_unit_id,
    );
    if (duplicate) {
      return { ok: false, error: conflict('prerequisite edge already exists') };
    }

    this.edges.push(prerequisite);
    this.rebuildAdjacency();
    return ok(prerequisite);
  }

  /** Direct prerequisites of a unit, both required and advisory. */
  public prerequisitesOf(unitId: string, strength?: Prerequisite['strength']): readonly LearningUnit[] {
    return this.edges
      .filter((edge) => edge.to_unit_id === unitId && (strength === undefined || edge.strength === strength))
      .map((edge) => this.unitsById.get(edge.from_unit_id))
      .filter((unit): unit is LearningUnit => unit !== undefined);
  }

  public dependentsOf(unitId: string): readonly LearningUnit[] {
    return this.edges
      .filter((edge) => edge.from_unit_id === unitId)
      .map((edge) => this.unitsById.get(edge.to_unit_id))
      .filter((unit): unit is LearningUnit => unit !== undefined);
  }

  public validate(): readonly GraphIssue[] {
    const issues: GraphIssue[] = [];

    for (const edge of this.edges) {
      if (!this.unitsById.has(edge.from_unit_id) || !this.unitsById.has(edge.to_unit_id)) {
        issues.push({
          code: 'missing_unit',
          message: `prerequisite ${edge.prerequisite_id} references an unknown unit`,
          unit_ids: [edge.from_unit_id, edge.to_unit_id],
        });
      }
    }

    for (const [unitId, prerequisites] of this.adjacency) {
      void prerequisites;
      if (this.hasCycleThrough(unitId)) {
        issues.push({
          code: 'cycle',
          message: `unit ${unitId} participates in a prerequisite cycle`,
          unit_ids: [unitId],
        });
      }
    }

    for (const unit of this.unitsById.values()) {
      const declared = [...unit.prerequisite_unit_ids].sort();
      const derived = this.edges
        .filter((edge) => edge.to_unit_id === unit.unit_id)
        .map((edge) => edge.from_unit_id)
        .sort();
      if (declared.join('|') !== derived.join('|')) {
        issues.push({
          code: 'inconsistent_prerequisite_list',
          message: `unit ${unit.unit_id} declares prerequisites that differ from the graph edges`,
          unit_ids: [unit.unit_id],
        });
      }
    }

    return issues;
  }

  /**
   * Deterministic topological order. Units are emitted prerequisites-first and
   * ties are broken by unit id so path generation is reproducible.
   */
  public topologicalOrder(): Result<readonly LearningUnit[]> {
    const indegree = new Map<string, number>();
    for (const unitId of this.unitsById.keys()) indegree.set(unitId, 0);
    for (const edge of this.edges) {
      if (!indegree.has(edge.to_unit_id)) continue;
      indegree.set(edge.to_unit_id, (indegree.get(edge.to_unit_id) ?? 0) + 1);
    }

    const ready = [...indegree.entries()]
      .filter(([, degree]) => degree === 0)
      .map(([unitId]) => unitId)
      .sort();
    const ordered: LearningUnit[] = [];

    while (ready.length > 0) {
      const unitId = ready.shift() as string;
      const unit = this.unitsById.get(unitId);
      if (unit !== undefined) ordered.push(unit);
      for (const dependentId of [...(this.adjacency.get(unitId) ?? [])].sort()) {
        const next = (indegree.get(dependentId) ?? 0) - 1;
        indegree.set(dependentId, next);
        if (next === 0) {
          ready.push(dependentId);
          ready.sort();
        }
      }
    }

    if (ordered.length !== this.unitsById.size) {
      return { ok: false, error: policyViolation('curriculum graph contains a prerequisite cycle') };
    }
    return ok(ordered);
  }

  private rebuildAdjacency(): void {
    this.adjacency.clear();
    for (const unitId of this.unitsById.keys()) this.adjacency.set(unitId, new Set());
    for (const edge of this.edges) {
      const set = this.adjacency.get(edge.from_unit_id) ?? new Set<string>();
      set.add(edge.to_unit_id);
      this.adjacency.set(edge.from_unit_id, set);
    }
  }

  private hasPath(from: string, to: string): boolean {
    const stack = [from];
    const seen = new Set<string>();
    while (stack.length > 0) {
      const current = stack.pop() as string;
      if (current === to) return true;
      if (seen.has(current)) continue;
      seen.add(current);
      for (const next of this.adjacency.get(current) ?? []) stack.push(next);
    }
    return false;
  }

  private hasCycleThrough(unitId: string): boolean {
    for (const dependent of this.adjacency.get(unitId) ?? []) {
      if (this.hasPath(dependent, unitId)) return true;
    }
    return false;
  }
}

/**
 * Mastery gate evaluation — phase 02 §17.
 *
 * Completion depends on evidence appropriate to the capability, never on the
 * fact that content was viewed.
 */
export interface MasteryGateResult {
  readonly passed: boolean;
  readonly reasons: readonly string[];
  readonly skill_results: readonly { readonly skill_id: string; readonly met: boolean }[];
}

export function evaluateMasteryGate(
  unit: LearningUnit,
  skillStates: Readonly<Record<string, SkillState>>,
): MasteryGateResult {
  const criteria = unit.mastery_criteria;
  const skillResults = unit.skill_ids.map((skillId) => {
    const state = skillStates[skillId];
    if (state === undefined) return { skill_id: skillId, met: false };
    const met =
      state.mastery >= criteria.mastery_threshold &&
      state.confidence >= criteria.min_confidence &&
      state.evidence_count >= criteria.min_evidence_count;
    return { skill_id: skillId, met };
  });

  const reasons: string[] = [];
  if (skillResults.length === 0) {
    reasons.push('unit declares no skills; mastery cannot be evidenced');
  }
  for (const result of skillResults) {
    if (result.met) continue;
    const state = skillStates[result.skill_id];
    reasons.push(
      state === undefined
        ? `no state recorded for skill ${result.skill_id}`
        : `skill ${result.skill_id}: mastery ${state.mastery.toFixed(2)}/${criteria.mastery_threshold}, ` +
          `confidence ${state.confidence.toFixed(2)}/${criteria.min_confidence}, ` +
          `evidence ${state.evidence_count}/${criteria.min_evidence_count}`,
    );
  }

  // An empty skill list must never pass: `Array.prototype.every` returns true
  // for an empty array, which would let a content-only unit satisfy a gate
  // without any evidence (phase 02 §17).
  const passed = skillResults.length > 0 && skillResults.every((result) => result.met);
  return { passed, reasons, skill_results: skillResults };
}
