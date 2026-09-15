/**
 * @lpa/intelligence — learning intelligence and the decision engine (phase 01, phase 05).
 *
 * Six separated layers (phase 05 §16): feature extraction, state estimation
 * (owned by @lpa/learner-state), decision scoring, recommendation, explanation,
 * outcome measurement.
 *
 * The decision engine reads canonical learner state and returns a decision
 * object. It never writes state and never calls a model.
 */

export * from './features.js';
export * from './priority.js';
export * from './candidates.js';
export * from './engine.js';
export * from './outcome.js';
