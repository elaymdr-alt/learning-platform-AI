import { describe, expect, it } from 'vitest';
import { isErr } from '@lpa/shared-kernel';

import { DEFAULT_MODEL_PROVIDER, loadConfig, redactConfig } from './config.js';
import { TECHNOLOGY_DECISIONS, deferredDependencies, technologyDecision } from './technology-decisions.js';

describe('platform configuration (phase 12 §16)', () => {
  it('defaults to a fully local, zero-cost configuration', () => {
    const config = loadConfig({});
    expect(config.ok).toBe(true);
    if (!config.ok) return;
    expect(config.value.persistence_adapter).toBe('memory');
    expect(config.value.model_provider).toBe(DEFAULT_MODEL_PROVIDER);
    expect(config.value.cost_policy_mode).toBe('observe');
  });

  it('rejects a production deployment on the in-memory adapter', () => {
    const config = loadConfig({ LPA_ENV: 'production' });
    expect(isErr(config)).toBe(true);
    if (isErr(config)) expect(String(config.error.details?.['violations'])).toMatch(/in-memory/);
  });

  it('requires a connection string for a real persistence adapter', () => {
    expect(isErr(loadConfig({ LPA_PERSISTENCE_ADAPTER: 'postgres' }))).toBe(true);
    expect(
      loadConfig({
        LPA_ENV: 'production',
        LPA_PERSISTENCE_ADAPTER: 'postgres',
        DATABASE_URL: 'postgres://lpa:lpa@localhost:5432/lpa',
      }).ok,
    ).toBe(true);
  });

  it('requires a budget before cost policy can be enforced', () => {
    expect(isErr(loadConfig({ LPA_COST_POLICY_MODE: 'enforce' }))).toBe(true);
    expect(loadConfig({ LPA_COST_POLICY_MODE: 'enforce', LPA_MONTHLY_BUDGET_USD: '20' }).ok).toBe(true);
  });

  it('requires a key before a non-default model provider can be used', () => {
    expect(isErr(loadConfig({ LPA_MODEL_PROVIDER: 'some-vendor' }))).toBe(true);
    expect(
      loadConfig({
        LPA_MODEL_PROVIDER: 'some-vendor',
        LPA_MODEL_API_KEY: 'k',
        LPA_MODEL_BASE_URL: 'http://localhost:20128/v1',
        LPA_MODEL_NAME: 'learning',
      }).ok,
    ).toBe(true);
  });

  it('keeps the legacy x-learner-id bypass off by default and allows it only in local', () => {
    const local = loadConfig({});
    expect(local.ok && local.value.allow_legacy_header).toBeFalsy();
    expect(loadConfig({ LPA_ALLOW_LEGACY_HEADER: 'true' }).ok).toBe(true);
    for (const env of ['development', 'staging', 'production']) {
      const result = loadConfig({
        LPA_ENV: env,
        LPA_ALLOW_LEGACY_HEADER: 'true',
        LPA_PERSISTENCE_ADAPTER: 'postgres',
        DATABASE_URL: 'postgres://lpa:lpa@localhost:5432/lpa',
      });
      expect(isErr(result)).toBe(true);
      if (isErr(result)) expect(String(result.error.details?.['violations'])).toMatch(/legacy x-learner-id/);
    }
  });

  it('rejects malformed values without throwing', () => {
    expect(isErr(loadConfig({ LPA_API_PORT: 'not-a-port' }))).toBe(true);
    expect(isErr(loadConfig({ LPA_ENV: 'somewhere' }))).toBe(true);
  });

  it('defaults the data lifecycle to a conservative dry-run policy', () => {
    const config = loadConfig({});
    expect(config.ok).toBe(true);
    if (!config.ok) return;
    expect(config.value.lifecycle_archive_after_days).toBe(365);
    expect(config.value.lifecycle_delete_after_days).toBe(730);
    expect(config.value.lifecycle_dry_run).toBe(true);
  });

  it('refuses a deletion window that does not exceed the archival window', () => {
    const config = loadConfig({
      LPA_LIFECYCLE_ARCHIVE_AFTER_DAYS: '400',
      LPA_LIFECYCLE_DELETE_AFTER_DAYS: '400',
    });
    expect(isErr(config)).toBe(true);
    if (isErr(config)) expect(String(config.error.details?.['violations'])).toMatch(/LIFECYCLE/);
  });

  it('reads LPA_APPROVALS_FILE when present', () => {
    const config = loadConfig({ LPA_APPROVALS_FILE: './config/approvals.json' });
    expect(config.ok).toBe(true);
    if (config.ok) expect(config.value.approvals_file).toBe('./config/approvals.json');
  });

  it('leaves approvals_file undefined when not set', () => {
    const config = loadConfig({});
    expect(config.ok).toBe(true);
    if (config.ok) expect(config.value.approvals_file).toBeUndefined();
  });

  it('never logs secrets', () => {
    const config = loadConfig({
      LPA_PERSISTENCE_ADAPTER: 'postgres',
      DATABASE_URL: 'postgres://user:pass@host/db',
      LPA_MODEL_PROVIDER: 'some-vendor',
      LPA_MODEL_API_KEY: 'super-secret',
      LPA_MODEL_BASE_URL: 'http://localhost:20128/v1',
      LPA_MODEL_NAME: 'learning',
    });
    if (!config.ok) throw new Error('config failed');
    const redacted = redactConfig(config.value);
    expect(JSON.stringify(redacted)).not.toContain('super-secret');
    expect(JSON.stringify(redacted)).not.toContain('user:pass');
  });
});

describe('technology decisions (phase 09 §18)', () => {
  it('records every decision with the full phase 09 contract', () => {
    for (const decision of TECHNOLOGY_DECISIONS) {
      expect(decision.decision_id).toMatch(/^prv_/);
      expect(decision.functional_reason.length).toBeGreaterThan(10);
      expect(decision.alternatives_considered.length).toBeGreaterThan(1);
      expect(decision.migration_path.length).toBeGreaterThan(10);
      expect(decision.lock_in_considerations.length).toBeGreaterThan(10);
    }
  });

  it('approves zero-cost choices plus the explicitly approved infra cost, and keeps the rest deferred', () => {
    const approved = TECHNOLOGY_DECISIONS.filter((decision) => decision.cost_approval_status === 'approved');
    expect(approved.map((decision) => decision.decision_id)).toEqual([
      'prv_language-runtime',
      'prv_schema-validation',
      'prv_persistence-postgres',
      'prv_model-provider',
      'prv_speech-synthesis',
    ]);
    expect(deferredDependencies().length).toBeGreaterThanOrEqual(3);
  });

  it('records the model provider as an OpenAI-compatible endpoint, not a vendor SDK (master §P10)', () => {
    const modelDecision = technologyDecision('prv_model-provider');
    expect(modelDecision?.decision_status).toBe('approved');
    expect(modelDecision?.cost_approval_status).toBe('approved');
    expect(modelDecision?.interface_abstraction).toBe('@lpa/agent-runtime ModelGateway');
  });

  it('requires an endpoint and a model name before any non-stub provider can boot', () => {
    const base = { LPA_MODEL_PROVIDER: 'openai-compatible', LPA_MODEL_API_KEY: 'k' };
    const bare = loadConfig(base);
    expect(isErr(bare)).toBe(true);
    if (isErr(bare)) {
      const violations = String(bare.error.details?.['violations']);
      expect(violations).toMatch(/LPA_MODEL_BASE_URL/);
      expect(violations).toMatch(/LPA_MODEL_NAME/);
    }
    expect(loadConfig({ ...base, LPA_MODEL_BASE_URL: 'http://localhost:20128/v1', LPA_MODEL_NAME: 'learning' }).ok).toBe(true);
  });

  it('treats a blank endpoint or model name as not provided', () => {
    const config = loadConfig({ LPA_MODEL_BASE_URL: '', LPA_MODEL_NAME: '  ' });
    expect(config.ok).toBe(true);
    if (config.ok) {
      expect(config.value.model_base_url).toBeUndefined();
      expect(config.value.model_name).toBeUndefined();
    }
  });

  it('rejects a malformed endpoint URL without throwing', () => {
    expect(isErr(loadConfig({ LPA_MODEL_BASE_URL: 'not a url' }))).toBe(true);
  });
});
