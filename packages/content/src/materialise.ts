import type {
  Concept,
  CurriculumGraph,
  EducationalSource,
  LearningUnit,
  Question,
  QuestionVersion,
  Skill,
  ContentUnit,
} from '@lpa/contracts';

import type { AuthoredQuestion, AuthoredSkill, ContentPack } from './types.js';

/**
 * Turns declarative packs into validated contract records.
 *
 * Authored content is deliberately stamped with a fixed authoring timestamp and
 * `method: 'human'` provenance: a deterministic, reproducible record set is a
 * precondition for the evaluation harness (phase 11 §16), and it keeps a
 * reviewer able to tell generated content from authored content at a glance.
 */

export const CONTENT_AUTHORED_AT = '2026-01-01T00:00:00.000Z';
export const CONTENT_AUTHORING_VERSION = 'content@1.0.0';
export const SCHEMA_VERSION = '1.0.0';

export function authoredMeta(
  producedBy: string,
  at: string = CONTENT_AUTHORED_AT,
  method: 'human' | 'model' = 'human',
) {
  return {
    schema_version: SCHEMA_VERSION,
    created_at: at,
    provenance: {
      produced_by: producedBy,
      producer_version: CONTENT_AUTHORING_VERSION,
      method,
    },
    audit_ref: {
      audit_id: `authoring:${producedBy}`,
      actor: 'content-authoring',
      recorded_at: at,
    },
  };
}

export interface MaterialisedPack {
  readonly pack_id: string;
  readonly domain_slug: ContentPack['domain_slug'];
  readonly graph: CurriculumGraph;
  readonly units: readonly LearningUnit[];
  readonly skills: readonly Skill[];
  readonly concepts: readonly Concept[];
  readonly questions: readonly { readonly question: Question; readonly version: QuestionVersion }[];
  readonly source: EducationalSource;
  readonly content_units: readonly ContentUnit[];
}

export function conceptIdFor(skillId: string): string {
  return `cnc_${skillId.replace(/^skl_/, '')}`;
}

export function objectiveIdFor(skillId: string, level: string): string {
  return `obj_${skillId.replace(/^skl_/, '')}_${level}`;
}

const DEFAULT_REVIEW_POLICY = {
  spaced_review: true,
  initial_interval_days: 3,
  interval_multiplier: 2,
  max_interval_days: 90,
  retention_floor: 0.6,
} as const;

/** Who wrote the pack: authored by hand, or drafted by a model (see `ContentPack.origin`). */
function originOf(pack: ContentPack): 'human' | 'model' {
  return pack.origin ?? 'human';
}

export function materialisePack(pack: ContentPack): MaterialisedPack {
  const units: LearningUnit[] = pack.units.map((unit) => ({
    unit_id: unit.unit_id,
    domain_slug: pack.domain_slug,
    title: unit.title,
    objective: unit.objective,
    skill_ids: [...unit.skill_ids],
    concept_ids: unit.skill_ids.map(conceptIdFor),
    prerequisite_unit_ids: [...unit.prerequisite_unit_ids],
    target_capability: unit.target_capability,
    difficulty: unit.difficulty,
    expected_evidence: [...unit.expected_evidence],
    suggested_activity_types: [...unit.suggested_activity_types],
    mastery_criteria: unit.mastery_criteria,
    review_policy: unit.review_policy ?? DEFAULT_REVIEW_POLICY,
    exit_criteria: unit.exit_criteria,
    estimated_minutes: unit.estimated_minutes,
    status: 'published',
    ...authoredMeta(`curriculum:${pack.pack_id}`, CONTENT_AUTHORED_AT, originOf(pack)),
  }));

  const skills: Skill[] = pack.skills.map((skill) => ({
    skill_id: skill.skill_id,
    domain_slug: pack.domain_slug,
    label: skill.label,
    capability_aspects: [...skill.capability_aspects],
    concept_ids: [conceptIdFor(skill.skill_id)],
    prerequisite_skill_ids: prerequisiteSkillIdsFor(pack, skill),
    status: 'canonical',
    ...authoredMeta(`skill:${pack.pack_id}`, CONTENT_AUTHORED_AT, originOf(pack)),
  }));

  const concepts: Concept[] = pack.skills.map((skill) => ({
    concept_id: conceptIdFor(skill.skill_id),
    domain_slug: pack.domain_slug,
    label: skill.label,
    description: skill.explanation,
    canonical_source_refs: [pack.source.source_id],
    status: 'canonical',
    ...authoredMeta(`concept:${pack.pack_id}`, CONTENT_AUTHORED_AT, originOf(pack)),
  }));

  const questions = pack.skills.flatMap((skill) =>
    skill.questions.map((authored) => materialiseQuestion(pack, skill, authored)),
  );

  const source: EducationalSource = {
    source_id: pack.source.source_id,
    title: pack.source.title,
    domain_slug: pack.domain_slug,
    authority: 'curated_course',
    uri: pack.source.uri,
    version_label: pack.source.version_label,
    language: pack.language,
    license: pack.source.license,
    ingested_at: CONTENT_AUTHORED_AT,
    status: 'indexed',
    ...authoredMeta(`source:${pack.pack_id}`, CONTENT_AUTHORED_AT, originOf(pack)),
  };

  const contentUnits: ContentUnit[] = pack.skills.flatMap((skill) =>
    contentUnitsFor(pack, skill),
  );

  return {
    pack_id: pack.pack_id,
    domain_slug: pack.domain_slug,
    graph: {
      graph_version: `${pack.pack_id}@1.0.0`,
      units,
      prerequisites: units.flatMap((unit) =>
        unit.prerequisite_unit_ids.map((prerequisiteId) => ({
          prerequisite_id: `prq_${prerequisiteId}-${unit.unit_id}`,
          from_unit_id: prerequisiteId,
          to_unit_id: unit.unit_id,
          strength: 'hard' as const,
          rationale: `${unit.title} requires ${prerequisiteId} to be mastered first`,
        })),
      ),
    },
    units,
    skills,
    concepts,
    questions,
    source,
    content_units: contentUnits,
  };
}

function materialiseQuestion(
  pack: ContentPack,
  skill: AuthoredSkill,
  authored: AuthoredQuestion,
): { readonly question: Question; readonly version: QuestionVersion } {
  const question: Question = {
    question_id: authored.question_id,
    domain_slug: pack.domain_slug,
    objective_id: objectiveIdFor(skill.skill_id, authored.capability_level),
    capability_level: authored.capability_level,
    format: authored.format,
    current_version_id: authored.version_id,
    source_refs: [pack.source.source_id],
    status: 'validated',
    ...authoredMeta(`question:${pack.pack_id}`, CONTENT_AUTHORED_AT, originOf(pack)),
  };

  const version: QuestionVersion = {
    version_id: authored.version_id,
    question_id: authored.question_id,
    version: 1,
    prompt: authored.prompt,
    expected_answer: authored.expected_answer,
    rubric: [...authored.rubric],
    difficulty: authored.difficulty,
    discrimination: authored.discrimination ?? null,
    generated_by: originOf(pack),
    validation_status: 'accepted',
    validation_notes:
      originOf(pack) === 'model'
        ? ['machine-drafted; passes the deterministic scoring and option checks; awaiting human review']
        : ['authored and reviewed against the unit objective'],
    ...authoredMeta(`question-version:${pack.pack_id}`, CONTENT_AUTHORED_AT, originOf(pack)),
  };

  return { question, version };
}

/**
 * Content units are the retrieval corpus (phase 07 §18.6). One per teaching
 * section so retrieval can cite the section a claim came from.
 */
function contentUnitsFor(pack: ContentPack, skill: AuthoredSkill): ContentUnit[] {
  const sections: readonly (readonly [string, string])[] = [
    ['concept', skill.explanation],
    ['worked example', skill.worked_example],
    ['key points', skill.key_points.join('. ')],
  ];

  // `body_ref` carries the retrievable text of the chunk: the in-memory
  // retrieval provider scores `${heading} ${body_ref}` and returns `body_ref` as
  // the citeable text (phase 07 §18.6).
  return sections.map(([heading, body], index) => ({
    content_unit_id: `cnt_${pack.pack_id}-${skill.skill_id.replace(/^skl_/, '')}-${index + 1}`,
    source_id: pack.source.source_id,
    domain_slug: pack.domain_slug,
    heading: `${skill.label} — ${heading}`,
    body_ref: body,
    concept_ids: [conceptIdFor(skill.skill_id)],
    skill_ids: [skill.skill_id],
    embedding_ref: null,
    chunk_index: index,
    status: 'indexed',
    ...authoredMeta(`content-unit:${pack.pack_id}`, CONTENT_AUTHORED_AT, originOf(pack)),
  }));
}

/** Skill-level prerequisites mirror the unit graph, so concepts stay consistent. */
function prerequisiteSkillIdsFor(pack: ContentPack, skill: AuthoredSkill): string[] {
  const parentUnit = pack.units.find((unit) => unit.skill_ids.includes(skill.skill_id));
  if (parentUnit === undefined) return [];
  return pack.units
    .filter((unit) => parentUnit.prerequisite_unit_ids.includes(unit.unit_id))
    .flatMap((unit) => [...unit.skill_ids]);
}
