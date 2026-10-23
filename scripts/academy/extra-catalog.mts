/**
 * The courses that are being prepared but are not in `catalog.ts` yet (a catalog entry without course content breaks the
 * diagnostic tests, so an entry is added to the catalog only when the course is built). They are described in
 * data/pending/extra-courses.json, in the same shape as a catalog entry, and `fetch` and `embed` read them from here.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { ACADEMY_CATALOG } from '@lpa/content';

export interface ExtraSource {
  readonly repo: string;
  readonly paths: readonly string[];
  readonly license: string;
  readonly web: string;
  readonly exclude?: readonly string[];
}

export interface ExtraCourse {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  readonly sources: readonly ExtraSource[];
}

export function allCourses(): readonly ExtraCourse[] {
  const file = join('data', 'pending', 'extra-courses.json');
  const extra = existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as ExtraCourse[]) : [];
  return [...(ACADEMY_CATALOG as readonly ExtraCourse[]), ...extra.filter((c) => !ACADEMY_CATALOG.some((k) => k.id === c.id))];
}
