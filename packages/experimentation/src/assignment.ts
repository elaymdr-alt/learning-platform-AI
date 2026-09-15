import type { ExperimentAssignment, ExperimentDefinition, ExperimentVariant } from '@lpa/contracts';
import { fnv1a, type Clock, type IdPrefix } from '@lpa/shared-kernel';

/**
 * Deterministic assignment — phase 13 §16.
 *
 * `hash(experiment_id, learner_id)` maps a learner onto a fixed bucket, and
 * variant weights partition the bucket space. Consequences, all deliberate:
 *
 *  - the same learner always lands in the same variant, even across processes,
 *    restarts and deployments — no assignment store is needed to be consistent;
 *  - changing weights re-partitions future *fresh* learners only for the ranges
 *    they touch, so weights are never edited on a running experiment;
 *  - assignment leaks no learner data: the identifier is hashed, not stored.
 *
 * A learner who is already assigned therefore stays assigned for the life of the
 * experiment (master §P7: an experiment must be explainable from its inputs).
 */

export const BUCKET_COUNT = 10_000;

/** Stable bucket in `[0, BUCKET_COUNT)` for one (experiment, learner) pair. */
export function bucketFor(experimentId: string, learnerId: string): number {
  return Number(BigInt(`0x${fnv1a(`${experimentId}:${learnerId}`)}`) % BigInt(BUCKET_COUNT));
}

/**
 * Weighted variant selection.
 *
 * Variants are traversed in declaration order so the partition is reproducible.
 * Weights are normalised, which means they may be expressed as relative numbers
 * (1 and 3) rather than percentages that must sum to 100.
 */
export function variantFor(experiment: ExperimentDefinition, learnerId: string): ExperimentVariant {
  const bucket = bucketFor(experiment.experiment_id, learnerId);
  const total = experiment.variants.reduce((sum, variant) => sum + variant.weight, 0);

  let cursor = 0;
  for (const variant of experiment.variants) {
    cursor += (variant.weight / total) * BUCKET_COUNT;
    if (bucket < Math.round(cursor)) return variant;
  }
  // Floating point can leave the last bucket uncovered by a hair; the last
  // variant owns the remainder so assignment is total, never undefined.
  return experiment.variants[experiment.variants.length - 1] as ExperimentVariant;
}

export function assignmentFor(
  experiment: ExperimentDefinition,
  learnerId: string,
  deps: { readonly clock: Clock; readonly idGenerator: (prefix: IdPrefix) => string },
): ExperimentAssignment {
  const variant = variantFor(experiment, learnerId);
  return {
    assignment_id: deps.idGenerator('xas'),
    experiment_id: experiment.experiment_id,
    learner_id: learnerId,
    variant_id: variant.variant_id,
    variant_name: variant.name,
    bucket: bucketFor(experiment.experiment_id, learnerId),
    policy_version: variant.policy_version,
    assigned_at: deps.clock.now().toISOString(),
  };
}
