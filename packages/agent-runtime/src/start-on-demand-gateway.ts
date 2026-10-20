import type { ModelCapabilityClass } from '@lpa/contracts';
import type { Result } from '@lpa/shared-kernel';

import type { ModelGateway, ModelRequest, ModelResponse } from './model-gateway.js';

/**
 * Wraps a gateway whose server the owner does not keep running (a local router). When a
 * call fails because the server is unreachable, `ensureUp` starts it and the call is retried
 * once. Any other failure (bad key, rate limit, bad model) is returned untouched.
 */
export class StartOnDemandGateway implements ModelGateway {
  public readonly provider: string;
  public readonly capability_classes: readonly ModelCapabilityClass[];

  public constructor(
    private readonly inner: ModelGateway,
    private readonly ensureUp: () => Promise<boolean>,
  ) {
    this.provider = inner.provider;
    this.capability_classes = inner.capability_classes;
  }

  public async invoke(request: ModelRequest): Promise<Result<ModelResponse>> {
    const first = await this.inner.invoke(request);
    if (first.ok || !/request failed/i.test(first.error.message)) return first;
    return (await this.ensureUp()) ? this.inner.invoke(request) : first;
  }
}
