import { deterministicScoringEngine } from '@lpa/assessment';
import { DOMAIN_SLUGS, LearningUnitSchema, PrerequisiteSchema } from '@lpa/contracts';
import { CurriculumGraph } from '@lpa/curriculum';
import { inMemoryDataStoreFactory } from '@lpa/persistence';
import { normalise } from '@lpa/shared-kernel';
import { describe, expect, it } from 'vitest';

import { CONTENT_PACKS, MATERIALISED_PACKS } from './packs.js';
import { ContentLibrary, defaultContentLibrary } from './library.js';
import { seedContent } from './seed.js';

/**
 * Content integrity.
 *
 * These assertions exist so a broken pack fails the build instead of reaching a
 * learner: a unit that references a missing skill, a question the deterministic
 * scorer cannot accept its own expected answer for, or two multiple-choice
 * options that are indistinguishable after normalisation.
 */

const library = defaultContentLibrary;

describe('content packs', () => {
  it('ships at least two domains with material for every declared skill', () => {
    expect(library.domains().length).toBeGreaterThanOrEqual(2);

    for (const pack of MATERIALISED_PACKS) {
      expect(pack.units.length).toBeGreaterThan(0);
      for (const unit of pack.units) {
        expect(LearningUnitSchema.safeParse(unit).success).toBe(true);
        expect(unit.skill_ids.length).toBeGreaterThan(0);
        for (const skillId of unit.skill_ids) {
          const material = library.material(skillId);
          expect(material, `missing teaching material for ${skillId}`).toBeDefined();
          expect(material?.explanation.length).toBeGreaterThan(40);
          expect(material?.worked_example.length).toBeGreaterThan(20);
          expect(material?.misconception_hint.length).toBeGreaterThan(20);
          expect(material?.key_points.length).toBeGreaterThanOrEqual(3);
        }
      }
    }
  });

  it('declares prerequisites that all exist and form an acyclic graph', () => {
    for (const pack of MATERIALISED_PACKS) {
      const unitIds = new Set(pack.units.map((unit) => unit.unit_id));
      for (const unit of pack.units) {
        for (const prerequisiteId of unit.prerequisite_unit_ids) {
          expect(unitIds.has(prerequisiteId), `${unit.unit_id} requires unknown ${prerequisiteId}`).toBe(true);
        }
      }

      for (const prerequisite of pack.graph.prerequisites) {
        expect(PrerequisiteSchema.safeParse(prerequisite).success).toBe(true);
      }

      // The contract carries an explicit edge list; the class derives edges from
      // the unit declarations. Both must describe the same graph, so the two are
      // compared rather than one being trusted.
      const declared = pack.units
        .flatMap((unit) => unit.prerequisite_unit_ids.map((from) => `${from}->${unit.unit_id}`))
        .sort();
      const listed = pack.graph.prerequisites
        .map((prerequisite) => `${prerequisite.from_unit_id}->${prerequisite.to_unit_id}`)
        .sort();
      expect(listed).toEqual(declared);

      const graph = new CurriculumGraph(pack.graph.units);
      expect(graph.validate()).toEqual([]);
      const ordered = graph.topologicalOrder();
      expect(ordered.ok).toBe(true);
      if (ordered.ok) expect(ordered.value.length).toBe(pack.units.length);
    }
  });

  it('gives every skill at least two questions, all validated and accepted', () => {
    for (const pack of MATERIALISED_PACKS) {
      for (const skill of pack.skills) {
        const questions = library.questionsFor(skill.skill_id);
        expect(questions.length, `too few questions for ${skill.skill_id}`).toBeGreaterThanOrEqual(2);
        for (const entry of questions) {
          expect(entry.question.status).toBe('validated');
          expect(entry.version.validation_status).toBe('accepted');
          expect(entry.version.generated_by).toBe(
            CONTENT_PACKS.find((candidate) => candidate.pack_id === pack.pack_id)?.origin ?? 'human',
          );
          expect(entry.question.current_version_id).toBe(entry.version.version_id);
          expect(entry.question.domain_slug).toBe(pack.domain_slug);
        }
      }
    }
  });

  it('scores its own expected answer as correct for every question', () => {
    // The deterministic scorer tokenises text and drops single-character tokens.
    // An authored expected answer that scores below the correct threshold would
    // be unanswerable, so this is asserted rather than assumed.
    for (const pack of MATERIALISED_PACKS) {
      for (const { question, version } of pack.questions) {
        const scoring = deterministicScoringEngine.score({
          question,
          version,
          response: version.expected_answer,
          answer_id: 'ans_integrity-check-0001',
        });
        expect(scoring.ok, `${version.version_id} failed to score`).toBe(true);
        if (!scoring.ok) continue;
        expect(
          scoring.value.correctness,
          `${version.version_id} scores ${scoring.value.score} for its own expected answer "${version.expected_answer}"`,
        ).toBe('correct');
      }
    }
  });

  it('makes multiple-choice options distinguishable and rejects the distractors', () => {
    for (const pack of MATERIALISED_PACKS) {
      for (const { question, version } of pack.questions) {
        if (question.format !== 'multiple_choice') continue;
        const options = library.optionsFor(version.version_id);
        expect(options.length, `no options authored for ${version.version_id}`).toBeGreaterThanOrEqual(3);
        expect(options).toContain(version.expected_answer);

        const normalised = options.map(normalise);
        expect(new Set(normalised).size, `${version.version_id} has indistinguishable options`).toBe(options.length);

        for (const option of options) {
          if (option === version.expected_answer) continue;
          const scoring = deterministicScoringEngine.score({
            question,
            version,
            response: option,
            answer_id: 'ans_integrity-check-0002',
          });
          expect(scoring.ok).toBe(true);
          if (!scoring.ok) continue;
          expect(
            scoring.value.correctness,
            `distractor "${option}" is accepted for ${version.version_id}`,
          ).not.toBe('correct');
        }
      }
    }
  });

  it('indexes a source and retrieval corpus entries per skill', () => {
    for (const pack of MATERIALISED_PACKS) {
      expect(pack.source.source_id.startsWith('src_')).toBe(true);
      expect(pack.content_units.length).toBeGreaterThanOrEqual(pack.skills.length);
      for (const unit of pack.content_units) {
        expect(unit.source_id).toBe(pack.source.source_id);
        expect(unit.skill_ids.length).toBeGreaterThan(0);
        expect(unit.status).toBe('indexed');
      }
    }
  });

  it('selects a different item on the second serving, and reports reasons', () => {
    const skillId = 'skl_py-loops';
    const first = library.selectQuestion({ skill_id: skillId, target_difficulty: 0.3 });
    expect(first).toBeDefined();

    const second = library.selectQuestion({
      skill_id: skillId,
      target_difficulty: 0.3,
      exclude_version_ids: [first?.version.version_id ?? ''],
    });
    expect(second?.version.version_id).not.toBe(first?.version.version_id);

    // Once every item has been served the strict caller gets `undefined`;
    // the teaching loop instead re-serves the oldest item (L4.spaced_repetition).
    const all = library.questionsFor(skillId).map((entry) => entry.version.version_id);
    const exhausted = library.selectQuestion({
      skill_id: skillId,
      target_difficulty: 0.3,
      exclude_version_ids: all,
      allow_repetition: false,
    });
    expect(exhausted).toBeUndefined();

    const spaced = library.selectQuestion({
      skill_id: skillId,
      target_difficulty: 0.3,
      exclude_version_ids: all,
    });
    expect(spaced?.rule_id).toBe('L4.spaced_repetition');
    expect(spaced?.version.version_id).toBe(first?.version.version_id);
  });

  it('prefers the requested format when the pool supports it', () => {
    const debugging = library.selectQuestion({
      skill_id: 'skl_py-errors',
      target_difficulty: 0.5,
      prefer_formats: ['debugging_scenario'],
    });
    expect(debugging?.question.format).toBe('debugging_scenario');
    expect(debugging?.rule_id).toBe('L1.format_preference');

    const unavailableFormat = library.selectQuestion({
      skill_id: 'skl_py-errors',
      target_difficulty: 0.5,
      prefer_formats: ['multiple_choice'],
    });
    expect(unavailableFormat?.rule_id).toBe('L2.difficulty_match');
  });

  it('has exactly one pack per domain and covers all 34 domains', () => {
    const slugs = CONTENT_PACKS.map((pack) => pack.domain_slug);
    expect(new Set(slugs).size, 'two packs claim the same domain').toBe(slugs.length);
    expect([...slugs].sort()).toEqual([...DOMAIN_SLUGS].sort());
  });

  it('gives the hand-written AI and Python courses real depth', () => {
    const deep = ['ai', 'llm', 'prompt-engineering', 'ai-agents', 'rag-and-embedding', 'machine-learning', 'deep-learning'];
    for (const slug of deep) {
      const pack = CONTENT_PACKS.find((candidate) => candidate.domain_slug === slug);
      expect(pack?.units.length, `${slug} units`).toBeGreaterThanOrEqual(7);
      for (const skill of pack?.skills ?? []) {
        expect(skill.questions.length, `${skill.skill_id} questions`).toBeGreaterThanOrEqual(5);
        expect(skill.explanation.split(/\s+/).length, `${skill.skill_id} explanation words`).toBeGreaterThanOrEqual(70);
      }
    }
    const python = CONTENT_PACKS.find((candidate) => candidate.domain_slug === 'python');
    expect(python?.units.length).toBeGreaterThanOrEqual(17);
  });

  it('seeds the question bank idempotently', async () => {
    const store = await inMemoryDataStoreFactory().connect();

    const first = await seedContent(store);
    expect(first.questions).toBeGreaterThan(0);
    expect(first.skipped).toBe(0);

    const second = await seedContent(store);
    expect(second.questions).toBe(0);
    expect(second.skipped).toBe(first.questions);
    expect(await store.questions.getQuestion('qst_py-loops-range-count')).toBeDefined();
  });

  it('can be constructed over a single pack', () => {
    const pack = MATERIALISED_PACKS[0];
    const authored = CONTENT_PACKS[0];
    expect(pack).toBeDefined();
    expect(authored).toBeDefined();
    if (pack === undefined || authored === undefined) return;

    const single = new ContentLibrary([pack], [authored]);
    expect(single.domains().length).toBe(1);
    expect(single.questionsFor('skl_py-values').length).toBeGreaterThan(0);
    expect(single.material('skl_py-values')?.explanation.length).toBeGreaterThan(0);
    expect(single.questionsFor('skl_math-probability')).toEqual([]);
  });
});
