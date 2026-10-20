import { lpaError, type Result } from '@lpa/shared-kernel';

import { FallbackModelGateway } from './fallback-model-gateway.js';
import { ProviderRegistry, StubModelGateway } from './model-gateway.js';
import { OpenAiCompatibleGateway } from './openai-compatible-gateway.js';
import { StartOnDemandGateway } from './start-on-demand-gateway.js';

export interface ProviderRegistryOptions {
  /** `LPA_MODEL_PROVIDER`. `stub` (the default) or `openai-compatible`. */
  readonly provider: string;
  readonly baseUrl: string | undefined;
  readonly apiKey: string | undefined;
  readonly modelName: string | undefined;
  /**
   * The verdict of the ADR-0006 gate for `prv_model-provider`
   * (`assertTechnologyApproved`). The caller owns the gate and the approvals
   * file; this factory only refuses to build a real provider without a pass.
   */
  readonly approvalVerdict: Result<unknown>;
  /** A second endpoint (e.g. a local router) that backs up the main one when every main model fails. */
  readonly fallback?: {
    readonly baseUrl: string;
    readonly apiKey: string;
    /** Comma separated model names. */
    readonly modelName: string;
    /** Starts the server if it is down; resolves whether it is up. */
    readonly ensureUp?: () => Promise<boolean>;
  };
  readonly fetchImpl?: typeof fetch;
}

/**
 * Builds the registry the agent runtime resolves capability classes against.
 *
 * The deterministic stub is always registered and always approved: it is free and
 * serves the classes no real provider offers. A real provider
 * is registered only when configured *and* approved; otherwise this returns the
 * gate's own error instead of quietly serving the stub in its place.
 */
export function createProviderRegistry(options: ProviderRegistryOptions): Result<ProviderRegistry> {
  const registry = new ProviderRegistry();
  const stub = new StubModelGateway();
  const registerStub = (): void =>
    registry.register('stub', { capability_classes: stub.capability_classes, gateway: stub, approval: 'approved' });

  if (options.provider === 'stub') {
    registerStub();
    return { ok: true, value: registry };
  }

  if (options.provider !== 'openai-compatible') {
    return {
      ok: false,
      error: lpaError('NOT_IMPLEMENTED', `model provider "${options.provider}" has no gateway implementation`, {
        retryable: false,
      }),
    };
  }
  if (!options.approvalVerdict.ok) return options.approvalVerdict;

  if (options.baseUrl === undefined || options.apiKey === undefined || options.modelName === undefined) {
    return {
      ok: false,
      error: lpaError('VALIDATION_FAILED', 'openai-compatible provider needs a base URL, an API key and a model name', {
        retryable: false,
      }),
    };
  }

  // LPA_MODEL_NAME may list several models (comma separated): each one backs up the one before it.
  const gateways = options.modelName.split(",").map((m) => m.trim()).filter((m) => m !== "").map((model) => new OpenAiCompatibleGateway({
    baseUrl: options.baseUrl as string,
    apiKey: options.apiKey as string,
    model,
    ...(options.fetchImpl === undefined ? {} : { fetchImpl: options.fetchImpl }),
  }));
  const backups = (options.fallback?.modelName ?? "").split(",").map((m) => m.trim()).filter((m) => m !== "").map((model) => {
    const backup = new OpenAiCompatibleGateway({
      baseUrl: (options.fallback as NonNullable<typeof options.fallback>).baseUrl,
      apiKey: (options.fallback as NonNullable<typeof options.fallback>).apiKey,
      model,
      provider: "fallback-router",
      ...(options.fetchImpl === undefined ? {} : { fetchImpl: options.fetchImpl }),
    });
    const ensureUp = options.fallback?.ensureUp;
    return ensureUp === undefined ? backup : new StartOnDemandGateway(backup, ensureUp);
  });
  const chain = [...gateways, ...backups];
  const gateway = chain.length === 1 ? (chain[0] as OpenAiCompatibleGateway) : new FallbackModelGateway(chain);
  // `ProviderRegistry.resolve` takes the first eligible entry in registration order, so
  // the real provider must come first or the always-eligible stub would shadow it. The
  // stub still serves the classes the real one does not (`no_model`, `embedding`).
  registry.register(gateway.provider, {
    capability_classes: gateway.capability_classes,
    gateway,
    approval: 'approved',
  });
  registerStub();
  return { ok: true, value: registry };
}
