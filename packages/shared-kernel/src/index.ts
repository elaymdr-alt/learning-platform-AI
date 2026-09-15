/**
 * @lpa/shared-kernel — cross-cutting primitives only.
 *
 * Boundary rule (phase 10 §16): this package depends on nothing inside the
 * platform. Domain, plane and provider packages may depend on it, never the
 * reverse. It must never import a domain contract.
 */

export * from './errors.js';
export * from './result.js';
export * from './ids.js';
export * from './time.js';
export * from './numbers.js';
export * from './json.js';
export * from './text.js';
