import { lpaError } from '@lpa/shared-kernel';
import { describe, expect, it } from 'vitest';

import { createProviderRegistry } from './provider-registry-factory.js';

const APPROVED = { ok: true, value: {} } as const;
const REFUSED = { ok: false, error: lpaError('NOT_IMPLEMENTED', 'no approval artefact (ADR-0006)', { retryable: false }) } as const;

const REAL = {
  provider: 'openai-compatible',
  baseUrl: 'http://localhost:20128/v1',
  apiKey: 'k',
  modelName: 'learning',
} as const;

describe('createProviderRegistry', () => {
  it('registers only the stub by default, and it always resolves', () => {
    const registry = createProviderRegistry({
      provider: 'stub',
      baseUrl: undefined,
      apiKey: undefined,
      modelName: undefined,
      approvalVerdict: REFUSED,
    });

    expect(registry.ok).toBe(true);
    if (!registry.ok) return;
    expect(registry.value.list()).toEqual(['stub']);
    expect(registry.value.resolve('balanced').ok).toBe(true);
  });

  it('refuses a real provider without a passing approval, returning the gate error unchanged', () => {
    const registry = createProviderRegistry({ ...REAL, approvalVerdict: REFUSED });

    expect(registry.ok).toBe(false);
    if (!registry.ok) {
      expect(registry.error.code).toBe('NOT_IMPLEMENTED');
      expect(registry.error.message).toContain('ADR-0006');
    }
  });

  it('registers the approved gateway ahead of the stub', () => {
    const registry = createProviderRegistry({ ...REAL, approvalVerdict: APPROVED });

    expect(registry.ok).toBe(true);
    if (!registry.ok) return;
    expect(registry.value.list()).toEqual(['openai-compatible', 'stub']);
  });

  it('sends chat classes to the real provider and everything else to the stub', () => {
    const registry = createProviderRegistry({ ...REAL, approvalVerdict: APPROVED });
    if (!registry.ok) throw new Error('expected a registry');

    for (const chat of ['economy', 'balanced', 'reasoning'] as const) {
      expect(registry.value.resolve(chat)).toMatchObject({ ok: true, value: { name: 'openai-compatible' } });
    }
    for (const other of ['no_model', 'embedding'] as const) {
      expect(registry.value.resolve(other)).toMatchObject({ ok: true, value: { name: 'stub' } });
    }
  });

  it('fails when an approved real provider is missing its endpoint, key or model', () => {
    const registry = createProviderRegistry({ ...REAL, apiKey: undefined, approvalVerdict: APPROVED });

    expect(registry.ok).toBe(false);
    if (!registry.ok) expect(registry.error.code).toBe('VALIDATION_FAILED');
  });

  it('refuses a provider name it has no gateway for', () => {
    const registry = createProviderRegistry({ ...REAL, provider: 'mystery', approvalVerdict: APPROVED });

    expect(registry.ok).toBe(false);
    if (!registry.ok) expect(registry.error.code).toBe('NOT_IMPLEMENTED');
  });
});
