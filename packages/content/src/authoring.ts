import type {
  ActivityType,
  AssessmentCapabilityLevel,
  CapabilityAspect,
  Difficulty,
  DomainSlug,
  MasteryCriteria,
} from '@lpa/contracts';

import type { AuthoredQuestion, AuthoredSkill, AuthoredUnit, ContentPack, SkillRef, UnitRef } from './types.js';

/**
 * A compact way to write a course.
 *
 * A course author supplies teaching content and questions; everything mechanical — ids, the
 * prerequisite chain, difficulty, mastery criteria, suggested activities, the position of the
 * correct multiple-choice option — is derived here, so the hundreds of records a course needs
 * cannot drift apart. The output is an ordinary `ContentPack`: it goes through the same
 * `materialisePack` and the same `content.test.ts` checks as every other pack.
 *
 * Writing questions for the deterministic scorer: it compares *words* (lower-cased, punctuation
 * stripped, one-letter words and stop words ignored). So a good expected answer is one to four
 * distinctive words, never a single letter or digit ("5" is dropped; write "five" or "50"), and a
 * multiple-choice distractor must not contain all of the correct answer's words.
 */

export const COURSE_MASTERY: MasteryCriteria = {
  required_aspects: ['knowledge', 'practical_skill'],
  mastery_threshold: 0.7,
  min_evidence_count: 4,
  min_confidence: 0.4,
  allow_assessment_gate: true,
};

type Level = AssessmentCapabilityLevel;

/** A question as an author writes it; ids and option order are added by `defineUnits`. */
export interface QuestionSpec {
  readonly format: 'short_answer' | 'multiple_choice';
  readonly prompt: string;
  readonly answer: string;
  readonly rubric: readonly string[];
  readonly distractors: readonly string[];
  readonly level: Level;
  readonly difficulty: number;
}

const asList = (rubric: string | readonly string[]): readonly string[] =>
  typeof rubric === 'string' ? [rubric] : rubric;

/** A question the learner answers by typing a short term or phrase. */
export function sa(
  prompt: string,
  answer: string,
  rubric: string | readonly string[],
  level: Level = 'memorization',
  difficulty = 0.3,
): QuestionSpec {
  return { format: 'short_answer', prompt, answer, rubric: asList(rubric), distractors: [], level, difficulty };
}

/** A multiple-choice question: the correct answer plus exactly three plausible wrong ones. */
export function mc(
  prompt: string,
  answer: string,
  distractors: readonly [string, string, string],
  rubric: string | readonly string[],
  level: Level = 'understanding',
  difficulty = 0.45,
): QuestionSpec {
  return { format: 'multiple_choice', prompt, answer, rubric: asList(rubric), distractors, level, difficulty };
}

export interface UnitSpec {
  /** Short kebab-case id, unique in the course (`tokens`, `attention`). */
  readonly slug: string;
  readonly title: string;
  readonly objective: string;
  readonly exit: string;
  readonly minutes: number;
  /** Defaults to a gentle ramp: the first two units introductory, the last two advanced. */
  readonly difficulty?: Difficulty;
  /** Slugs this unit needs. Defaults to the previous unit. */
  readonly needs?: readonly string[];
  readonly aspects?: readonly CapabilityAspect[];
  readonly activities?: readonly ActivityType[];
  // The skill taught by the unit.
  readonly label: string;
  readonly explanation: string;
  readonly example: string;
  readonly hint: string;
  readonly points: readonly string[];
  readonly questions: readonly QuestionSpec[];
}

function rampFor(index: number, count: number): Difficulty {
  if (index < 2) return 'introductory';
  return index >= count - 2 ? 'advanced' : 'intermediate';
}

const ACTIVITIES: Readonly<Record<Difficulty, readonly ActivityType[]>> = {
  introductory: ['explain', 'worked_example', 'guided_practice'],
  intermediate: ['explain', 'guided_practice', 'problem_solving'],
  advanced: ['worked_example', 'independent_practice', 'problem_solving'],
  expert: ['independent_practice', 'problem_solving', 'review'],
};

/** Places the correct option at a rotating position so its place never gives the answer away. */
function optionsFor(spec: QuestionSpec, rotation: number): readonly string[] {
  const slot = rotation % (spec.distractors.length + 1);
  return [...spec.distractors.slice(0, slot), spec.answer, ...spec.distractors.slice(slot)];
}

/**
 * Expands unit specs into units and skills. `prefix` forms every id (`unt_<prefix>-<slug>`),
 * `firstNeeds` lets a block of units extend an existing chain (Python's extension), and
 * `startRotation` keeps option positions varied across blocks.
 */
export function defineUnits(
  prefix: string,
  specs: readonly UnitSpec[],
  firstNeeds: readonly UnitRef[] = [],
  startRotation = 0,
): { readonly units: readonly AuthoredUnit[]; readonly skills: readonly AuthoredSkill[] } {
  let rotation = startRotation;
  const unitRef = (slug: string): UnitRef => `unt_${prefix}-${slug}`;
  const skillRef = (slug: string): SkillRef => `skl_${prefix}-${slug}`;

  const units: AuthoredUnit[] = [];
  const skills: AuthoredSkill[] = [];

  specs.forEach((spec, index) => {
    const difficulty = spec.difficulty ?? rampFor(index, specs.length);
    const previous = specs[index - 1];
    const prerequisites: readonly UnitRef[] =
      spec.needs !== undefined
        ? spec.needs.map(unitRef)
        : previous !== undefined
          ? [unitRef(previous.slug)]
          : firstNeeds;

    units.push({
      unit_id: unitRef(spec.slug),
      title: spec.title,
      objective: spec.objective,
      skill_ids: [skillRef(spec.slug)],
      prerequisite_unit_ids: [...prerequisites],
      difficulty,
      target_capability: difficulty === 'introductory' ? 0.8 : 0.85,
      estimated_minutes: spec.minutes,
      exit_criteria: spec.exit,
      mastery_criteria: COURSE_MASTERY,
      expected_evidence:
        difficulty === 'introductory' ? ['activity_completion', 'assessment_result'] : ['activity_completion', 'problem_solving'],
      suggested_activity_types: [...(spec.activities ?? ACTIVITIES[difficulty])],
    });

    const questions: AuthoredQuestion[] = spec.questions.map((question, number) => {
      const base = `${prefix}-${spec.slug}-${number + 1}`;
      rotation += 1;
      return {
        question_id: `qst_${base}`,
        version_id: `qvr_${base}-1`,
        prompt: question.prompt,
        expected_answer: question.answer,
        rubric: [...question.rubric],
        difficulty: question.difficulty,
        format: question.format,
        capability_level: question.level,
        ...(question.format === 'multiple_choice' ? { options: [...optionsFor(question, rotation)] } : {}),
      };
    });

    skills.push({
      skill_id: skillRef(spec.slug),
      label: spec.label,
      capability_aspects: [...(spec.aspects ?? (difficulty === 'introductory' ? ['knowledge', 'conceptual_understanding'] : ['conceptual_understanding', 'practical_skill']))],
      explanation: spec.explanation,
      worked_example: spec.example,
      misconception_hint: spec.hint,
      key_points: [...spec.points],
      questions,
    });
  });

  return { units, skills };
}

export interface CourseSpec {
  readonly domain: DomainSlug;
  /** Used for every id: `unt_<prefix>-…`. Defaults to the domain slug. */
  readonly prefix?: string;
  readonly title: string;
  readonly units: readonly UnitSpec[];
}

/**
 * A complete pack for a domain. `origin` is `model`: these courses are written by an AI assistant
 * and checked by the deterministic content tests, not by a subject-matter expert, and every record
 * says so until a person reviews them.
 */
export function defineCourse(spec: CourseSpec): ContentPack {
  const prefix = spec.prefix ?? spec.domain;
  const { units, skills } = defineUnits(prefix, spec.units);
  return {
    pack_id: `${prefix}-course`,
    domain_slug: spec.domain,
    title: spec.title,
    language: 'en',
    origin: 'model',
    source: {
      source_id: `src_${prefix}-course`,
      title: `${spec.title} (written by Claude, checked by the deterministic content tests, awaiting expert review)`,
      uri: `internal://content/${prefix}-course`,
      version_label: '1.0.0',
      license: 'internal',
    },
    units,
    skills,
  };
}
