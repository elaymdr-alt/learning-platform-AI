import { describe, expect, it } from 'vitest';

import { CONTENT_PACKS } from '../packs.js';
import { EXERCISES } from './index.js';

describe('exercise bank', () => {
  const skills = new Set<string>(CONTENT_PACKS.flatMap((pack) => pack.skills.map((skill) => skill.skill_id)));

  it('has unique ids and points every exercise at a real skill of its domain', () => {
    expect(new Set(EXERCISES.map((e) => e.id)).size).toBe(EXERCISES.length);
    for (const exercise of EXERCISES) {
      expect(skills.has(exercise.skill_id), exercise.id).toBe(true);
      const pack = CONTENT_PACKS.find((p) => p.domain_slug === exercise.domain_slug);
      expect(pack?.skills.some((s) => s.skill_id === (exercise.skill_id as string)), exercise.id).toBe(true);
    }
  });

  it('gives every exercise tests, hints and a solution (solutions are run by scripts/check-exercises.mts)', () => {
    for (const exercise of EXERCISES) {
      expect(exercise.tests.length, exercise.id).toBeGreaterThan(0);
      expect(exercise.hints.length, exercise.id).toBeGreaterThan(0);
      expect(exercise.solution.length, exercise.id).toBeGreaterThan(0);
    }
  });
});
