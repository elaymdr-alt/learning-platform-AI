/**
 * @lpa/experimentation — phase 13 §16/§17.
 *
 * Two mechanisms, deliberately separate:
 *
 *  - **shadow evaluation** (`ShadowEvaluator`): a candidate decision policy is
 *    compared against the decision that was actually served. Observation only.
 *  - **A/B assignment** (`ExperimentRouter`): learners are routed onto policy
 *    versions deterministically, so outcomes are attributable.
 *
 * Boundaries it respects:
 *  - it never writes canonical learner state, evidence or decisions;
 *  - it never returns a shadow decision to a learner;
 *  - it requires a registered, `running` experiment before it touches traffic.
 */

export * from './assignment.js';
export * from './router.js';
export * from './shadow.js';
export * from './experiments.js';
