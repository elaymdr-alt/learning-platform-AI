/**
 * @lpa/observability — tracing and cost measurement.
 *
 * Cross-cutting by design (master §16): every plane emits spans through the
 * same tracer interface so a decision can be correlated with its workflow,
 * agent execution, retrieval activity and model execution.
 */

export * from './tracer.js';
export * from './cost-meter.js';
export * from './logger.js';
