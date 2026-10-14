import { ProviderRegistry, StubModelGateway, type ModelGateway, type ModelRequest } from '@lpa/agent-runtime';
import { describe, expect, it } from 'vitest';

import { MentorService, type MentorInput } from './mentor.js';

const INPUT: MentorInput = {
  learnerId: 'lrn_1',
  prompt: 'What is a list?',
  expectedAnswer: 'an ordered collection',
  response: 'a number',
  material: { explanation: 'Lists are ordered.', key_points: ['Lists keep order'], misconception_hint: 'Think order.' },
};

function registryWith(gateway: ModelGateway, name = 'free'): ProviderRegistry {
  const registry = new ProviderRegistry();
  registry.register(name, { capability_classes: ['balanced'], gateway, approval: 'approved' });
  return registry;
}

function fakeGateway(reply: string | 'fail', seen: ModelRequest[] = []): ModelGateway {
  return {
    provider: 'free',
    capability_classes: ['balanced'],
    async invoke(request) {
      seen.push(request);
      if (reply === 'fail') return { ok: false, error: { code: 'PROVIDER_FAILURE', message: 'x', retryable: true } as never };
      return {
        ok: true,
        value: { text: reply, provider: 'free', model: 'm', input_tokens: 1, output_tokens: 1, latency_ms: 1, cost_usd: null, degraded: false },
      };
    },
  };
}

describe('MentorService', () => {
  it('uses the model when a real provider answers', async () => {
    const seen: ModelRequest[] = [];
    const result = await new MentorService({ models: registryWith(fakeGateway('Because order matters.', seen)) }).explain(INPUT);
    expect(result).toMatchObject({ ok: true, value: { source: 'model', text: 'Because order matters.' } });
    expect(seen[0]?.prompt).toContain('<material>');
    expect(seen[0]?.prompt).not.toContain('lrn_1');
  });

  it('falls back to authored material when the model fails', async () => {
    const result = await new MentorService({ models: registryWith(fakeGateway('fail')) }).explain(INPUT);
    expect(result).toMatchObject({ ok: true, value: { source: 'deterministic', degraded: true } });
  });

  it('never calls a stub-only registry', async () => {
    const result = await new MentorService({ models: registryWith(new StubModelGateway(), 'stub') }).explain(INPUT);
    expect(result).toMatchObject({ ok: true, value: { source: 'deterministic', degraded: false } });
  });

  it('truncates the learner answer', async () => {
    const seen: ModelRequest[] = [];
    await new MentorService({ models: registryWith(fakeGateway('ok', seen)) }).explain({ ...INPUT, response: 'x'.repeat(900) });
    expect(seen[0]?.prompt).not.toContain('x'.repeat(501));
  });

  it('rate limits after 20 calls an hour', async () => {
    const mentor = new MentorService({ models: new ProviderRegistry(), now: () => 1_000 });
    for (let index = 0; index < 20; index += 1) expect((await mentor.explain(INPUT)).ok).toBe(true);
    const blocked = await mentor.explain(INPUT);
    expect(blocked).toMatchObject({ ok: false, error: { code: 'RATE_LIMITED' } });
  });
});
