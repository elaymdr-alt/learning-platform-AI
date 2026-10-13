import type {
  ActivityType,
  AssessmentCapabilityLevel,
  CapabilityAspect,
  Difficulty,
  DomainSlug,
  MasteryCriteria,
  QuestionFormat,
  ReviewPolicy,
} from '@lpa/contracts';

/**
 * Authored content — the executable half of the knowledge plane.
 *
 * Master §10 and phase 03 §16 separate *generation* (probabilistic, and blocked
 * on a paid provider) from *content* (the material a learner is taught from).
 * This package ships authored content so the teaching loop can actually run
 * end-to-end without a model, and so an approved provider later has something
 * real to generate against rather than an empty schema.
 *
 * Everything here is declarative: packs are data, and `materialise.ts` turns a
 * pack into validated contract records. Authored material is the source of
 * truth for the runtime library; the database stores only schema-pure records.
 */

export type SkillRef = `skl_${string}`;
export type UnitRef = `unt_${string}`;

export interface AuthoredQuestion {
  /** Deterministic identifiers keep fixtures and evaluation datasets stable. */
  readonly question_id: `qst_${string}`;
  readonly version_id: `qvr_${string}`;
  readonly prompt: string;
  /**
   * The answer the deterministic scorer compares against. It must contain at
   * least one token of two or more characters, because the tokeniser drops
   * single-character tokens (see `@lpa/shared-kernel/text.ts`).
   */
  readonly expected_answer: string;
  readonly rubric: readonly string[];
  readonly difficulty: number;
  readonly discrimination?: number;
  readonly format: QuestionFormat;
  readonly capability_level: AssessmentCapabilityLevel;
  /**
   * Presented to the learner for multiple-choice formats. Not persisted on the
   * question version: the contract carries prompt, expected answer and rubric
   * only, and options are authored presentation metadata.
   */
  readonly options?: readonly string[];
}

export interface AuthoredSkill {
  readonly skill_id: SkillRef;
  readonly label: string;
  readonly capability_aspects: readonly CapabilityAspect[];
  /** Taught by `explain`. Written for a learner who has not met the concept. */
  readonly explanation: string;
  /** Taught by `worked_example`. A complete, correct, short demonstration. */
  readonly worked_example: string;
  /** Deterministic feedback shown after an incorrect answer. */
  readonly misconception_hint: string;
  readonly key_points: readonly string[];
  readonly questions: readonly AuthoredQuestion[];
}

export interface AuthoredUnit {
  readonly unit_id: UnitRef;
  readonly title: string;
  readonly objective: string;
  readonly skill_ids: readonly SkillRef[];
  readonly prerequisite_unit_ids: readonly UnitRef[];
  readonly difficulty: Difficulty;
  readonly target_capability: number;
  readonly estimated_minutes: number;
  readonly exit_criteria: string;
  readonly mastery_criteria: MasteryCriteria;
  readonly expected_evidence: readonly string[];
  readonly suggested_activity_types: readonly ActivityType[];
  readonly review_policy?: ReviewPolicy;
}

export interface AuthoredSource {
  readonly source_id: `src_${string}`;
  readonly title: string;
  readonly uri: string;
  readonly version_label: string;
  readonly license: string;
}

export interface ContentPack {
  readonly pack_id: string;
  readonly domain_slug: DomainSlug;
  readonly title: string;
  readonly language: string;
  /**
   * Who wrote it. Defaults to `human`. `model` marks a machine-drafted pack: it is stamped
   * `generated_by: 'model'` / `method: 'model'` on every record so a reviewer can tell drafts
   * from hand-authored material, and it stays a draft until a person has reviewed it.
   */
  readonly origin?: 'human' | 'model';
  readonly source: AuthoredSource;
  readonly units: readonly AuthoredUnit[];
  readonly skills: readonly AuthoredSkill[];
}
