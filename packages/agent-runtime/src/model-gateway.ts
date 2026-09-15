import type { ModelCapabilityClass, ModelInvocationRecord } from '@lpa/contracts';
import { fnv1a, lpaError, ok, roundTo, type Result } from '@lpa/shared-kernel';

/**
 * Model gateway — master §P10 (model independence), phase 08 §16, phase 09 §18.
 *
 * Business architecture must never be coupled to one LLM vendor. Every agent
 * declares a *capability class*, never a vendor or model name; the gateway maps
 * class → provider. Switching providers is therefore a registry change, not a
 * code change.
 *
 * The default provider is a deterministic stub so the whole platform runs,
 * tests and is evaluated with zero external dependencies and zero spend. No paid
 * provider is approved until the financial gate in ADR-0006 is satisfied.
 */

export interface ModelRequest {
  readonly capability_class: ModelCapabilityClass;
  readonly prompt: string;
  readonly system?: string;
  readonly prompt_version: string;
  readonly max_output_tokens?: number;
  readonly temperature?: number;
  readonly response_format: 'text' | 'json';
}

export interface ModelResponse {
  readonly text: string;
  readonly provider: string;
  readonly model: string;
  readonly input_tokens: number;
  readonly output_tokens: number;
  readonly latency_ms: number;
  readonly cost_usd: number | null;
  /** True when the response was produced without a real model call. */
  readonly degraded: boolean;
}

export interface ModelGateway {
  readonly provider: string;
  readonly capability_classes: readonly ModelCapabilityClass[];
  invoke(request: ModelRequest): Promise<Result<ModelResponse>>;
}

/**
 * Deterministic stub provider.
 *
 * Returns a stable, content-derived response so tests, evaluation datasets and
 * local development are reproducible. `failPattern` exists so failure,
 * retry and fallback paths are testable without network conditions.
 */
export class StubModelGateway implements ModelGateway {
  public readonly provider = 'stub';
  public readonly capability_classes: readonly ModelCapabilityClass[] = [
    'no_model',
    'economy',
    'balanced',
    'reasoning',
    'embedding',
  ];

  private readonly failPattern: RegExp | undefined;

  public constructor(options: { readonly failPattern?: RegExp } = {}) {
    this.failPattern = options.failPattern;
  }

  public async invoke(request: ModelRequest): Promise<Result<ModelResponse>> {
    if (this.failPattern !== undefined && this.failPattern.test(request.prompt)) {
      return {
        ok: false,
        error: lpaError('PROVIDER_FAILURE', `stub provider rejected prompt matched by ${String(this.failPattern)}`),
      };
    }

    const digest = fnv1a(`${request.system ?? ''}::${request.prompt}`);
    const text =
      request.response_format === 'json'
        ? JSON.stringify({ stub: true, digest, prompt_version: request.prompt_version })
        : `[stub:${request.capability_class}] ${digest}`;

    return ok({
      text,
      provider: this.provider,
      model: `stub-${request.capability_class}`,
      input_tokens: request.prompt.length === 0 ? 0 : Math.ceil(request.prompt.length / 4),
      output_tokens: Math.ceil(text.length / 4),
      latency_ms: 0,
      // Free by definition: 0 is a known price, not an unknown one.
      cost_usd: 0,
      degraded: true,
    });
  }
}

export interface ProviderRegistryEntry {
  readonly capability_classes: readonly ModelCapabilityClass[];
  readonly gateway: ModelGateway;
  /** Approval status gates production use (phase 09 §17). */
  readonly approval: 'approved' | 'proposed' | 'deferred';
}

export class ProviderRegistry {
  private readonly entries = new Map<string, ProviderRegistryEntry>();

  public register(name: string, entry: ProviderRegistryEntry): void {
    this.entries.set(name, entry);
  }

  public list(): readonly string[] {
    return [...this.entries.keys()];
  }

  /**
   * Resolves a capability class to a provider.
   *
   * Only `approved` providers are eligible. A `deferred` or `proposed` provider
   * is never used implicitly: falling back to the deterministic stub is always
   * preferable to unapproved spend (phase 09 §17/§18).
   */
  public resolve(capabilityClass: ModelCapabilityClass): Result<ProviderRegistryEntry & { readonly name: string }> {
    for (const [name, entry] of this.entries) {
      if (entry.approval === 'approved' && entry.capability_classes.includes(capabilityClass)) {
        return ok({ ...entry, name });
      }
    }
    return {
      ok: false,
      error: lpaError('PROVIDER_FAILURE', `no approved provider for capability class "${capabilityClass}"`, {
        retryable: false,
        details: { registered: [...this.entries.keys()] },
      }),
    };
  }
}

/** Builds the invocation record used by observability and cost reporting. */
export function toInvocationRecord(
  request: ModelRequest,
  response: ModelResponse,
  outcome: ModelInvocationRecord['outcome'] = 'success',
): ModelInvocationRecord {
  return {
    invocation_id: `mvi_${fnv1a(`${request.prompt_version}:${response.model}:${response.text.length}`)}`,
    provider: response.provider,
    model: response.model,
    capability_class: request.capability_class,
    prompt_version: request.prompt_version,
    input_tokens: response.input_tokens,
    output_tokens: response.output_tokens,
    latency_ms: roundTo(response.latency_ms, 3),
    cost_usd: response.cost_usd,
    outcome,
    degraded: response.degraded,
  };
}
