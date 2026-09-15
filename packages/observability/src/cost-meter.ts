import type { CostPolicy, CostRecord, CostRecordInput, RoutingRule } from '@lpa/contracts';
import { lpaError, ok, type Clock, type Result } from '@lpa/shared-kernel';

/**
 * Cost observability vs cost policy — phase 09 §19, master §22.
 *
 * These are deliberately two objects. `CostMeter` only measures; it never blocks
 * anything. `CostPolicyEvaluator` enforces constraints and is the only thing
 * allowed to refuse work. A provider decision must not hard-code thresholds.
 */

export interface CostMeter {
  record(entry: CostRecordInput): CostRecord;
  records(): readonly CostRecord[];
  totalsByDimension(dimension: CostRecord['dimension']): ReadonlyMap<string, number>;
  /** Total known spend. Unknown prices are reported separately, never as zero. */
  spendSummary(): { readonly known_usd: number; readonly unknown_records: number };
}

export interface CostMeterDependencies {
  readonly clock: Clock;
  readonly idGenerator: () => string;
}

export class InMemoryCostMeter implements CostMeter {
  private readonly entries: CostRecord[] = [];
  private readonly deps: CostMeterDependencies;

  public constructor(deps: CostMeterDependencies) {
    this.deps = deps;
  }

  public record(entry: CostRecordInput): CostRecord {
    const record: CostRecord = {
      trace_id: null,
      workflow_id: null,
      agent_id: null,
      ...entry,
      record_id: this.deps.idGenerator(),
    };
    this.entries.push(record);
    return record;
  }

  public records(): readonly CostRecord[] {
    return this.entries;
  }

  public totalsByDimension(dimension: CostRecord['dimension']): ReadonlyMap<string, number> {
    const totals = new Map<string, number>();
    for (const entry of this.entries) {
      if (entry.dimension !== dimension || entry.cost_usd === null) continue;
      totals.set(entry.dimension_value, (totals.get(entry.dimension_value) ?? 0) + entry.cost_usd);
    }
    return totals;
  }

  public spendSummary(): { readonly known_usd: number; readonly unknown_records: number } {
    let known = 0;
    let unknown = 0;
    for (const entry of this.entries) {
      if (entry.cost_usd === null) unknown += 1;
      else known += entry.cost_usd;
    }
    return { known_usd: known, unknown_records: unknown };
  }
}

export interface RoutingDecision {
  readonly capability_class: RoutingRule['capability_class'];
  readonly matched_rule_id: string | null;
  readonly reason: string;
}

/** Deterministic model routing: simple tasks to cheap classes, no LLM when not needed. */
export function routeTask(policy: CostPolicy, taskClass: RoutingRule['task_class']): RoutingDecision {
  const rule = policy.routing_rules.find((candidate) => candidate.task_class === taskClass);
  if (rule === undefined) {
    return {
      capability_class: 'balanced',
      matched_rule_id: null,
      reason: `no routing rule for task class "${taskClass}"; defaulting to balanced`,
    };
  }
  return {
    capability_class: rule.capability_class,
    matched_rule_id: rule.rule_id,
    reason: `routing rule "${rule.rule_id}" maps ${taskClass} to ${rule.capability_class}`,
  };
}

export interface BudgetCheck {
  readonly dimension: CostRecord['dimension'];
  readonly dimension_value: string;
  readonly limit_usd: number;
  readonly spent_usd: number;
}

/**
 * Applies cost policy. In `observe` mode it reports but never blocks; in
 * `enforce` mode a breached budget returns an error the caller must handle.
 */
export function evaluateBudget(
  policy: CostPolicy,
  check: BudgetCheck,
): Result<{ readonly within_budget: boolean; readonly utilisation: number }> {
  const utilisation = check.limit_usd <= 0 ? 1 : check.spent_usd / check.limit_usd;
  const withinBudget = check.spent_usd < check.limit_usd;

  if (policy.mode === 'observe' || withinBudget) {
    return ok({ within_budget: withinBudget, utilisation });
  }

  return {
    ok: false,
    error: lpaError('POLICY_VIOLATION', `cost budget exceeded for ${check.dimension}:${check.dimension_value}`, {
      retryable: false,
      details: {
        policy_version: policy.policy_version,
        limit_usd: check.limit_usd,
        spent_usd: check.spent_usd,
        escalation_conditions: policy.escalation_conditions,
      },
    }),
  };
}
