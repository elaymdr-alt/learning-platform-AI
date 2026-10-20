import { describe, expect, it } from 'vitest';

import { OpenAiCompatibleGateway, parseFirstJsonValue } from './openai-compatible-gateway.js';
import type { ModelRequest } from './model-gateway.js';

/**
 * Every test injects a fake `fetch`: nothing here touches the network or needs a key
 * (CLAUDE.md §4).
 */

const API_KEY = 'sk-test-secret-0123456789';

const REQUEST: ModelRequest = {
  capability_class: 'balanced',
  prompt: 'Explain a for loop.',
  prompt_version: 'p1',
  response_format: 'text',
};

function completion(content: unknown, extra: Record<string, unknown> = {}): string {
  return JSON.stringify({
    id: 'gen-1',
    model: 'cohere/north-mini-code:free',
    choices: [{ index: 0, message: { role: 'assistant', content }, finish_reason: 'stop' }],
    usage: { prompt_tokens: 12, completion_tokens: 34, cost: 0 },
    ...extra,
  });
}

interface Captured {
  url: string;
  init: RequestInit;
}

function fakeFetch(respond: () => Response | Promise<Response>): { fetchImpl: typeof fetch; calls: Captured[] } {
  const calls: Captured[] = [];
  const fetchImpl = (async (url: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(url), init: init ?? {} });
    return respond();
  }) as typeof fetch;
  return { fetchImpl, calls };
}

function gateway(fetchImpl: typeof fetch, baseUrl = 'http://localhost:20128/v1'): OpenAiCompatibleGateway {
  return new OpenAiCompatibleGateway({ baseUrl, apiKey: API_KEY, model: 'learning', fetchImpl });
}

describe('OpenAiCompatibleGateway', () => {
  it('posts a chat completion with the key and the configured model', async () => {
    const { fetchImpl, calls } = fakeFetch(() => new Response(completion('A for loop repeats.')));

    const result = await gateway(fetchImpl).invoke({ ...REQUEST, system: 'You are a tutor.', max_output_tokens: 200, temperature: 0.2 });

    expect(calls).toHaveLength(1);
    expect(calls[0]?.url).toBe('http://localhost:20128/v1/chat/completions');
    const headers = calls[0]?.init.headers as Record<string, string>;
    expect(headers['authorization']).toBe(`Bearer ${API_KEY}`);
    expect(JSON.parse(String(calls[0]?.init.body))).toEqual({
      model: 'learning',
      stream: false,
      messages: [
        { role: 'system', content: 'You are a tutor.' },
        { role: 'user', content: 'Explain a for loop.' },
      ],
      max_tokens: 200,
      temperature: 0.2,
    });
    expect(result.ok).toBe(true);
  });

  it('tolerates a trailing slash on the base URL and omits an absent system message', async () => {
    const { fetchImpl, calls } = fakeFetch(() => new Response(completion('ok')));

    await gateway(fetchImpl, 'http://localhost:20128/v1/').invoke(REQUEST);

    expect(calls[0]?.url).toBe('http://localhost:20128/v1/chat/completions');
    expect(JSON.parse(String(calls[0]?.init.body)).messages).toEqual([{ role: 'user', content: 'Explain a for loop.' }]);
  });

  it('maps the answer, the serving model, tokens and a reported cost', async () => {
    const { fetchImpl } = fakeFetch(() => new Response(completion('  A for loop repeats.  ')));

    const result = await gateway(fetchImpl).invoke(REQUEST);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toMatchObject({
      text: 'A for loop repeats.',
      provider: 'openai-compatible',
      model: 'cohere/north-mini-code:free',
      input_tokens: 12,
      output_tokens: 34,
      cost_usd: 0,
      degraded: false,
    });
  });

  it('records an unknown price as null rather than inventing zero', async () => {
    const body = JSON.stringify({ choices: [{ message: { content: 'hi there' } }] });
    const { fetchImpl } = fakeFetch(() => new Response(body));

    const result = await gateway(fetchImpl).invoke(REQUEST);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.cost_usd).toBeNull();
    expect(result.value.model).toBe('learning');
    expect(result.value.input_tokens).toBe(Math.ceil(REQUEST.prompt.length / 4));
  });

  it('reads past the trailing `data: [DONE]` line that 9router appends', async () => {
    const { fetchImpl } = fakeFetch(() => new Response(`\n  \n${completion('answer')}\n\ndata: [DONE]\n\n`));

    const result = await gateway(fetchImpl).invoke(REQUEST);

    expect(result.ok && result.value.text).toBe('answer');
  });

  it('asks for JSON in the system message when a JSON response is requested', async () => {
    const { fetchImpl, calls } = fakeFetch(() => new Response(completion('{"a":1}')));

    await gateway(fetchImpl).invoke({ ...REQUEST, response_format: 'json', system: 'Grade the answer.' });

    const system = JSON.parse(String(calls[0]?.init.body)).messages[0].content as string;
    expect(system).toContain('Grade the answer.');
    expect(system).toContain('single valid JSON object');
  });

  it('classifies HTTP 429 as a retryable RATE_LIMITED error', async () => {
    const { fetchImpl } = fakeFetch(() => new Response(JSON.stringify({ error: { message: 'slow down' } }), { status: 429 }));

    const result = await gateway(fetchImpl).invoke(REQUEST);

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe('RATE_LIMITED');
    expect(result.error.retryable).toBe(true);
    expect(result.error.message).toContain('slow down');
  });

  it('classifies a rejected key as a non-retryable PROVIDER_FAILURE', async () => {
    const { fetchImpl } = fakeFetch(() => new Response('{"error":"bad key"}', { status: 401 }));

    const result = await gateway(fetchImpl).invoke(REQUEST);

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe('PROVIDER_FAILURE');
    expect(result.error.retryable).toBe(false);
  });

  it('treats a 5xx as retryable and another 4xx as not', async () => {
    const server = await gateway(fakeFetch(() => new Response('oops', { status: 502 })).fetchImpl).invoke(REQUEST);
    const client = await gateway(fakeFetch(() => new Response('nope', { status: 400 })).fetchImpl).invoke(REQUEST);

    expect(!server.ok && server.error.retryable).toBe(true);
    expect(!client.ok && client.error.retryable).toBe(false);
  });

  it('turns a network failure into PROVIDER_FAILURE instead of throwing', async () => {
    const { fetchImpl } = fakeFetch(() => {
      throw new TypeError('fetch failed');
    });

    const result = await gateway(fetchImpl).invoke(REQUEST);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe('PROVIDER_FAILURE');
      expect(result.error.message).toContain('fetch failed');
    }
  });

  it('turns an aborted request into a TIMEOUT', async () => {
    const { fetchImpl } = fakeFetch(() => {
      throw new DOMException('timed out', 'TimeoutError');
    });

    const result = await gateway(fetchImpl).invoke(REQUEST);

    expect(!result.ok && result.error.code).toBe('TIMEOUT');
  });

  it.each([
    ['a body that is not JSON', 'upstream exploded'],
    ['a completion with no choices', JSON.stringify({ choices: [] })],
    ['a completion with null content', completion(null)],
    ['a completion with blank content', completion('   ')],
  ])('returns an error, never a made-up reply, for %s', async (_label, body) => {
    const { fetchImpl } = fakeFetch(() => new Response(body));

    const result = await gateway(fetchImpl).invoke(REQUEST);

    expect(result.ok).toBe(false);
  });

  it('never puts the API key into an error message', async () => {
    const failures = [
      await gateway(fakeFetch(() => new Response(`echo ${API_KEY}`, { status: 500 })).fetchImpl).invoke(REQUEST),
      await gateway(
        fakeFetch(() => {
          throw new Error('connect ECONNREFUSED');
        }).fetchImpl,
      ).invoke(REQUEST),
      await gateway(fakeFetch(() => new Response('{"error":"bad key"}', { status: 401 })).fetchImpl).invoke(REQUEST),
    ];

    for (const failure of failures) {
      expect(failure.ok).toBe(false);
      if (!failure.ok) expect(JSON.stringify(failure.error)).not.toContain(API_KEY);
    }
  });

  it('serves chat classes only: no embeddings and no `no_model`', () => {
    const { fetchImpl } = fakeFetch(() => new Response(''));

    expect(gateway(fetchImpl).capability_classes).toEqual(['economy', 'balanced', 'reasoning']);
  });
});

describe('parseFirstJsonValue', () => {
  it('parses a plain JSON body', () => {
    expect(parseFirstJsonValue('{"a":1}')).toEqual({ a: 1 });
  });

  it('ignores trailing text and braces inside strings', () => {
    expect(parseFirstJsonValue('{"a":"}{","b":[1,2]}\ndata: [DONE]')).toEqual({ a: '}{', b: [1, 2] });
  });

  it('ignores leading noise', () => {
    expect(parseFirstJsonValue('data: {"a":1}')).toEqual({ a: 1 });
  });

  it('returns undefined when there is no complete JSON value', () => {
    expect(parseFirstJsonValue('no json here')).toBeUndefined();
    expect(parseFirstJsonValue('{"a":')).toBeUndefined();
  });
});
