/**
 * Mastery model for academy skills (one skill = one chapter).
 *
 * A Bayesian knowledge-tracing model with explicit guess and slip, extended with evidence of
 * different strength, forgetting and spaced-review stability. Pure and deterministic: the same
 * history gives the same numbers; nothing here calls a model or the network.
 *
 * State per skill: `p_known`, the probability that the learner can really do the skill, plus the
 * `stability_days` of that knowledge (how slowly it fades) and the `evidence_mass` behind it.
 *
 * Why BKT and not a running average: a 4-option question is answered correctly 25% of the time by
 * pure guessing, so "3 of 4 right" says much less than "3 of 4 tests passed". Likelihoods per
 * evidence kind make that difference explicit, and they are the only tunable numbers
 * (see LIKELIHOODS; their effect is checked by simulation in mastery.test.ts).
 */

export type Evidence =
  /** One multiple-choice answer. `sure` is the learner's own confidence tick (default true). */
  | { readonly kind: 'quiz'; readonly correct: boolean; readonly sure?: boolean }
  /**
   * The learner picked "I don't know" — "I cannot even tell which topic this belongs to".
   *
   * Kept apart from `{ kind: 'quiz', correct: false }` on purpose: a wrong answer can be a near-miss
   * inside a subject the learner can locate, while this says the subject itself is missing. It is
   * the only observation that pushes `p_known` below the 25% a blind guess on four options earns,
   * which is what "I have never seen this" should look like in the model.
   */
  | { readonly kind: 'dont_know' }
  /** A lab run: all tests passed or not; hints and a peeked solution weaken the evidence. */
  | { readonly kind: 'lab'; readonly passed: boolean; readonly hints?: number; readonly solution_viewed?: boolean }
  /** Explain-back graded 0..1 against a rubric. */
  | { readonly kind: 'explain'; readonly score: number }
  /** The learner was confused about this skill while talking to the teacher. */
  | { readonly kind: 'teacher_confusion' }
  /** The lesson was read: instruction happened (learning transition), but nothing was measured. */
  | { readonly kind: 'lesson_completed' };

export interface SkillMastery {
  readonly skill_id: string;
  /** Probability the skill is known right now, before time decay is applied. */
  readonly p_known: number;
  /** Days for knowledge to fade to half of its distance from the floor. Grows with spaced successes. */
  readonly stability_days: number;
  readonly last_evidence_at: string | null;
  /** Sum of the strength of all evidence seen: the basis of confidence. */
  readonly evidence_mass: number;
  readonly counts: { readonly quiz: number; readonly lab: number; readonly explain: number; readonly teacher: number; readonly dont_know: number };
  /** True once at least one lab or explain-back (strong evidence) has been seen. */
  readonly has_strong_evidence: boolean;
}

export type MasteryStatus = 'unknown' | 'weak' | 'learning' | 'review_due' | 'mastered';

/** P(observation | known) and P(observation | not known) for each kind of evidence. */
const LIKELIHOODS = {
  // Sure answer: a correct one is 91% likely when known (slip 9%) and 22% when guessing; a wrong one
  // is the signature of a misconception (only 9% when known: a slip).
  quiz_sure: { correct: [0.91, 0.22], wrong: [0.09, 0.78] },
  // "Not sure" is more guess-prone: a correct answer is a weaker sign, a wrong one barely informs.
  quiz_unsure: { correct: [0.75, 0.4], wrong: [0.25, 0.6] },
  // A declared "I don't know": the harshest negative row here, and deliberately harsher than
  // quiz_sure.wrong. Almost nobody who knows a subject says they cannot place it (2%); almost
  // everybody who has never seen it does (95%). On a prior of 0.5 this lands near 0.02 — below the
  // 0.25 a blind four-option guess would have earned, which is the point: guessing at least puts
  // you in the right subject.
  dont_know: [0.02, 0.95],
  // Passing every test is hard to fake: 8% by chance (copying, trial and error).
  lab_pass: [0.88, 0.08],
  // Failing a run is common even when known (typos, edge cases) but nearly certain when not known.
  lab_fail: [0.3, 0.92],
  // Passed after hints: still informative, but much less.
  lab_pass_hinted: [0.8, 0.3],
  teacher_confusion: [0.35, 0.65],
} as const;

/** Probability of learning the skill from one lesson (BKT transition). */
const P_LEARN = 0.2;
/** Where forgotten knowledge settles (a guessable floor, never zero). */
const P_FLOOR = 0.1;
const INITIAL_P = 0.1;
const INITIAL_STABILITY_DAYS = 3;
const MAX_STABILITY_DAYS = 365;
/** Evidence strength (weight in evidence_mass). */
const MASS = { quiz_sure: 1, quiz_unsure: 0.5, lab: 3, lab_hinted: 1.5, explain: 2, teacher: 0.5, dont_know: 2 } as const;

const MS_DAY = 86_400_000;
const clamp = (x: number, lo = 0.001, hi = 0.999): number => Math.min(hi, Math.max(lo, x));
const bayes = (p: number, [known, unknown]: readonly [number, number]): number => clamp((p * known) / (p * known + (1 - p) * unknown));

export function initialMastery(skillId: string): SkillMastery {
  return {
    skill_id: skillId,
    p_known: INITIAL_P,
    stability_days: INITIAL_STABILITY_DAYS,
    last_evidence_at: null,
    evidence_mass: 0,
    counts: { quiz: 0, lab: 0, explain: 0, teacher: 0, dont_know: 0 },
    has_strong_evidence: false,
  };
}

/** Retention in 0..1 after `days` without evidence: exponential with the skill's stability as half-life. */
export const retention = (days: number, stabilityDays: number): number => Math.pow(0.5, Math.max(0, days) / stabilityDays);

/** What the learner can do right now: knowledge fades toward the floor with time. */
export function effectiveMastery(m: SkillMastery, now: Date): number {
  if (m.last_evidence_at === null) return m.p_known;
  const days = (now.getTime() - new Date(m.last_evidence_at).getTime()) / MS_DAY;
  return P_FLOOR + (m.p_known - P_FLOOR) * retention(days, m.stability_days);
}

/** Soft evidence: an explain-back score s in 0..1 interpolates between "fail" and "pass" likelihoods. */
function explainLikelihood(score: number): readonly [number, number] {
  const s = Math.min(1, Math.max(0, score));
  return [0.25 + 0.65 * s, 0.7 - 0.62 * s];
}

/** Applies one piece of evidence observed at `at`. Returns a new state; the input is never changed. */
export function applyEvidence(m: SkillMastery, evidence: Evidence, at: Date): SkillMastery {
  // Start from what is still known after forgetting, so a long gap weakens the prior before it is updated.
  const prior = clamp(effectiveMastery(m, at));
  let p = prior;
  let mass: number = 0;
  let strong = m.has_strong_evidence;
  const counts = { ...m.counts };
  let success: boolean | undefined;

  switch (evidence.kind) {
    case 'quiz': {
      const sure = evidence.sure ?? true;
      const table = sure ? LIKELIHOODS.quiz_sure : LIKELIHOODS.quiz_unsure;
      p = bayes(p, evidence.correct ? table.correct : table.wrong);
      mass = sure ? MASS.quiz_sure : MASS.quiz_unsure;
      counts.quiz += 1;
      success = evidence.correct;
      break;
    }
    case 'dont_know': {
      p = bayes(p, LIKELIHOODS.dont_know);
      // Two units, so one honest "I don't know" is enough to call the skill weak instead of leaving
      // it in "learning" — it is a declared gap, not an inconclusive measurement.
      mass = MASS.dont_know;
      counts.quiz += 1;
      counts.dont_know = (counts.dont_know ?? 0) + 1;
      success = false;
      break;
    }
    case 'lab': {
      counts.lab += 1;
      if (evidence.solution_viewed === true && evidence.passed) {
        // A passing run after reading the reference solution proves nothing about the learner.
        mass = 0;
        success = undefined;
        break;
      }
      if (evidence.passed) {
        const hinted = (evidence.hints ?? 0) > 0;
        p = bayes(p, hinted ? LIKELIHOODS.lab_pass_hinted : LIKELIHOODS.lab_pass);
        mass = hinted ? MASS.lab_hinted : MASS.lab;
        strong = true;
      } else {
        p = bayes(p, LIKELIHOODS.lab_fail);
        mass = MASS.lab;
        strong = true;
      }
      success = evidence.passed;
      break;
    }
    case 'explain': {
      p = bayes(p, explainLikelihood(evidence.score));
      mass = MASS.explain;
      counts.explain += 1;
      strong = true;
      success = evidence.score >= 0.6;
      break;
    }
    case 'teacher_confusion': {
      p = bayes(p, LIKELIHOODS.teacher_confusion);
      mass = MASS.teacher;
      counts.teacher += 1;
      success = false;
      break;
    }
    case 'lesson_completed': {
      // Teaching event: some chance the skill was learned. No measurement, so no mass.
      p = clamp(p + (1 - p) * P_LEARN);
      break;
    }
  }

  // Stability: a success after a real gap (the knowledge had faded a bit) proves it lasts; a failure resets it.
  let stability = m.stability_days;
  if (success === true && m.last_evidence_at !== null) {
    const gapDays = (at.getTime() - new Date(m.last_evidence_at).getTime()) / MS_DAY;
    if (gapDays >= Math.min(1, stability * 0.5)) stability = Math.min(MAX_STABILITY_DAYS, stability * 1.8);
  } else if (success === false) {
    stability = Math.max(INITIAL_STABILITY_DAYS, stability * 0.6);
  }

  return {
    ...m,
    p_known: p,
    stability_days: stability,
    last_evidence_at: evidence.kind === 'lesson_completed' && m.last_evidence_at === null ? m.last_evidence_at : at.toISOString(),
    evidence_mass: m.evidence_mass + mass,
    counts,
    has_strong_evidence: strong,
  };
}

/** 0..1: how much evidence stands behind the estimate (saturating; 4 units of evidence ~ 50%). */
export const confidence = (m: SkillMastery): number => m.evidence_mass / (m.evidence_mass + 4);

const MASTERED_P = 0.9;
const WEAK_P = 0.4;
const REVIEW_P = 0.8;

/**
 * Status of a skill at `now`:
 *  - unknown: no measured evidence yet;
 *  - weak: measured and clearly low (a gap to close, not just "not yet");
 *  - mastered: high, with enough evidence (>= 3 units) that includes a lab or explain-back OR >= 6 quiz units;
 *  - review_due: it was mastered but fading below the review threshold;
 *  - learning: everything in between.
 */
export function statusOf(m: SkillMastery, now: Date): MasteryStatus {
  if (m.evidence_mass === 0) return 'unknown';
  const eff = effectiveMastery(m, now);
  const enough = m.evidence_mass >= 3 && (m.has_strong_evidence || m.evidence_mass >= 6);
  if (m.p_known >= MASTERED_P && enough) return eff >= REVIEW_P ? 'mastered' : 'review_due';
  if (eff < WEAK_P && m.evidence_mass >= 2) return 'weak';
  return 'learning';
}

/** When knowledge will have faded to the review threshold; null if it is already below it or never measured. */
export function reviewDueAt(m: SkillMastery): Date | null {
  if (m.last_evidence_at === null || m.p_known <= REVIEW_P) return null;
  const ratio = (REVIEW_P - P_FLOOR) / (m.p_known - P_FLOOR);
  const days = m.stability_days * Math.log2(1 / ratio);
  return new Date(new Date(m.last_evidence_at).getTime() + days * MS_DAY);
}

/** Folds a whole history into one state (oldest first). */
export function replay(skillId: string, history: readonly { readonly evidence: Evidence; readonly at: Date }[]): SkillMastery {
  return history.reduce((state, event) => applyEvidence(state, event.evidence, event.at), initialMastery(skillId));
}

/**
 * "I don't know" is sent as the choice index one past the last option.
 *
 * A separate index rather than a flag on the request: it can never collide with a real answer, every
 * quiz surface already knows how many options it rendered, and a client that forgets the feature
 * simply never sends it. Servers accept `choice === options.length`; anything larger is still a
 * malformed request.
 */
export const isDontKnowChoice = (choice: number, optionCount: number): boolean => choice === optionCount;
