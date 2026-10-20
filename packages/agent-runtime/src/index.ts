/**
 * @lpa/agent-runtime — agents, tools and the model gateway (phase 08).
 *
 * Contracts enforced here: explicit agent contracts, least-privilege tool
 * access, validated handoffs, provider independence and deterministic
 * degradation when a model is unavailable.
 */

export * from './model-gateway.js';
export * from './fallback-model-gateway.js';
export * from './openai-compatible-gateway.js';
export * from './provider-registry-factory.js';
export * from './start-on-demand-gateway.js';
export * from './tools.js';
export * from './runtime.js';
export * from './teacher-agents.js';
