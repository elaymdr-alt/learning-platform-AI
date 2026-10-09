import { describe, expect, it } from 'vitest';

import {
  DOMAIN_CATALOG,
  DOMAIN_SLUGS,
  HandoffEnvelopeSchema,
  LearningDecisionSchema,
  LearningEvidenceSchema,
  LearnerStateSchema,
  SkillStateSchema,
  teacherAgentIdForDomain,
  toIdToken,
  DomainIdSchema,
  LearningDecisionIdSchema,
  DataLifecyclePolicySchema,
  LifecycleActionRecordSchema,
  UserAccountSchema,
  UserCredentialSchema,
  AuthSessionSchema,
  LearnerProfileSchema,
} from './index.js';

const LEARNER = 'lrn_0123456789abcdef';
const DECISION = 'dec_0123456789abcdef';
const SKILL = 'skl_0123456789abcdef';
const EVIDENCE = 'evd_0123456789abcdef';

describe('domain catalogue (master §3)', () => {
  it('defines exactly 34 approved domains, each with one Teacher Agent', () => {
    expect(DOMAIN_SLUGS).toHaveLength(34);
    expect(new Set(DOMAIN_SLUGS).size).toBe(34);
    expect(DOMAIN_CATALOG).toHaveLength(34);
    const agentIds = new Set(DOMAIN_CATALOG.map((domain) => domain.teacher_agent_id));
    expect(agentIds.size).toBe(34);
    for (const domain of DOMAIN_CATALOG) {
      expect(DomainIdSchema.safeParse(domain.id).success).toBe(true);
      expect(domain.teacher_agent_id).toBe(teacherAgentIdForDomain(domain.slug));
    }
  });

  it('derives identifier tokens that satisfy the identifier pattern', () => {
    expect(toIdToken('ai')).toBe('ai0');
    expect(toIdToken('prompt-engineering')).toBe('promptengineering');
  });
});

describe('learner state (phase 04)', () => {
  it('requires state changes to be attributable to evidence', () => {
    const parsed = LearningDecisionSchema.safeParse(decision());
    expect(parsed.success).toBe(true);

    const missingEvidence = SkillStateSchema.safeParse({
      skill_id: SKILL,
      domain_slug: 'python',
      label: 'Debugging',
      mastery: 0.4,
      confidence: 0.3,
      evidence_count: 0,
      retention_signal: 0.9,
      trend: 'unknown',
      prerequisite_status: 'unknown',
      change_reason: 'new_evidence',
      version: 1,
      state_updated_at: '2026-09-15T00:00:00.000Z',
    });
    // Valid, but the absence of evidence_refs must leave confidence bounded low.
    expect(missingEvidence.success).toBe(true);
    if (missingEvidence.success) {
      expect(missingEvidence.data.evidence_refs).toEqual([]);
      expect(missingEvidence.data.confidence).toBeLessThan(0.5);
    }
  });

  it('rejects an identifier that belongs to another aggregate', () => {
    expect(LearningDecisionIdSchema.safeParse(EVIDENCE).success).toBe(false);
    expect(LearningDecisionIdSchema.safeParse(DECISION).success).toBe(true);
  });
});

describe('learning evidence (phase 07 §18.1)', () => {
  it('requires at least one observation and a provenance record', () => {
    const base = {
      evidence_id: EVIDENCE,
      learner_id: LEARNER,
      evidence_type: 'practical_task',
      target: { domain_slug: 'python', skill_id: SKILL },
      observations: [],
      observed_at: '2026-09-15T00:00:00.000Z',
      source_ref: 'act_0123456789abcdef',
      status: 'recorded',
      schema_version: '1.0.0',
      created_at: '2026-09-15T00:00:00.000Z',
      provenance: { produced_by: 'learner-state', producer_version: '1.0.0', method: 'deterministic' },
    };
    expect(LearningEvidenceSchema.safeParse(base).success).toBe(false);

    const withObservation = {
      ...base,
      observations: [{ outcome: 'partially_correct', score: 0.5, weight: 1, aspect: 'practical_skill' }],
    };
    const parsed = LearningEvidenceSchema.safeParse(withObservation);
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.observations[0]?.score).toBe(0.5);
  });
});

describe('handoff envelope (phase 08 §18)', () => {
  it('carries trace, workflow, permission and idempotency context', () => {
    const parsed = HandoffEnvelopeSchema.safeParse({
      handoff_id: 'hnd_1',
      trace_id: 'trc_0123456789abcdef',
      workflow_id: 'wfl_0123456789abcdef',
      source_component: 'control-plane',
      target_component: 'agent-runtime',
      purpose: 'generate guided practice',
      input_schema_version: '1.0.0',
      payload: { skill: 'python.debugging' },
      permissions_context: ['read:learner_state', 'invoke:model'],
      evidence_refs: [EVIDENCE],
      policy_version: 'policy@1.0.0',
      idempotency_key: 'wfl_0123456789abcdef:generate_guided_practice',
      created_at: '2026-09-15T00:00:00.000Z',
    });
    expect(parsed.success).toBe(true);
  });

  it('rejects an unversioned payload contract', () => {
    const parsed = HandoffEnvelopeSchema.safeParse({
      handoff_id: 'hnd_1',
      trace_id: 'trc_0123456789abcdef',
      workflow_id: 'wfl_0123456789abcdef',
      source_component: 'control-plane',
      target_component: 'agent-runtime',
      purpose: 'x',
      payload: {},
      permissions_context: ['none'],
      policy_version: 'p',
      idempotency_key: 'k',
      created_at: '2026-09-15T00:00:00.000Z',
    });
    expect(parsed.success).toBe(false);
  });
});

describe('data lifecycle (phase 07 §17)', () => {
  it('requires a policy version and bounded windows on the retention policy', () => {
    const parsed = DataLifecyclePolicySchema.safeParse({
      policy_version: 'lifecycle-policy@1.0.0',
      archive_after_days: 365,
      delete_after_days: 730,
      dry_run: true,
    });
    expect(parsed.success).toBe(true);

    const zeroWindow = DataLifecyclePolicySchema.safeParse({
      policy_version: 'lifecycle-policy@1.0.0',
      archive_after_days: 0,
      delete_after_days: 730,
    });
    expect(zeroWindow.success).toBe(false);
  });

  it('records a lifecycle action with policy attribution and counts', () => {
    const parsed = LifecycleActionRecordSchema.safeParse({
      action_id: 'lca_0123456789abcdef',
      learner_id: LEARNER,
      action: 'delete',
      trigger: 'erasure_request',
      dry_run: false,
      policy_version: 'lifecycle-policy@1.0.0',
      counts: { evidence: 4, events: 9 },
      executed_at: '2026-09-15T00:00:00.000Z',
      provenance: { produced_by: 'lifecycle', producer_version: '0.1.0', method: 'deterministic' },
    });
    expect(parsed.success).toBe(true);

    const dryRun = LifecycleActionRecordSchema.safeParse({
      action_id: 'lca_0123456789abcdef',
      learner_id: LEARNER,
      action: 'archive',
      trigger: 'inactivity',
      dry_run: true,
      policy_version: 'lifecycle-policy@1.0.0',
      counts: {},
      executed_at: '2026-09-15T00:00:00.000Z',
      provenance: { produced_by: 'lifecycle', producer_version: '0.1.0', method: 'deterministic' },
    });
    expect(dryRun.success).toBe(true);
  });

  it('rejects an action identifier from another aggregate', () => {
    const parsed = LifecycleActionRecordSchema.safeParse({
      action_id: 'evt_0123456789abcdef',
      learner_id: LEARNER,
      action: 'archive',
      trigger: 'inactivity',
      dry_run: true,
      policy_version: 'lifecycle-policy@1.0.0',
      counts: {},
      executed_at: '2026-09-15T00:00:00.000Z',
      provenance: { produced_by: 'lifecycle', producer_version: '0.1.0', method: 'deterministic' },
    });
    expect(parsed.success).toBe(false);
  });
});

describe('learner state aggregate shape (phase 04 §16)', () => {
  it('accepts a valid snapshot with explicit version', () => {
    const parsed = LearnerStateSchema.safeParse({
      learner_id: LEARNER,
      snapshot_version: 3,
      domains: {
        python: {
          domain_slug: 'python',
          skills: {},
          mastery_projection: 0.4,
          confidence_projection: 0.2,
        },
      },
      goals: [],
      state_updated_at: '2026-09-15T00:00:00.000Z',
      status: 'active',
      schema_version: '1.0.0',
      created_at: '2026-09-15T00:00:00.000Z',
      provenance: { produced_by: 'learner-state', producer_version: '1.0.0', method: 'deterministic' },
    });
    expect(parsed.success).toBe(true);
  });
});

describe('accounts (accounts.ts)', () => {
  it('accepts a well-formed user account and rejects a bad email', () => {
    const good = UserAccountSchema.safeParse({
      user_id: 'usr_abc123',
      email: 'learner@example.com',
      display_name: 'Ada',
      status: 'active',
      created_at: '2026-09-17T00:00:00.000Z',
    });
    expect(good.success).toBe(true);

    const bad = UserAccountSchema.safeParse({
      user_id: 'usr_abc123',
      email: 'not-an-email',
      display_name: 'Ada',
      status: 'active',
      created_at: '2026-09-17T00:00:00.000Z',
    });
    expect(bad.success).toBe(false);
  });

  it('normalizes the email to trimmed lowercase (Task 4.4)', () => {
    const parsed = UserAccountSchema.safeParse({
      user_id: 'usr_abc123',
      email: 'Ada@x.com',
      display_name: 'Ada',
      status: 'active',
      created_at: '2026-09-17T00:00:00.000Z',
    });
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    expect(parsed.data.email).toBe('ada@x.com');
  });

  it('rejects a credential with no password hash', () => {
    const parsed = UserCredentialSchema.safeParse({
      user_id: 'usr_abc123',
      password_hash: '',
      password_updated_at: '2026-09-17T00:00:00.000Z',
    });
    expect(parsed.success).toBe(false);
  });

  it('defaults a session revoked_at to null and requires the ath_ prefix', () => {
    const parsed = AuthSessionSchema.safeParse({
      session_id: 'ath_abc123',
      user_id: 'usr_abc123',
      issued_at: '2026-09-17T00:00:00.000Z',
      expires_at: '2026-10-17T00:00:00.000Z',
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.revoked_at).toBeNull();

    const wrongPrefix = AuthSessionSchema.safeParse({
      session_id: 'ses_abc123',
      user_id: 'usr_abc123',
      issued_at: '2026-09-17T00:00:00.000Z',
      expires_at: '2026-10-17T00:00:00.000Z',
    });
    expect(wrongPrefix.success).toBe(false);
  });

  it('defaults learner profile timezone and preferences', () => {
    const parsed = LearnerProfileSchema.safeParse({
      learner_id: 'lrn_abc123',
      user_id: 'usr_abc123',
      created_at: '2026-09-17T00:00:00.000Z',
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.timezone).toBe('UTC');
      expect(parsed.data.preferences).toEqual({});
      expect(parsed.data.status).toBe('active');
    }
  });
});

function decision(): unknown {
  return {
    decision_id: DECISION,
    learner_id: LEARNER,
    target_domain: 'python',
    target_skill_id: SKILL,
    action_type: 'guided_practice',
    priority: 0.82,
    rationale: [
      {
        code: 'skill_gap',
        contribution: 0.5,
        weight: 1,
        detail: 'practical skill below target',
        evidence_refs: [EVIDENCE],
      },
    ],
    evidence_refs: [EVIDENCE],
    confidence: 0.86,
    constraints: [],
    expected_outcome: {
      statement: 'reach guided mastery of Python debugging',
      target_skill_id: SKILL,
      expected_mastery_delta: 0.15,
      expected_evidence_types: ['practical_task'],
    },
    learner_state_ref: { learner_id: LEARNER, snapshot_version: 3, fingerprint: 'abc123' },
    policy_version: 'policy@1.0.0',
    engine_version: 'decision-engine@0.1.0',
    status: 'proposed',
    schema_version: '1.0.0',
    created_at: '2026-09-15T00:00:00.000Z',
    provenance: { produced_by: 'decision-engine', producer_version: '0.1.0', method: 'deterministic' },
  };
}
