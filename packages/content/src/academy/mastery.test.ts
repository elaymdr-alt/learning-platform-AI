import { describe, expect, it } from 'vitest';

import { applyEvidence, confidence, effectiveMastery, initialMastery, replay, retention, reviewDueAt, statusOf, type Evidence, type SkillMastery } from './mastery.js';

const T0 = new Date('2026-03-01T08:00:00Z');
const at = (minutes: number): Date => new Date(T0.getTime() + minutes * 60_000);
const days = (n: number): Date => new Date(T0.getTime() + n * 86_400_000);
const feed = (events: readonly Evidence[], start = initialMastery('s')): SkillMastery => events.reduce((m, e, i) => applyEvidence(m, e, at(i)), start);

describe('Bayesian updates', () => {
  it('matches the hand-computed posterior for one sure correct answer', () => {
    // 0.1*0.91 / (0.1*0.91 + 0.9*0.22)
    const m = applyEvidence(initialMastery('s'), { kind: 'quiz', correct: true }, T0);
    expect(m.p_known).toBeCloseTo(0.091 / (0.091 + 0.198), 6);
  });

  it('a sure wrong answer (misconception) lowers mastery more than a sure correct one raises it from the middle', () => {
    const mid: SkillMastery = { ...initialMastery('s'), p_known: 0.5, last_evidence_at: null };
    const up = applyEvidence(mid, { kind: 'quiz', correct: true }, T0).p_known - 0.5;
    const down = 0.5 - applyEvidence(mid, { kind: 'quiz', correct: false }, T0).p_known;
    expect(down).toBeGreaterThan(up);
  });

  it('lucky guesses cannot produce mastery: several unsure correct answers stay below 0.7', () => {
    const m = feed(Array.from({ length: 4 }, () => ({ kind: 'quiz', correct: true, sure: false }) as const));
    expect(m.p_known).toBeLessThan(0.7);
    expect(statusOf(m, at(10))).not.toBe('mastered');
  });

  it('one passing lab says more than one sure quiz answer; hints weaken it; a peeked solution counts for nothing', () => {
    const quiz = applyEvidence(initialMastery('s'), { kind: 'quiz', correct: true }, T0).p_known;
    const lab = applyEvidence(initialMastery('s'), { kind: 'lab', passed: true }, T0).p_known;
    const hinted = applyEvidence(initialMastery('s'), { kind: 'lab', passed: true, hints: 2 }, T0).p_known;
    const peeked = applyEvidence(initialMastery('s'), { kind: 'lab', passed: true, solution_viewed: true }, T0);
    expect(lab).toBeGreaterThan(quiz);
    expect(lab).toBeGreaterThan(hinted);
    expect(hinted).toBeGreaterThan(0.1);
    expect(peeked.p_known).toBeCloseTo(0.1, 6);
    expect(peeked.evidence_mass).toBe(0);
  });

  it('explain-back moves mastery monotonically with the score', () => {
    const p = (score: number): number => applyEvidence(initialMastery('s'), { kind: 'explain', score }, T0).p_known;
    expect(p(0)).toBeLessThan(p(0.4));
    expect(p(0.4)).toBeLessThan(p(0.8));
    expect(p(1)).toBeGreaterThan(0.4);
    expect(p(0)).toBeLessThan(0.1);
  });

  it('a lesson read teaches (raises the chance) but measures nothing', () => {
    const m = applyEvidence(initialMastery('s'), { kind: 'lesson_completed' }, T0);
    expect(m.p_known).toBeGreaterThan(0.1);
    expect(m.evidence_mass).toBe(0);
    expect(statusOf(m, at(1))).toBe('unknown');
  });

  it('"I don\'t know" is a gap, not a guess: it lands below a wrong answer and below the guessing floor', () => {
    const mid: SkillMastery = { ...initialMastery('s'), p_known: 0.5, last_evidence_at: null };
    const wrong = applyEvidence(mid, { kind: 'quiz', correct: false, sure: true }, T0);
    const blank = applyEvidence(mid, { kind: 'dont_know' }, T0);
    expect(blank.p_known).toBeLessThan(wrong.p_known);
    // A blind four-option guess earns 25%; saying "I don't know" must say less than that.
    expect(blank.p_known).toBeLessThan(0.25);
    expect(blank.counts.quiz).toBe(1);
    expect(blank.counts.dont_know).toBe(1);
    expect(blank.evidence_mass).toBeGreaterThan(wrong.evidence_mass);
  });

  it('one honest "I don\'t know" marks the skill weak instead of leaving it undecided', () => {
    const blank = applyEvidence(initialMastery('s'), { kind: 'dont_know' }, T0);
    expect(statusOf(blank, at(1))).toBe('weak');
  });

  it('a slip does not erase mastery; repeated misconceptions pull it down and end the certification', () => {
    const strong = feed([{ kind: 'lab', passed: true }, { kind: 'quiz', correct: true }, { kind: 'quiz', correct: true }, { kind: 'quiz', correct: true }]);
    expect(strong.p_known).toBeGreaterThan(0.95);
    const slip = applyEvidence(strong, { kind: 'quiz', correct: false }, at(10));
    expect(slip.p_known).toBeGreaterThan(0.6);
    const twice = applyEvidence(slip, { kind: 'quiz', correct: false }, at(11));
    // Strong earlier evidence (a lab and three right answers) keeps the estimate undecided after two wrong ones...
    expect(twice.p_known).toBeLessThan(0.6);
    expect(statusOf(twice, at(12))).not.toBe('mastered');
    // ...and a third wrong answer settles it: this is not mastery any more.
    expect(applyEvidence(twice, { kind: 'quiz', correct: false }, at(13)).p_known).toBeLessThan(0.3);
  });

  it('never mutates its input and stays inside (0, 1)', () => {
    const before = initialMastery('s');
    const frozen = JSON.stringify(before);
    applyEvidence(before, { kind: 'lab', passed: true }, T0);
    expect(JSON.stringify(before)).toBe(frozen);
    const extreme = feed(Array.from({ length: 200 }, () => ({ kind: 'lab', passed: true }) as const));
    expect(extreme.p_known).toBeLessThan(1);
    expect(extreme.p_known).toBeGreaterThan(0.99);
  });
});

describe('forgetting and review', () => {
  const mastered = feed([{ kind: 'lab', passed: true }, { kind: 'quiz', correct: true }, { kind: 'quiz', correct: true }, { kind: 'quiz', correct: true }]);

  it('fades with time toward a floor, never to zero, and the half-life equals the stability', () => {
    expect(retention(mastered.stability_days, mastered.stability_days)).toBeCloseTo(0.5, 9);
    const soon = effectiveMastery(mastered, at(60));
    const later = effectiveMastery(mastered, days(30));
    const never = effectiveMastery(mastered, days(10_000));
    expect(soon).toBeGreaterThan(later);
    expect(later).toBeGreaterThan(never);
    expect(never).toBeGreaterThan(0.09);
    expect(never).toBeLessThan(0.11);
  });

  it('becomes review_due once it has faded below the threshold, with a due date that matches', () => {
    expect(statusOf(mastered, at(60))).toBe('mastered');
    const due = reviewDueAt(mastered);
    expect(due).not.toBeNull();
    expect(due!.getTime()).toBeGreaterThan(new Date(mastered.last_evidence_at!).getTime());
    expect(statusOf(mastered, new Date(due!.getTime() - 3_600_000))).toBe('mastered');
    expect(statusOf(mastered, new Date(due!.getTime() + 3_600_000))).toBe('review_due');
  });

  it('a spaced success lengthens stability; a failure shortens it; an immediate repeat does not inflate it', () => {
    const base = feed([{ kind: 'quiz', correct: true }]);
    const spaced = applyEvidence(base, { kind: 'quiz', correct: true }, days(3));
    expect(spaced.stability_days).toBeGreaterThan(base.stability_days);
    const cram = applyEvidence(base, { kind: 'quiz', correct: true }, new Date(new Date(base.last_evidence_at!).getTime() + 60_000));
    expect(cram.stability_days).toBe(base.stability_days);
    const failed = applyEvidence(spaced, { kind: 'quiz', correct: false }, days(10));
    expect(failed.stability_days).toBeLessThan(spaced.stability_days);
  });

  it('a long gap weakens the prior before new evidence is applied', () => {
    const fresh = applyEvidence(mastered, { kind: 'quiz', correct: true }, at(120));
    const rusty = applyEvidence(mastered, { kind: 'quiz', correct: true }, days(120));
    expect(fresh.p_known).toBeGreaterThan(rusty.p_known);
  });
});

describe('status and confidence', () => {
  it('is unknown with no evidence, weak when measured low, mastered only with enough evidence', () => {
    expect(statusOf(initialMastery('s'), T0)).toBe('unknown');
    const weak = feed([{ kind: 'quiz', correct: false }, { kind: 'quiz', correct: false }]);
    expect(statusOf(weak, at(5))).toBe('weak');
    const oneLab = feed([{ kind: 'lab', passed: true }]);
    expect(statusOf(oneLab, at(5))).toBe('learning');
    const lots = feed([{ kind: 'lab', passed: true }, { kind: 'explain', score: 0.9 }, { kind: 'quiz', correct: true }]);
    expect(statusOf(lots, at(5))).toBe('mastered');
  });

  it('confidence grows with evidence and saturates', () => {
    const none = confidence(initialMastery('s'));
    const some = confidence(feed([{ kind: 'quiz', correct: true }, { kind: 'quiz', correct: true }]));
    const many = confidence(feed(Array.from({ length: 30 }, () => ({ kind: 'quiz', correct: true }) as const)));
    expect(none).toBe(0);
    expect(some).toBeGreaterThan(none);
    expect(many).toBeGreaterThan(some);
    expect(many).toBeLessThan(1);
  });

  it('replays a history to the same state as feeding it live', () => {
    const history = [
      { evidence: { kind: 'quiz', correct: true } as Evidence, at: at(0) },
      { evidence: { kind: 'lab', passed: true } as Evidence, at: days(2) },
    ];
    const live = history.reduce((m, h) => applyEvidence(m, h.evidence, h.at), initialMastery('s'));
    expect(replay('s', history)).toEqual(live);
  });
});

/** Seeded generator: the simulation below is fully reproducible. */
function prng(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

describe('simulation: does the model tell learners who know from learners who guess?', () => {
  const now = new Date('2026-01-01T01:00:00Z');
  const start = new Date('2026-01-01T00:00:00Z').getTime();
  function simulate(known: boolean, items: number, rnd: () => number): SkillMastery {
    let m = initialMastery('x');
    for (let i = 0; i < items; i += 1) {
      const correct = known ? rnd() < 0.9 : rnd() < 0.25; // 10% slips; 25% blind guesses on 4 options
      const sure = known ? rnd() < 0.85 : rnd() < 0.25; // those who know are mostly sure
      m = applyEvidence(m, { kind: 'quiz', correct, sure }, new Date(start + i * 60_000));
    }
    return m;
  }
  const rates = (items: number): { detected: number; falseAlarm: number; masteredKnown: number; masteredUnknown: number } => {
    const rnd = prng(12345);
    const n = 1000;
    let detected = 0;
    let falseAlarm = 0;
    let masteredKnown = 0;
    let masteredUnknown = 0;
    for (let i = 0; i < n; i += 1) {
      const k = simulate(true, items, rnd);
      const u = simulate(false, items, rnd);
      if (effectiveMastery(k, now) >= 0.5) detected += 1;
      if (effectiveMastery(u, now) >= 0.5) falseAlarm += 1;
      if (statusOf(k, now) === 'mastered') masteredKnown += 1;
      if (statusOf(u, now) === 'mastered') masteredUnknown += 1;
    }
    return { detected: detected / n, falseAlarm: falseAlarm / n, masteredKnown: masteredKnown / n, masteredUnknown: masteredUnknown / n };
  };

  it('8 quiz items (a chapter has 8-12) separate knowers from guessers', () => {
    const r = rates(8);
    expect(r.detected).toBeGreaterThanOrEqual(0.93);
    expect(r.falseAlarm).toBeLessThanOrEqual(0.02);
    expect(r.masteredUnknown).toBe(0);
    expect(r.masteredKnown).toBeGreaterThanOrEqual(0.75);
  });

  it('12 items certify most knowers and almost never certify a guesser', () => {
    const r = rates(12);
    expect(r.masteredKnown).toBeGreaterThanOrEqual(0.93);
    // Measured: about 1 guesser in 1000 gets certified at 12 items; 0.5% is the ceiling we accept.
    expect(r.masteredUnknown).toBeLessThanOrEqual(0.005);
  });

  it('4 items are NOT enough: the model correctly stays unsure (why a placement test needs 8+ items per skill)', () => {
    const r = rates(4);
    expect(r.detected).toBeLessThan(0.85);
    expect(r.masteredKnown).toBe(0);
    expect(r.falseAlarm).toBeLessThanOrEqual(0.02);
  });
});
