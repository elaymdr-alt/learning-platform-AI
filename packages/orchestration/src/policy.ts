import type { CostPolicy, DomainSlug, PermissionScope, WorkflowName } from '@lpa/contracts';
import { DOMAIN_CATALOG } from '@lpa/contracts';
import { lpaError, ok, type Result } from '@lpa/shared-kernel';

/**
 * Policy boundary — master §12/§13, phase 06 §16.
 *
 * The orchestrator enforces policy *before* work is delegated. Policy is
 * versioned (master §23) so a decision can always be explained against the rules
 * that were in force at the time.
 */

export interface PolicyConfig {
  readonly policy_version: string;
  readonly allowed_workflows: readonly WorkflowName[];
  readonly blocked_domains: readonly DomainSlug[];
  readonly max_concurrent_workflows_per_learner: number;
  readonly max_agent_retries: number;
  readonly require_evidence_for_completion: boolean;
  /** Cost policy is consulted, never re-implemented, here (phase 09 §19). */
  readonly cost_policy?: CostPolicy;
}

export const DEFAULT_POLICY: PolicyConfig = {
  policy_version: 'platform-policy@1.0.0',
  allowed_workflows: [
    'assess_learner',
    'diagnose_learner',
    'plan_learning',
    'run_learning_activity',
    'capture_evidence',
    'update_learner_state',
    'decide_next_action',
    'evaluate_decision_outcome',
    'retention_scan',
    'evaluation_run',
    'data_lifecycle_scan',
  ],
  blocked_domains: [],
  max_concurrent_workflows_per_learner: 3,
  max_agent_retries: 2,
  require_evidence_for_completion: true,
};

export interface PolicyEngine {
  readonly policy_version: string;
  canStartWorkflow(name: WorkflowName, activeForLearner: number): Result<void>;
  canTargetDomain(slug: DomainSlug): Result<void>;
  canInvokeAgent(agentId: string, requested: readonly PermissionScope[], granted: readonly PermissionScope[]): Result<void>;
}

export function createPolicyEngine(config: PolicyConfig = DEFAULT_POLICY): PolicyEngine {
  return {
    policy_version: config.policy_version,

    canStartWorkflow(name, activeForLearner) {
      if (!config.allowed_workflows.includes(name)) {
        return {
          ok: false,
          error: lpaError('POLICY_VIOLATION', `workflow "${name}" is not permitted by ${config.policy_version}`, {
            retryable: false,
          }),
        };
      }
      if (activeForLearner >= config.max_concurrent_workflows_per_learner) {
        return {
          ok: false,
          error: lpaError('POLICY_VIOLATION', 'learner has reached the concurrent workflow limit', {
            retryable: true,
            details: { limit: config.max_concurrent_workflows_per_learner },
          }),
        };
      }
      return ok(undefined);
    },

    canTargetDomain(slug) {
      if (config.blocked_domains.includes(slug)) {
        return {
          ok: false,
          error: lpaError('POLICY_VIOLATION', `domain "${slug}" is blocked by ${config.policy_version}`, {
            retryable: false,
          }),
        };
      }
      return ok(undefined);
    },

    canInvokeAgent(agentId, requested, granted) {
      const widened = requested.filter((permission) => !granted.includes(permission));
      if (widened.length > 0) {
        return {
          ok: false,
          error: lpaError('UNAUTHORIZED', `agent ${agentId} requested permissions it does not hold`, {
            retryable: false,
            details: { widened },
          }),
        };
      }
      return ok(undefined);
    },
  };
}

/**
 * Domain router — master §4.2.
 *
 * One Teacher Agent per domain, resolved from the approved catalogue rather than
 * from configuration, so routing cannot drift from the architecture baseline.
 */
export interface DomainRoute {
  readonly domain_slug: DomainSlug;
  readonly teacher_agent_id: string;
}

export function routeDomain(slug: DomainSlug): Result<DomainRoute> {
  const domain = DOMAIN_CATALOG.find((candidate) => candidate.slug === slug);
  if (domain === undefined) {
    return {
      ok: false,
      error: lpaError('NOT_FOUND', `no Teacher Agent owns domain "${slug}"`, { retryable: false }),
    };
  }
  return ok({ domain_slug: domain.slug, teacher_agent_id: domain.teacher_agent_id });
}
