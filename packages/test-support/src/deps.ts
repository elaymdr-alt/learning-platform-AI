import { fixedClock, newId, sequenceRandomHex, type Clock, type IdPrefix } from '@lpa/shared-kernel';

/**
 * Deterministic dependencies for tests.
 *
 * Phase 04 §17 and phase 11 §16 both require reproducible runs: a frozen clock
 * and a deterministic identifier generator are the minimum for that.
 */

export const FIXTURE_INSTANT = '2026-09-15T10:00:00.000Z';

export interface TestDeps {
  readonly clock: Clock;
  readonly idGenerator: (prefix: IdPrefix) => string;
  readonly nextId: (prefix: IdPrefix) => string;
}

export function testDeps(instant: string = FIXTURE_INSTANT): TestDeps {
  const random = sequenceRandomHex();
  const idGenerator = (prefix: IdPrefix): string => newId(prefix, random);
  return {
    clock: fixedClock(instant),
    idGenerator,
    nextId: idGenerator,
  };
}

/** Stable identifiers for fixtures, valid under the identifier contract. */
export const FIXTURE_IDS = {
  learner: 'lrn_0123456789abcdef',
  otherLearner: 'lrn_0123456789abcde0',
  skill: 'skl_0123456789abcdef',
  prerequisiteSkill: 'skl_0123456789abcde1',
  concept: 'cnc_0123456789abcdef',
  unit: 'unt_0123456789abcdef',
  prerequisiteUnit: 'unt_0123456789abcde1',
  decision: 'dec_0123456789abcdef',
  evidence: 'evd_0123456789abcdef',
  activity: 'act_0123456789abcdef',
  plan: 'pln_0123456789abcdef',
  path: 'pth_0123456789abcdef',
  workflow: 'wfl_0123456789abcdef',
  source: 'src_0123456789abcdef',
  contentUnit: 'cnt_0123456789abcdef',
  question: 'qst_0123456789abcdef',
  questionVersion: 'qvr_0123456789abcdef',
  assessment: 'asm_0123456789abcdef',
  answer: 'ans_0123456789abcdef',
  trace: 'trc_0123456789abcdef',
  session: 'ses_0123456789abcdef',
  execution: 'exc_0123456789abcdef',
  evaluation: 'evl_0123456789abcdef',
  experiment: 'xpr_0123456789abcdef',
  experimentVariant: 'xva_0123456789abcdef',
  experimentVariantB: 'xva_0123456789abcde1',
  experimentAssignment: 'xas_0123456789abcdef',
  shadowComparison: 'xob_0123456789abcdef',
} as const;
