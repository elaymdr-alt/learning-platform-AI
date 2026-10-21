import { EXERCISES } from '../exercises/index.js';

import { ALL_LAB_LINKS } from './lab-links.js';
import type { LabSkillLink } from './lab-skill-map.js';
import { ACADEMY_COURSES } from './courses/index.js';
import type { AcademyCourseContent } from './types.js';

/**
 * Academy skills: the unit the assessor measures.
 *
 * One skill = one chapter of an academy course, so its id IS the chapter id (`python-c7`). That
 * grain is deliberate: a chapter is 2-5 lessons that teach one coherent capability, which is
 * coarse enough to gather real evidence (12+ quiz items, labs) and fine enough to say what to
 * study next. Evidence for a skill comes from its lessons' quizzes, the labs mapped to it
 * (`lab-skill-map.ts`), and later explain-back and teacher signals.
 */
export interface AcademySkill {
  readonly skill_id: string;
  readonly course_id: string;
  /** 1-based position of the chapter inside its course (the natural order). */
  readonly chapter_index: number;
  readonly title: string;
  readonly summary: string;
  readonly lesson_ids: readonly string[];
  /** Quiz items across the skill's lessons: the objective evidence available without a lab. */
  readonly quiz_items: number;
  /** Labs that train this skill (primary or additional). */
  readonly lab_ids: readonly string[];
  readonly minutes: number;
}

export function buildAcademySkills(courses: readonly AcademyCourseContent[], labs: readonly LabSkillLink[] = ALL_LAB_LINKS): readonly AcademySkill[] {
  const labsBySkill = new Map<string, string[]>();
  for (const link of labs) {
    for (const skillId of [...(link.skill_id === null ? [] : [link.skill_id]), ...link.extra_skill_ids]) {
      labsBySkill.set(skillId, [...(labsBySkill.get(skillId) ?? []), link.exercise_id]);
    }
  }
  return courses.flatMap((course) =>
    course.chapters.map((chapter, index) => ({
      skill_id: chapter.id,
      course_id: course.id,
      chapter_index: index + 1,
      title: chapter.title,
      summary: chapter.summary,
      lesson_ids: chapter.lessons.map((lesson) => lesson.id),
      quiz_items: chapter.lessons.reduce((total, lesson) => total + lesson.quiz.length, 0),
      lab_ids: labsBySkill.get(chapter.id) ?? [],
      minutes: chapter.lessons.reduce((total, lesson) => total + lesson.minutes, 0),
    })),
  );
}

export const ACADEMY_SKILLS: readonly AcademySkill[] = buildAcademySkills(ACADEMY_COURSES);

const skillsById = new Map(ACADEMY_SKILLS.map((skill) => [skill.skill_id, skill]));
const skillByLesson = new Map(ACADEMY_SKILLS.flatMap((skill) => skill.lesson_ids.map((lessonId) => [lessonId, skill.skill_id] as const)));

export function academySkillById(skillId: string): AcademySkill | undefined {
  return skillsById.get(skillId);
}

export function skillOfLesson(lessonId: string): string | undefined {
  return skillByLesson.get(lessonId);
}

/** Skills an exercise trains, primary first; empty when the exercise is deliberately unmapped. */
export function skillsOfExercise(exerciseId: string): readonly string[] {
  const link = ALL_LAB_LINKS.find((entry) => entry.exercise_id === exerciseId);
  if (link === undefined) return [];
  return [...(link.skill_id === null ? [] : [link.skill_id]), ...link.extra_skill_ids];
}

/** Exercises that no academy chapter teaches (a finding about the content, not an error). */
export function unmappedExercises(): readonly string[] {
  return EXERCISES.filter((exercise) => skillsOfExercise(exercise.id).length === 0).map((exercise) => exercise.id);
}
