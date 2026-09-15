/**
 * @lpa/test-support — deterministic fixtures and dependencies.
 *
 * Test-only. Production code must never import this package; it exists because
 * phase 10 §16 mandates a testing architecture and phase 11 §16 requires
 * reproducible evaluation datasets.
 */

export * from './deps.js';
export * from './fixtures.js';
