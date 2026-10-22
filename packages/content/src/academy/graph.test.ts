import { describe, expect, it } from 'vitest';

import { ACADEMY_CATALOG } from './catalog.js';
import { ACADEMY_COURSES } from './courses/index.js';
import { COURSE_EDGES, DEFAULT_PROFILE, PENDING_PLACEMENT, courseDepth, IN_COURSE_PREDECESSORS, SKILL_PREREQUISITES, TRACKS, requirementSkills, studyOrder, validateGraph, type LearnerProfile, type Requirement } from './graph.js';
import { ACADEMY_SKILLS, academySkillById } from './skills.js';

const holds = (requirement: Requirement, placed: ReadonlySet<string>): boolean => ('all' in requirement ? requirement.all.every((s) => placed.has(s)) : requirement.any.some((s) => placed.has(s)));


describe('academy prerequisite graph', () => {
  it('references only real skills and has no cycle', () => {
    expect(validateGraph()).toEqual({ unknown_skills: [], cycle: [] });
    expect(SKILL_PREREQUISITES.size).toBe(ACADEMY_SKILLS.length);
  });

  it('keeps every authored edge consistent with the content', () => {
    for (const edge of COURSE_EDGES) {
      const course = ACADEMY_COURSES.find((c) => c.id === edge.course);
      // A course that is in the catalog but not written yet has edges ready; they are checked once it exists.
      if (course === undefined) {
        expect(ACADEMY_CATALOG.some((c) => c.id === edge.course), edge.course).toBe(true);
        continue;
      }
      expect(edge.from_chapter).toBeGreaterThanOrEqual(1);
      expect(edge.from_chapter).toBeLessThanOrEqual(course!.chapters.length);
      expect(edge.reason.length).toBeGreaterThan(20);
      for (const id of requirementSkills(edge.requires)) {
        expect(academySkillById(id)?.course_id, `${edge.course} <- ${id}`).not.toBe(edge.course);
      }
    }
  });

  it('only lists earlier chapters as in-course predecessors', () => {
    for (const [courseId, chapters] of Object.entries(IN_COURSE_PREDECESSORS)) {
      const built = ACADEMY_COURSES.find((c) => c.id === courseId);
      if (built === undefined) continue;
      const count = built.chapters.length;
      for (const [chapter, before] of Object.entries(chapters)) {
        expect(Number(chapter)).toBeLessThanOrEqual(count);
        for (const n of before) expect(n).toBeLessThan(Number(chapter));
      }
    }
  });

  it('assigns every course to at least one track', () => {
    const inTracks = new Set(Object.values(TRACKS).flat());
    for (const course of ACADEMY_COURSES) {
      // A course may be built and catalogued while the owner has not decided its place in a track yet; it stays out of
      // the study order until then, so the existing order does not move behind the owner's back.
      if (PENDING_PLACEMENT.has(course.id)) continue;
      expect(inTracks.has(course.id), course.id).toBe(true);
    }
    for (const id of inTracks) expect(ACADEMY_CATALOG.some((c) => c.id === id), id).toBe(true);
  });
});

describe('studyOrder', () => {
  const index = (order: readonly string[], id: string): number => order.indexOf(id);

  it('orders all 161 skills so each comes after its hard prerequisites', () => {
    const order = studyOrder();
    const pending = ACADEMY_SKILLS.filter((s) => PENDING_PLACEMENT.has(s.course_id)).length;
    expect(order).toHaveLength(ACADEMY_SKILLS.length - pending);
    expect(new Set(order).size).toBe(order.length);
    const placed = new Set<string>();
    for (const id of order) {
      for (const requirement of SKILL_PREREQUISITES.get(id)!.hard) expect(holds(requirement, placed), `${id} before its prerequisites`).toBe(true);
      placed.add(id);
    }
  });

  it('is deterministic', () => {
    expect(studyOrder()).toEqual(studyOrder());
  });

  it('follows the evidence-based dependencies', () => {
    const order = studyOrder();
    expect(index(order, 'javascript-c4')).toBeLessThan(index(order, 'dsa-c1'));
    expect(index(order, 'python-c4')).toBeLessThan(index(order, 'ml-foundations-c3'));
    expect(index(order, 'llm-prompting-c3')).toBeLessThan(index(order, 'ai-agents-c1'));
    expect(index(order, 'react-c5')).toBeLessThan(index(order, 'mobile-c1'));
    expect(index(order, 'javascript-c6')).toBeLessThan(index(order, 'typescript-c1'));
  });

  it('keeps a chapter after the one before it unless the course declares it independent', () => {
    const order = studyOrder();
    expect(index(order, 'python-c3')).toBeLessThan(index(order, 'python-c4'));
    // ui-ux chapter 4 only needs the page-structure chapter, not forms.
    expect(IN_COURSE_PREDECESSORS['ui-ux']?.[4]).toEqual([2]);
  });

  it('plans only the wanted tracks plus what they strictly need', () => {
    const aiOnly: LearnerProfile = { ...DEFAULT_PROFILE, track_weights: { foundations: 0, frontend: 0, backend: 0, ai: 1, mobile: 0 } };
    const order = studyOrder(aiOnly);
    const courses = new Set(order.map((id) => academySkillById(id)!.course_id));
    expect(courses).toEqual(new Set(TRACKS.ai.filter((id) => ACADEMY_COURSES.some((c) => c.id === id))));
    expect(order.length).toBeLessThan(ACADEMY_SKILLS.length);
    expect(index(order, 'llm-prompting-c3')).toBeLessThan(index(order, 'ai-agents-c1'));
  });

  it('pulls in an out-of-track course only when a hard prerequisite needs it', () => {
    const mobileOnly: LearnerProfile = { ...DEFAULT_PROFILE, track_weights: { foundations: 0, frontend: 0, backend: 0, ai: 0, mobile: 1 } };
    const courses = new Set(studyOrder(mobileOnly).map((id) => academySkillById(id)!.course_id));
    expect(courses.has('javascript')).toBe(true);
    expect(courses.has('react')).toBe(true);
    expect(courses.has('sql')).toBe(false);
  });

  it('lets the wanted track decide between courses of the same depth', () => {
    // programming-foundations and html-css can both be started cold; the heavier track goes first.
    const frontendFirst: LearnerProfile = { ...DEFAULT_PROFILE, track_weights: { foundations: 0.2, frontend: 1, backend: 0, ai: 0, mobile: 0 } };
    const order = studyOrder(frontendFirst);
    expect(index(order, 'html-css-c1')).toBeLessThan(index(order, 'programming-foundations-c1'));
    const foundationsFirst: LearnerProfile = { ...DEFAULT_PROFILE, track_weights: { foundations: 1, frontend: 0.2, backend: 0, ai: 0, mobile: 0 } };
    const other = studyOrder(foundationsFirst);
    expect(index(other, 'programming-foundations-c1')).toBeLessThan(index(other, 'html-css-c1'));
  });
});

describe('course depth and the default curriculum', () => {
  it('derives depth from the edges (foundations 0, specialities deeper)', () => {
    expect(courseDepth('programming-foundations')).toBe(0);
    expect(courseDepth('html-css')).toBe(0);
    expect(courseDepth('python')).toBe(1);
    expect(courseDepth('ai-agents')).toBeGreaterThan(courseDepth('llm-prompting'));
    expect(courseDepth('mobile')).toBeGreaterThan(courseDepth('react'));
  });

  it('starts a beginner with foundations, not with a speciality', () => {
    const order = studyOrder();
    const firstCourses = order.map((id) => academySkillById(id)!.course_id).filter((c, i, a) => a.indexOf(c) === i);
    expect(firstCourses[0]).toBe('programming-foundations');
    const first = (course: string): number => order.findIndex((id) => academySkillById(id)!.course_id === course);
    expect(first('programming-foundations')).toBeLessThan(first('python'));
    expect(first('python')).toBeLessThan(first('llm-prompting'));
    expect(first('llm-prompting')).toBeLessThan(first('ai-agents'));
    expect(first('javascript')).toBeLessThan(first('react'));
    expect(first('react')).toBeLessThan(first('mobile'));
  });
});
