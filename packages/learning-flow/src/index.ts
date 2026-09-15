/**
 * @lpa/learning-flow — activity execution and the teaching loop (phase 03).
 *
 * The application service behind the experience plane: it turns a decision into
 * an activity, records answers as evidence, advances the teaching-loop state
 * machine, and derives the historical context the decision engine needs to adapt.
 *
 * Boundaries it respects:
 *  - it never scores (that is `@lpa/assessment`),
 *  - it never estimates state (that is `@lpa/learner-state`),
 *  - it never generates content (that is `@lpa/agent-runtime`, and it is blocked
 *    on an approved provider; authored material comes from `@lpa/content`).
 */

export * from './plan.js';
export * from './review.js';
export * from './presentation.js';
export * from './activity-service.js';
