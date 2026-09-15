/**
 * Seeds the question bank and the retrieval corpus.
 *
 * Runtime seeding is idempotent: a question that already exists is left alone,
 * because question versions are immutable once a learner has answered them
 * (phase 13 §17: no silent overwrite). The in-memory adapter is empty at every
 * boot, and a PostgreSQL adapter would apply the same data as a migration.
 */

import type { DataStore } from '@lpa/persistence';

import { ContentLibrary, defaultContentLibrary } from './library.js';

export interface SeedOptions {
  readonly library?: ContentLibrary;
}

export interface SeedReport {
  readonly sources: number;
  readonly questions: number;
  readonly versions: number;
  readonly skipped: number;
}

export async function seedContent(store: DataStore, options: SeedOptions = {}): Promise<SeedReport> {
  const library = options.library ?? defaultContentLibrary;

  let sources = 0;
  let questions = 0;
  let versions = 0;
  let skipped = 0;

  for (const pack of library.packsForAll()) {
    const existingSource = await store.sources.getSource(pack.source.source_id);
    if (existingSource === undefined) {
      await store.sources.saveSource(pack.source);
      sources += 1;
    }

    for (const entry of pack.questions) {
      const existing = await store.questions.getQuestion(entry.question.question_id);
      if (existing !== undefined) {
        skipped += 1;
        continue;
      }
      await store.questions.saveQuestion(entry.question);
      await store.questions.saveVersion(entry.version);
      questions += 1;
      versions += 1;
    }
  }

  return { sources, questions, versions, skipped };
}
