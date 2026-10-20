import { describe, expect, it } from 'vitest';

import { initialMastery } from './mastery.js';
import { nextItem, placementPool, placementResult, placementVerdicts, startPlacement, submitAnswer, type PlacementState } from './placement.js';
import { ACADEMY_SKILLS } from './skills.js';

const NOW = new Date('2026-05-01T08:00:00Z');

function prng(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

/** Runs a whole session for a learner who knows chapters 1..boundary (answers are noisy, like real ones). */
function session(course: string, boundary: number, rnd: () => number, budget = 200): { state: PlacementState; asked: number } {
  let state = startPlacement(course);
  for (let step = 0; step < budget; step += 1) {
    const item = nextItem(state);
    if (item === null) break;
    const knows = Number(item.skill_id.split('-c').pop()) <= boundary;
    const correct = knows ? rnd() < 0.9 : rnd() < 0.25; // 10% slips; 25% blind guesses
    const sure = knows ? rnd() < 0.85 : rnd() < 0.25;
    state = submitAnswer(state, item.item_id, correct, sure, new Date(NOW.getTime() + step * 1000));
  }
  return { state, asked: state.asked.length };
}

const isKnown = (v: string): boolean => v === 'known' || v === 'inferred_known';

describe('placement pool and state', () => {
  it('offers every quiz question of a course, one id per question', () => {
    const pool = placementPool('python');
    expect(pool).toHaveLength(ACADEMY_SKILLS.filter((s) => s.course_id === 'python').reduce((n, s) => n + s.quiz_items, 0));
    expect(new Set(pool.map((i) => i.item_id)).size).toBe(pool.length);
    expect(placementPool('no-such-course')).toEqual([]);
  });

  it('starts with every chapter undecided and asks the best splitter first (a middle chapter)', () => {
    const state = startPlacement('python');
    expect([...placementVerdicts(state).values()].every((v) => v === 'undecided')).toBe(true);
    const first = nextItem(state)!;
    const chapter = Number(first.skill_id.split('-c').pop());
    expect(chapter).toBeGreaterThan(2);
    expect(chapter).toBeLessThan(7);
  });

  it('never asks the same question twice and ignores repeated or unknown answers', () => {
    let state = startPlacement('python');
    const item = nextItem(state)!;
    state = submitAnswer(state, item.item_id, true, true, NOW);
    expect(submitAnswer(state, item.item_id, false, true, NOW)).toBe(state);
    expect(submitAnswer(state, 'nope#0', true, true, NOW)).toBe(state);
    expect(nextItem(state)!.item_id).not.toBe(item.item_id);
  });

  it('answers become real mastery evidence for the chapter', () => {
    let state = startPlacement('python');
    const item = nextItem(state)!;
    state = submitAnswer(state, item.item_id, true, true, NOW);
    expect(state.masteries[item.skill_id]!.counts.quiz).toBe(1);
  });

  it('starts from what the learner already has: a mastered chapter needs fewer answers', () => {
    const lab = { ...initialMastery('python-c4'), p_known: 0.97, evidence_mass: 6, last_evidence_at: NOW.toISOString() };
    const prior = startPlacement('python', { 'python-c4': lab });
    expect(prior.prior_logit['python-c4']).toBeGreaterThan(3);
    expect(startPlacement('python').prior_logit['python-c4']).toBe(0);
  });
});

describe('inference over the chapter graph', () => {
  it('a known chapter makes its prerequisites inferred known; an unknown one makes dependents inferred unknown', () => {
    let state = startPlacement('python');
    const answer = (chapter: number, correct: boolean, n: number): void => {
      const items = placementPool('python').filter((i) => i.skill_id === `python-c${chapter}`).slice(0, n);
      for (const item of items) state = submitAnswer(state, item.item_id, correct, true, NOW);
    };
    answer(5, true, 3);
    let verdicts = placementVerdicts(state);
    expect(verdicts.get('python-c5')).toBe('known');
    for (const c of [1, 2, 3, 4]) expect(verdicts.get(`python-c${c}`)).toBe('inferred_known');
    expect(verdicts.get('python-c6')).toBe('undecided');
    answer(7, false, 2);
    verdicts = placementVerdicts(state);
    expect(verdicts.get('python-c7')).toBe('unknown');
    expect(verdicts.get('python-c8')).toBe('inferred_unknown');
  });

  it('a single wrong answer is never decisive (one slip must not send a learner back to the start)', () => {
    let state = startPlacement('python');
    const item = placementPool('python').find((i) => i.skill_id === 'python-c5')!;
    state = submitAnswer(state, item.item_id, false, true, NOW);
    expect(placementVerdicts(state).get('python-c5')).toBe('undecided');
  });

  it('does not infer across independent chapters', () => {
    // ui-ux chapters 3-6 each depend only on chapter 2: an unknown chapter 3 says nothing about chapter 4.
    let state = startPlacement('ui-ux');
    for (const item of placementPool('ui-ux').filter((i) => i.skill_id === 'ui-ux-c3').slice(0, 2)) state = submitAnswer(state, item.item_id, false, true, NOW);
    const verdicts = placementVerdicts(state);
    expect(verdicts.get('ui-ux-c3')).toBe('unknown');
    expect(verdicts.get('ui-ux-c4')).toBe('undecided');
  });
});

describe('simulation: does the search find what a learner knows?', () => {
  function study(course: string): { allRight: number; skippedUnknown: number; restudy: number; items: number } {
    const rnd = prng(777);
    const n = ACADEMY_SKILLS.filter((s) => s.course_id === course).length;
    let total = 0;
    let allRight = 0;
    let skippedUnknown = 0;
    let restudy = 0;
    let items = 0;
    for (let boundary = 0; boundary <= n; boundary += 1) {
      for (let rep = 0; rep < 60; rep += 1) {
        const { state, asked } = session(course, boundary, rnd);
        const r = placementResult(state, NOW);
        total += 1;
        items += asked;
        if (r.skills.every((s) => s.chapter_index <= boundary === isKnown(s.verdict))) allRight += 1;
        if (r.skills.some((s) => s.chapter_index > boundary && isKnown(s.verdict))) skippedUnknown += 1;
        if (r.skills.some((s) => s.chapter_index <= boundary && !isKnown(s.verdict))) restudy += 1;
        expect(r.finished).toBe(true);
      }
    }
    return { allRight: allRight / total, skippedUnknown: skippedUnknown / total, restudy: restudy / total, items: items / total };
  }

  it.each(['python', 'dsa', 'ui-ux', 'nodejs'])('%s: places learners correctly in most cases with a bounded number of questions', (course) => {
    const r = study(course);
    // Measured: 86-92% fully right; 4-6% of learners get one unknown chapter skipped, 3-8% re-study one they know.
    expect(r.allRight).toBeGreaterThanOrEqual(0.82);
    expect(r.skippedUnknown).toBeLessThanOrEqual(0.09);
    expect(r.restudy).toBeLessThanOrEqual(0.11);
    // Far fewer than the whole bank (the course has 64-108 questions).
    expect(r.items).toBeLessThanOrEqual(32);
  });

  it('recognises complete beginners and complete experts in most sessions, with few questions', () => {
    const rnd = prng(4242);
    const runs = 80;
    let beginnerOk = 0;
    let expertOk = 0;
    let maxItems = 0;
    for (let i = 0; i < runs; i += 1) {
      const beginner = session('python', 0, rnd);
      const expert = session('python', 8, rnd);
      if (placementResult(beginner.state, NOW).start_chapter === 1) beginnerOk += 1;
      if (placementResult(expert.state, NOW).start_chapter === null) expertOk += 1;
      maxItems = Math.max(maxItems, beginner.asked, expert.asked);
    }
    // Measured: beginners are placed at chapter 1 almost always; experts are certified whole in about 90% of sessions.
    expect(beginnerOk / runs).toBeGreaterThanOrEqual(0.9);
    expect(expertOk / runs).toBeGreaterThanOrEqual(0.82);
    expect(maxItems).toBeLessThanOrEqual(40);
  });
});
