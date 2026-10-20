import { lpaError, type Result } from '@lpa/shared-kernel';

import type { ModelCapabilityClass } from '@lpa/contracts';
import type { ModelGateway, ModelRequest, ModelResponse } from './model-gateway.js';

/**
 * Tries each gateway in order and returns the first success. A free model that is
 * rate limited, slow or down hands over to the next one; when every one fails the
 * LAST error is returned (never a made-up answer), so callers still see why.
 */
export class FallbackModelGateway implements ModelGateway {
  public readonly provider: string;
  public readonly capability_classes: readonly ModelCapabilityClass[];

  public constructor(private readonly gateways: readonly ModelGateway[]) {
    const first = gateways[0];
    if (first === undefined) throw new Error('FallbackModelGateway needs at least one gateway');
    this.provider = first.provider;
    this.capability_classes = first.capability_classes;
  }

  public async invoke(request: ModelRequest): Promise<Result<ModelResponse>> {
    let last: Result<ModelResponse> = { ok: false, error: lpaError('PROVIDER_FAILURE', 'no model answered', { retryable: true }) };
    for (const gateway of this.gateways) {
      last = await gateway.invoke(request);
      if (last.ok) return last;
      // Bad credentials will not heal by waiting, but another model on the chain may use other ones.
    }
    return last;
  }
}
