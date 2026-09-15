/**
 * @lpa/orchestration — control plane (phase 06).
 *
 * Owns workflow ownership, policy enforcement and domain routing. Default
 * orchestration is a deterministic workflow with specialised agent invocation
 * and validated handoffs (master §12, phase 08 §17).
 */

export * from './policy.js';
export * from './definitions.js';
export * from './workflow-engine.js';
export * from './recovery.js';
