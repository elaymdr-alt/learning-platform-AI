import { describe, expect, it } from 'vitest';

import { ACADEMY_CATALOG } from './catalog.js';
import { ACADEMY_COURSES } from './courses/index.js';
import { EXERCISES } from '../exercises/index.js';
import { ALL_LAB_LINKS as LAB_SKILL_MAP } from './lab-links.js';
import { ACADEMY_SKILLS, academySkillById, buildAcademySkills, skillOfLesson, skillsOfExercise, unmappedExercises } from './skills.js';

describe('academy skills (one skill = one chapter)', () => {
  it('has exactly one skill per chapter of every catalog course, ids unique', () => {
    // Every written course is in the catalog (a catalog course may still be waiting for its lessons).
    const catalogIds = new Set(ACADEMY_CATALOG.map((c) => c.id));
    for (const course of ACADEMY_COURSES) expect(catalogIds.has(course.id), course.id).toBe(true);
    const chapters = ACADEMY_COURSES.reduce((n, c) => n + c.chapters.length, 0);
    expect(ACADEMY_SKILLS).toHaveLength(chapters);
    expect(new Set(ACADEMY_SKILLS.map((s) => s.skill_id)).size).toBe(chapters);
    for (const course of ACADEMY_COURSES) {
      const own = ACADEMY_SKILLS.filter((s) => s.course_id === course.id);
      expect(own.map((s) => s.chapter_index)).toEqual(course.chapters.map((_, i) => i + 1));
    }
  });

  it('puts every lesson under exactly one skill, with enough quiz evidence', () => {
    const lessons = ACADEMY_COURSES.flatMap((c) => c.chapters.flatMap((ch) => ch.lessons.map((l) => ({ id: l.id, chapter: ch.id }))));
    for (const lesson of lessons) expect(skillOfLesson(lesson.id)).toBe(lesson.chapter);
    expect(new Set(ACADEMY_SKILLS.flatMap((s) => s.lesson_ids)).size).toBe(lessons.length);
    // 2 lessons x 4 questions is the smallest chapter: below 8 items no honest estimate exists. A mirrored course
    // may keep one upstream lecture as a single-lesson chapter, so the floor scales with the lesson count.
    for (const skill of ACADEMY_SKILLS) {
      expect(skill.quiz_items, skill.skill_id).toBeGreaterThanOrEqual(Math.min(8, skill.lesson_ids.length * 4));
    }
  });

  it('maps every exercise exactly once, to real skills of its own course', () => {
    expect(LAB_SKILL_MAP.map((l) => l.exercise_id).sort()).toEqual(EXERCISES.map((e) => e.id).sort());
    for (const link of LAB_SKILL_MAP) {
      const exercise = EXERCISES.find((e) => e.id === link.exercise_id)!;
      for (const id of [...(link.skill_id === null ? [] : [link.skill_id]), ...link.extra_skill_ids]) {
        const skill = academySkillById(id);
        expect(skill, `${link.exercise_id} -> ${id}`).toBeDefined();
        if (exercise.course !== undefined) expect(skill!.course_id, link.exercise_id).toBe(exercise.course);
      }
      if (link.skill_id !== null) expect(link.confidence).toBeGreaterThanOrEqual(0.7);
    }
  });

  it('pins the exercises left unmapped on purpose (a content gap must be a deliberate decision)', () => {
    // fin-backtest: finance-only track, no academy chapter; lab-android-kotlin: the Android
    // lifecycle is not taught by any chapter of the Kotlin course (a gap to fill in the content).
    expect([...unmappedExercises()].sort()).toEqual(['fin-backtest', 'lab-android-kotlin']);
  });

  it('exposes labs on the skills they train', () => {
    expect(skillsOfExercise('lab-rag')).toEqual(['rag-c2', 'rag-c3', 'rag-c4']);
    expect(academySkillById('rag-c3')!.lab_ids).toContain('lab-rag');
    expect(skillsOfExercise('does-not-exist')).toEqual([]);
  });

  it('derives skills from any course list (pure)', () => {
    expect(buildAcademySkills([], [])).toEqual([]);
  });
});
