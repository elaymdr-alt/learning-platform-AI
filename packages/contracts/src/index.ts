/**
 * @lpa/contracts — the cross-plane contract surface.
 *
 * Phase 10 §19: implementation contracts must stay compatible with phase 01
 * (LearningDecision), phase 02 (path/curriculum), phase 03 (activity/evidence),
 * phase 04 (canonical learner state), phase 05 (intelligence outputs),
 * phase 07 (persistence), phase 08 (handoff) and phase 09 (technology
 * decisions). This package is that compatibility surface: it defines shapes
 * only, owns no behaviour and owns no persistence.
 *
 * Layering: contracts → shared-kernel. Nothing else.
 */

export * from './common.js';
export * from './ids.js';
export * from './domains.js';
export * from './evidence.js';
export * from './learner-state.js';
export * from './decision.js';
export * from './curriculum.js';
export * from './activity.js';
export * from './assessment.js';
export * from './knowledge.js';
export * from './agent.js';
export * from './events.js';
export * from './lifecycle.js';
export * from './workflow.js';
export * from './observability.js';
export * from './cost.js';
export * from './governance.js';
export * from './evaluation.js';
export * from './experiment.js';
export * from './accounts.js';
