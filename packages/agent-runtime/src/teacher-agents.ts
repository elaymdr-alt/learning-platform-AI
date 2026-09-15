import { DOMAIN_CATALOG, type AgentDefinition, type DomainSlug } from '@lpa/contracts';

/**
 * Teacher Agent definitions — master §3 and §4.2.
 *
 * 34 domains → 34 Teacher Agents. Definitions are generated, not hand-written,
 * so domain ownership cannot drift from the approved catalogue: adding a domain
 * to the catalogue adds its Teacher Agent, and removing one removes it.
 *
 * Permission shape enforces the architectural rule that a Teacher Agent proposes
 * teaching but never writes canonical learner state: it may read state and
 * knowledge and invoke a model, but has no `write:evidence` permission.
 */

export const TEACHER_AGENT_VERSION = '0.1.0';

export interface TeacherAgentOptions {
  readonly createdAt: string;
  readonly tools?: readonly string[];
  readonly capabilityClass?: AgentDefinition['model_policy']['capability_class'];
}

export function buildTeacherAgentDefinitions(options: TeacherAgentOptions): readonly AgentDefinition[] {
  const tools = options.tools ?? ['retrieve_content', 'read_learner_state'];

  return DOMAIN_CATALOG.map((domain) => ({
    agent_id: domain.teacher_agent_id,
    agent_version: TEACHER_AGENT_VERSION,
    mission: `teach, question and evidence ${domain.label} within the approved domain scope`,
    domain_scope: [domain.slug],
    input_schema_version: '1.0.0',
    output_schema_version: '1.0.0',
    tools: [...tools],
    permissions: ['read:learner_state', 'read:curriculum', 'read:knowledge', 'invoke:model', 'invoke:retrieval'],
    model_policy: {
      capability_class: options.capabilityClass ?? 'balanced',
      max_output_tokens: 2048,
      temperature: 0.4,
      fallback: 'deterministic_stub',
      requires_human_approval: false,
    },
    guardrails: [
      {
        code: 'domain_scope',
        description: 'refuse to teach outside the assigned domain; escalate instead',
        enforcement: 'both',
        action: 'reject',
      },
      {
        code: 'no_state_mutation',
        description: 'produce evidence proposals only; never mutate canonical learner state',
        enforcement: 'output',
        action: 'reject',
      },
      {
        code: 'source_grounding',
        description: 'cite retrieved sources; refuse to assert unsupported facts',
        enforcement: 'output',
        action: 'escalate',
      },
    ],
    memory_policy: { scope: 'learner_domain', max_turns: 20 },
    failure_behavior: {
      on_invalid_output: 'retry',
      max_retries: 1,
      fallback_agent_id: null,
    },
    status: 'active',
    schema_version: '1.0.0',
    created_at: options.createdAt,
    provenance: {
      produced_by: 'teacher-agent-factory',
      producer_version: TEACHER_AGENT_VERSION,
      method: 'deterministic',
    },
  }));
}

export function teacherAgentIdFor(slug: DomainSlug): string {
  const domain = DOMAIN_CATALOG.find((candidate) => candidate.slug === slug);
  if (domain === undefined) throw new RangeError(`unknown domain slug: ${slug}`);
  return domain.teacher_agent_id;
}
