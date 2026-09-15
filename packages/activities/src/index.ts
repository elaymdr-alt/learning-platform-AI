/**
 * @lpa/activities — activity taxonomy and teaching loop (phase 03).
 *
 * Owns *how* teaching happens. Owns no learner state — an activity produces
 * evidence and hands it to the learner-state write boundary.
 */

export * from './taxonomy.js';
export * from './teaching-loop.js';
