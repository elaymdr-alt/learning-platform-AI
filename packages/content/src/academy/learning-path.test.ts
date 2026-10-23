import { describe, expect, it } from 'vitest';

import { ACADEMY_CATALOG } from './catalog.js';
import { COURSE_EDGES, PENDING_PLACEMENT, type Requirement } from './graph.js';
import { LEARNING_PATH } from './learning-path.js';
import { academySkillById } from './skills.js';

const order = LEARNING_PATH.flatMap((stage) => stage.courses.map((course) => course.id));
const requiredCourses = (requirement: Requirement): { courses: string[]; any: boolean } => {
  const skills = 'all' in requirement ? requirement.all : requirement.any;
  const courses = [...new Set(skills.map((id) => academySkillById(id)?.course_id).filter((id): id is string => id !== undefined))];
  return { courses, any: 'any' in requirement };
};

describe('the recommended learning path', () => {
  it('names only real courses, each once', () => {
    for (const id of order) expect(ACADEMY_CATALOG.some((c) => c.id === id), id).toBe(true);
    expect(new Set(order).size).toBe(order.length);
  });

  it('puts every course after the courses it hard-requires', () => {
    for (const edge of COURSE_EDGES) {
      if (edge.kind !== 'hard' || !order.includes(edge.course)) continue;
      const { courses, any } = requiredCourses(edge.requires);
      const before = courses.filter((id) => order.indexOf(id) !== -1 && order.indexOf(id) < order.indexOf(edge.course));
      expect(any ? before.length > 0 : before.length === courses.length, `${edge.course} needs ${courses.join(', ')}`).toBe(true);
    }
  });

  it('leaves out no course that is on a track, except the one the owner has not placed', () => {
    const missing = ACADEMY_CATALOG.map((c) => c.id).filter((id) => !order.includes(id) && !PENDING_PLACEMENT.has(id));
    expect(missing).toEqual([]);
  });

  it('gives every stage a goal and every course a reason, and begins with the foundations', () => {
    for (const stage of LEARNING_PATH) {
      expect(stage.goal.length, stage.id).toBeGreaterThan(10);
      for (const course of stage.courses) expect(course.why.length, course.id).toBeGreaterThan(10);
    }
    expect(order[0]).toBe('programming-foundations');
  });
});
