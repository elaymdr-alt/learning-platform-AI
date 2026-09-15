import type {
  CurriculumGraph,
  DomainSlug,
  LearningUnit,
  Question,
  QuestionVersion,
  Skill,
} from '@lpa/contracts';
import { clamp01, roundTo } from '@lpa/shared-kernel';

import { CONTENT_PACKS, MATERIALISED_PACKS, packByDomain } from './packs.js';
import { objectiveIdFor, type MaterialisedPack } from './materialise.js';
import type { AuthoredQuestion, AuthoredSkill, ContentPack } from './types.js';

/**
 * Runtime content library — the read side of the knowledge plane.
 *
 * Serves teaching material, the question pool and the curriculum graph to the
 * teaching loop. Selection here is deterministic and explainable: the same
 * request always yields the same item, and every choice states its reason.
 */

export interface SkillMaterial {
  readonly skill_id: string;
  readonly label: string;
  readonly explanation: string;
  readonly worked_example: string;
  readonly misconception_hint: string;
  readonly key_points: readonly string[];
}

export interface SelectedQuestion {
  readonly question: Question;
  readonly version: QuestionVersion;
  readonly options: readonly string[];
  readonly skill_id: string;
  readonly rule_id: string;
  readonly rationale: string;
}

export interface SelectQuestionInput {
  readonly skill_id: string;
  /** Where the learner currently is, used to pick a difficulty just above it. */
  readonly target_difficulty: number;
  /** Preference order over question formats; the first match wins. */
  readonly prefer_formats?: readonly string[];
  /**
   * Versions the learner has already answered, oldest first. Excluded while
   * unused items remain; once the pool is exhausted the least recently answered
   * item is re-served as spaced retrieval rather than dead-ending the session.
   */
  readonly exclude_version_ids?: readonly string[];
  /** Set false to demand a fresh item and accept running out of content. */
  readonly allow_repetition?: boolean;
}

export class ContentLibrary {
  private readonly packs: readonly MaterialisedPack[];
  private readonly authored: readonly ContentPack[];
  private readonly unitsBySkill = new Map<string, LearningUnit>();
  private readonly materialBySkill = new Map<string, SkillMaterial>();
  private readonly questionsBySkill = new Map<string, readonly { question: Question; version: QuestionVersion }[]>();
  private readonly optionsByVersion = new Map<string, readonly string[]>();
  private readonly skillsById = new Map<string, Skill>();
  /** objective id → skill id, derived from the authored packs, never parsed. */
  private readonly objectiveToSkill = new Map<string, string>();
  /** `skillId#sectionIndex` → content unit id, for citing taught material. */
  private readonly contentUnitRefs = new Map<string, string>();

  public constructor(
    packs: readonly MaterialisedPack[] = MATERIALISED_PACKS,
    authored: readonly ContentPack[] = CONTENT_PACKS,
  ) {
    this.packs = packs;
    this.authored = authored;

    // Authored packs are the index: the nesting of questions under skills is the
    // authoritative objective → skill mapping, so it is read rather than parsed
    // back out of the identifier (objective ids contain underscores themselves).
    for (const pack of authored) {
      for (const skill of pack.skills) {
        this.materialBySkill.set(skill.skill_id, materialOf(skill));
        for (const question of skill.questions) {
          this.objectiveToSkill.set(
            objectiveIdFor(skill.skill_id, question.capability_level),
            skill.skill_id,
          );
          if (question.options !== undefined) this.optionsByVersion.set(question.version_id, question.options);
        }
      }
    }

    for (const pack of packs) {
      for (const unit of pack.units) {
        for (const skillId of unit.skill_ids) this.unitsBySkill.set(skillId, unit);
      }
      for (const packSkill of pack.skills) this.skillsById.set(packSkill.skill_id, packSkill);
      for (const contentUnit of pack.content_units) {
        const skillId = contentUnit.skill_ids[0];
        if (skillId !== undefined) this.contentUnitRefs.set(`${skillId}#${contentUnit.chunk_index}`, contentUnit.content_unit_id);
      }
      for (const entry of pack.questions) {
        const skillId = this.objectiveToSkill.get(entry.question.objective_id);
        if (skillId === undefined) continue;
        this.questionsBySkill.set(skillId, [...(this.questionsBySkill.get(skillId) ?? []), entry]);
      }
    }
  }

  /** Domains that actually have content, in pack order. */
  public domains(): readonly DomainSlug[] {
    return [...new Set(this.packs.map((pack) => pack.domain_slug))];
  }

  public packsForAll(): readonly MaterialisedPack[] {
    return this.packs;
  }

  public packsFor(domainSlug: string): readonly MaterialisedPack[] {
    return this.packs.filter((pack) => pack.domain_slug === domainSlug);
  }

  /** Units of a domain, in curriculum order (declaration order). */
  public units(domainSlug: string): readonly LearningUnit[] {
    return this.packsFor(domainSlug).flatMap((pack) => pack.units);
  }

  public allUnits(): readonly LearningUnit[] {
    return this.packs.flatMap((pack) => pack.units);
  }

  public graph(domainSlug: string): CurriculumGraph | undefined {
    const pack = this.packsFor(domainSlug)[0];
    return pack?.graph;
  }

  public unitForSkill(skillId: string): LearningUnit | undefined {
    return this.unitsBySkill.get(skillId);
  }

  public skill(skillId: string): Skill | undefined {
    return this.skillsById.get(skillId);
  }

  public material(skillId: string): SkillMaterial | undefined {
    return this.materialBySkill.get(skillId);
  }

  public optionsFor(versionId: string): readonly string[] {
    return this.optionsByVersion.get(versionId) ?? [];
  }

  public questionsFor(skillId: string): readonly { question: Question; version: QuestionVersion }[] {
    return this.questionsBySkill.get(skillId) ?? [];
  }

  public sourceFor(domainSlug: string): MaterialisedPack['source'] | undefined {
    return packByDomain(domainSlug)?.source;
  }

  /**
   * Deterministic item selection.
   *
   * Order: prefer an allowed format, then closeness to the target difficulty,
   * then higher discrimination, then version id. Re-served items are excluded,
   * so a learner never answers the same item twice in a row — and when the pool
   * is exhausted the caller is told why rather than handed a duplicate.
   */
  public selectQuestion(input: SelectQuestionInput): SelectedQuestion | undefined {
    const answered = input.exclude_version_ids ?? [];
    const available = this.questionsFor(input.skill_id).filter(
      (entry) => entry.question.status === 'validated' && entry.version.validation_status === 'accepted',
    );
    if (available.length === 0) return undefined;

    const unused = available.filter((entry) => !answered.includes(entry.version.version_id));
    const repeated = unused.length === 0 && input.allow_repetition !== false;
    const viable = repeated ? available : unused;
    if (viable.length === 0) return undefined;

    const preferred =
      input.prefer_formats === undefined
        ? viable
        : viable.filter((entry) => input.prefer_formats?.includes(entry.question.format) === true);
    const candidates = preferred.length > 0 ? preferred : viable;

    const target = clamp01(input.target_difficulty);
    // On a repeat pass the item that was served longest ago is preferred, so
    // retrieval spacing follows the evidence log rather than identifier order.
    const oldestFirst = new Map(answered.map((versionId, index) => [versionId, index]));
    const best = [...candidates].sort((left, right) => {
      if (repeated) {
        const leftAge = oldestFirst.get(left.version.version_id) ?? Number.MAX_SAFE_INTEGER;
        const rightAge = oldestFirst.get(right.version.version_id) ?? Number.MAX_SAFE_INTEGER;
        if (leftAge !== rightAge) return leftAge - rightAge;
      }
      const leftDistance = Math.abs(left.version.difficulty - target);
      const rightDistance = Math.abs(right.version.difficulty - target);
      if (leftDistance !== rightDistance) return leftDistance - rightDistance;
      const leftDiscrimination = left.version.discrimination ?? 0;
      const rightDiscrimination = right.version.discrimination ?? 0;
      if (leftDiscrimination !== rightDiscrimination) return rightDiscrimination - leftDiscrimination;
      return left.version.version_id.localeCompare(right.version.version_id);
    })[0];
    if (best === undefined) return undefined;

    return {
      question: best.question,
      version: best.version,
      options: this.optionsFor(best.version.version_id),
      skill_id: input.skill_id,
      rule_id: repeated
        ? 'L4.spaced_repetition'
        : preferred.length > 0
          ? 'L1.format_preference'
          : 'L2.difficulty_match',
      rationale:
        `selected ${best.version.version_id} (difficulty ${roundTo(best.version.difficulty, 2)}) ` +
        `for target difficulty ${roundTo(target, 2)} from ${viable.length} candidate item(s)` +
        (repeated ? '; every item for this skill was already answered, so the oldest is re-served' : ''),
    };
  }

  /**
   * The skill an objective belongs to.
   *
   * Derived from the authored nesting (questions are declared under their skill),
   * so a scored answer can always be attributed to a skill without parsing the
   * identifier.
   */
  public skillForObjective(objectiveId: string): string | undefined {
    return this.objectiveToSkill.get(objectiveId);
  }

  /** Retrieval-corpus reference for a teaching section of a skill. */
  public contentUnitRef(skillId: string, sectionIndex: number): string {
    return this.contentUnitRefs.get(`${skillId}#${sectionIndex}`) ?? skillId;
  }

  public contentUnits(): MaterialisedPack['content_units'] {
    return this.packs.flatMap((pack) => pack.content_units);
  }

  /** Teaching material for the skill an `explain` or `worked_example` acts on. */
  public materialFor(skillId: string): SkillMaterial | undefined {
    return this.material(skillId);
  }

  public authoredQuestion(versionId: string): AuthoredQuestion | undefined {
    for (const pack of this.authored) {
      for (const skill of pack.skills) {
        const found = skill.questions.find((question) => question.version_id === versionId);
        if (found !== undefined) return found;
      }
    }
    return undefined;
  }

  /** The skill that authored a question version, via the authored nesting. */
  public skillIdForVersion(versionId: string): string | undefined {
    for (const pack of this.authored) {
      for (const skill of pack.skills) {
        if (skill.questions.some((question) => question.version_id === versionId)) return skill.skill_id;
      }
    }
    return undefined;
  }
}

function materialOf(skill: AuthoredSkill): SkillMaterial {
  return {
    skill_id: skill.skill_id,
    label: skill.label,
    explanation: skill.explanation,
    worked_example: skill.worked_example,
    misconception_hint: skill.misconception_hint,
    key_points: [...skill.key_points],
  };
}

/** Default library over the shipped packs. */
export const defaultContentLibrary = new ContentLibrary();
