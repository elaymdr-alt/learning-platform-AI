import { lpaError, ok } from '@lpa/shared-kernel';
import { describe, expect, it } from 'vitest';

import { FallbackModelGateway } from './fallback-model-gateway.js';
import type { ModelGateway, ModelRequest, ModelResponse } from './model-gateway.js';

const request = { prompt: 'سلام', capability_class: 'economy' } as unknown as ModelRequest;
const response = (model: string): ModelResponse => ({ text: model, provider: 'p', model, input_tokens: 1, output_tokens: 1, latency_ms: 1, cost_usd: null, degraded: false });
const gateway = (model: string, works: boolean, calls: string[]): ModelGateway => ({
  provider: 'p',
  capability_classes: ['economy'],
  invoke: async () => {
    calls.push(model);
    return works ? ok(response(model)) : { ok: false, error: lpaError('RATE_LIMITED', `${model} limited`) };
  },
});

describe('FallbackModelGateway', () => {
  it('uses the first model while it works and never calls the rest', async () => {
    const calls: string[] = [];
    const result = await new FallbackModelGateway([gateway('a', true, calls), gateway('b', true, calls)]).invoke(request);
    expect(result.ok && result.value.model).toBe('a');
    expect(calls).toEqual(['a']);
  });

  it('switches to the next model when one fails', async () => {
    const calls: string[] = [];
    const result = await new FallbackModelGateway([gateway('a', false, calls), gateway('b', false, calls), gateway('c', true, calls)]).invoke(request);
    expect(result.ok && result.value.model).toBe('c');
    expect(calls).toEqual(['a', 'b', 'c']);
  });

  it('returns the last error when every model fails', async () => {
    const calls: string[] = [];
    const result = await new FallbackModelGateway([gateway('a', false, calls), gateway('b', false, calls)]).invoke(request);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.message).toContain('b limited');
  });
});
