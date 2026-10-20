import type { ModelCapabilityClass } from '@lpa/contracts';
import { lpaError, ok, roundTo, type Result } from '@lpa/shared-kernel';

import type { ModelGateway, ModelRequest, ModelResponse } from './model-gateway.js';

/**
 * Gateway for any OpenAI-compatible `/chat/completions` endpoint (decision
 * `prv_model-provider`, ADR-0011) — in practice a local 9router whose combo
 * decides which model answers and what the fallback order is.
 *
 * Failure policy (CLAUDE.md §4): this class never invents a reply. Every
 * transport, HTTP, parse or empty-answer failure is returned as a classified
 * error so retry and cost reporting see it; whether to degrade to the
 * deterministic stub is the agent's declared `model_policy.fallback`, not a
 * decision made here. Error messages never contain the API key.
 */

export interface OpenAiCompatibleGatewayOptions {
  /** e.g. `http://localhost:20128/v1`; a trailing slash is tolerated. */
  readonly baseUrl: string;
  readonly apiKey: string;
  /** Model id, or the router's combo name. */
  readonly model: string;
  readonly provider?: string;
  readonly timeoutMs?: number;
  /** Injectable so tests never touch the network. */
  readonly fetchImpl?: typeof fetch;
}

const DEFAULT_TIMEOUT_MS = 60_000;
const JSON_ONLY_INSTRUCTION = 'Respond with a single valid JSON object and nothing else.';

export class OpenAiCompatibleGateway implements ModelGateway {
  public readonly provider: string;
  /** Chat completion only: no embeddings, and `no_model` never reaches a model. */
  public readonly capability_classes: readonly ModelCapabilityClass[] = ['economy', 'balanced', 'reasoning'];

  private readonly endpoint: string;
  private readonly apiKey: string;
  private readonly model: string;
  private readonly timeoutMs: number;
  private readonly fetchImpl: typeof fetch;

  public constructor(options: OpenAiCompatibleGatewayOptions) {
    this.provider = options.provider ?? 'openai-compatible';
    this.endpoint = `${options.baseUrl.replace(/\/+$/, '')}/chat/completions`;
    this.apiKey = options.apiKey;
    this.model = options.model;
    this.timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    this.fetchImpl = options.fetchImpl ?? fetch;
  }

  public async invoke(request: ModelRequest): Promise<Result<ModelResponse>> {
    const startedAt = performance.now();
    const system = [request.system, request.response_format === 'json' ? JSON_ONLY_INSTRUCTION : undefined]
      .filter((part): part is string => part !== undefined && part !== '')
      .join('\n\n');

    const body = {
      model: this.model,
      stream: false,
      messages: [
        ...(system === '' ? [] : [{ role: 'system', content: system }]),
        { role: 'user', content: request.prompt },
      ],
      ...(request.max_output_tokens === undefined ? {} : { max_tokens: request.max_output_tokens }),
      ...(request.temperature === undefined ? {} : { temperature: request.temperature }),
    };

    let response: Response;
    let raw: string;
    try {
      response = await this.fetchImpl(this.endpoint, {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${this.apiKey}` },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(this.timeoutMs),
      });
      raw = await response.text();
    } catch (cause) {
      const timedOut = cause instanceof Error && (cause.name === 'TimeoutError' || cause.name === 'AbortError');
      return {
        ok: false,
        error: lpaError(
          timedOut ? 'TIMEOUT' : 'PROVIDER_FAILURE',
          timedOut
            ? `${this.provider} did not answer within ${this.timeoutMs} ms`
            : `${this.provider} request failed: ${cause instanceof Error ? cause.message : String(cause)}`,
        ),
      };
    }

    if (!response.ok) return { ok: false, error: this.httpError(response.status, raw) };

    const payload = parseFirstJsonValue(raw);
    if (payload === undefined) {
      return { ok: false, error: lpaError('PROVIDER_FAILURE', `${this.provider} returned a body that is not JSON`) };
    }

    const parsed = readCompletion(payload);
    if (parsed === undefined) {
      return {
        ok: false,
        error: lpaError('PROVIDER_FAILURE', `${this.provider} returned no assistant text`, { retryable: true }),
      };
    }

    const inputEstimate = Math.ceil(request.prompt.length / 4);
    return ok({
      text: parsed.text,
      provider: this.provider,
      model: parsed.model ?? this.model,
      input_tokens: parsed.promptTokens ?? inputEstimate,
      output_tokens: parsed.completionTokens ?? Math.ceil(parsed.text.length / 4),
      latency_ms: roundTo(performance.now() - startedAt, 3),
      // Unknown unless the endpoint reports it: null means "no price", never a guessed 0.
      cost_usd: parsed.cost,
      degraded: false,
    });
  }

  private httpError(status: number, raw: string) {
    const detail = errorDetail(raw);
    const suffix = detail === undefined ? '' : `: ${detail}`;
    if (status === 429) {
      return lpaError('RATE_LIMITED', `${this.provider} rate limited the request (HTTP 429)${suffix}`);
    }
    if (status === 401 || status === 403) {
      return lpaError('PROVIDER_FAILURE', `${this.provider} rejected the API key (HTTP ${status})${suffix}`, {
        retryable: false,
      });
    }
    return lpaError('PROVIDER_FAILURE', `${this.provider} answered HTTP ${status}${suffix}`, {
      retryable: status >= 500 || status === 408,
    });
  }
}

interface Completion {
  readonly text: string;
  readonly model: string | undefined;
  readonly promptTokens: number | undefined;
  readonly completionTokens: number | undefined;
  readonly cost: number | null;
}

/** Reads the OpenAI chat-completion shape; `undefined` when there is no usable assistant text. */
function readCompletion(payload: unknown): Completion | undefined {
  if (!isRecord(payload)) return undefined;
  const choices = payload['choices'];
  if (!Array.isArray(choices) || choices.length === 0 || !isRecord(choices[0])) return undefined;
  const message = choices[0]['message'];
  if (!isRecord(message) || typeof message['content'] !== 'string') return undefined;
  const text = message['content'].trim();
  if (text === '') return undefined;

  const usage = isRecord(payload['usage']) ? payload['usage'] : {};
  return {
    text,
    model: typeof payload['model'] === 'string' ? payload['model'] : undefined,
    promptTokens: typeof usage['prompt_tokens'] === 'number' ? usage['prompt_tokens'] : undefined,
    completionTokens: typeof usage['completion_tokens'] === 'number' ? usage['completion_tokens'] : undefined,
    cost: typeof usage['cost'] === 'number' ? usage['cost'] : null,
  };
}

function errorDetail(raw: string): string | undefined {
  const parsed = parseFirstJsonValue(raw);
  if (isRecord(parsed)) {
    const error = parsed['error'];
    if (typeof error === 'string') return error.slice(0, 200);
    if (isRecord(error) && typeof error['message'] === 'string') return error['message'].slice(0, 200);
  }
  return undefined;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Parses the first JSON value in `raw`, ignoring leading whitespace and anything
 * after it. 9router follows its JSON body with a streaming-style `data: [DONE]`
 * line, which `JSON.parse` on the whole body rejects.
 */
export function parseFirstJsonValue(raw: string): unknown {
  const text = raw.trim();
  try {
    return JSON.parse(text);
  } catch {
    // fall through to the balanced scan below
  }
  const start = text.search(/[{[]/);
  if (start === -1) return undefined;

  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let index = start; index < text.length; index += 1) {
    const char = text[index];
    if (inString) {
      if (escaped) escaped = false;
      else if (char === '\\') escaped = true;
      else if (char === '"') inString = false;
      continue;
    }
    if (char === '"') inString = true;
    else if (char === '{' || char === '[') depth += 1;
    else if (char === '}' || char === ']') {
      depth -= 1;
      if (depth === 0) {
        try {
          return JSON.parse(text.slice(start, index + 1));
        } catch {
          return undefined;
        }
      }
    }
  }
  return undefined;
}
