/**
 * @lpa/events — domain events (master §14).
 *
 * Depends on contracts (event shapes) and shared-kernel (ids, clock).
 * Producers are domain services; consumers are history, supervisor,
 * notification, replanning and audit.
 */

export * from './envelope.js';
export * from './bus.js';
