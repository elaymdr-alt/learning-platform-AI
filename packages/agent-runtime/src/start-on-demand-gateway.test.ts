import { lpaError, ok } from '@lpa/shared-kernel';
import { describe, expect, it } from 'vitest';

import type { ModelGateway, ModelRequest, ModelResponse } from './model-gateway.js';
import { StartOnDemandGateway } from './start-on-demand-gateway.js';

const request = { prompt: 'x', capability_class: 'economy' } as unknown as ModelRequest;
const response = { text: 'ok', provider: 'p', model: 'm', input_tokens: 1, output_tokens: 1, latency_ms: 1, cost_usd: null, degraded: false } as ModelResponse;

function flaky(failures: string[]): ModelGateway & { calls: number } {
  const g = {
    calls: 0,
    provider: 'p',
    capability_classes: ['economy'] as const,
    invoke: async () => {
      const message = failures[g.calls];
      g.calls += 1;
      return message === undefined ? ok(response) : { ok: false as const, error: lpaError('PROVIDER_FAILURE', message) };
    },
  };
  return g;
}

describe('StartOnDemandGateway', () => {
  it('starts the server when it is unreachable and retries once', async () => {
    const inner = flaky(['p request failed: fetch failed']);
    let started = 0;
    const result = await new StartOnDemandGateway(inner, async () => ++started > 0).invoke(request);
    expect(result.ok).toBe(true);
    expect(started).toBe(1);
    expect(inner.calls).toBe(2);
  });

  it('does not start anything for other failures', async () => {
    const inner = flaky(['p rejected the API key (HTTP 401)']);
    let started = 0;
    const result = await new StartOnDemandGateway(inner, async () => ++started > 0).invoke(request);
    expect(result.ok).toBe(false);
    expect(started).toBe(0);
  });

  it('returns the original error when the server cannot be started', async () => {
    const result = await new StartOnDemandGateway(flaky(['p request failed: fetch failed']), async () => false).invoke(request);
    expect(result.ok).toBe(false);
  });
});
