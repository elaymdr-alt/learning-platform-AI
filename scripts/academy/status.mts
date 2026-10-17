/** Shows how far each academy course has been built. Run: npm run academy:status */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { ACADEMY_CATALOG } from '@lpa/content';

for (const c of ACADEMY_CATALOG) {
  const dir = join('data/academy', c.id);
  const syllabus = join(dir, 'syllabus.json');
  const total = existsSync(syllabus) ? (JSON.parse(readFileSync(syllabus, 'utf8')) as { lessons: unknown[] }[]).reduce((n, ch) => n + ch.lessons.length, 0) : 0;
  const done = existsSync(join(dir, 'lessons')) ? readdirSync(join(dir, 'lessons')).length : 0;
  const mark = total > 0 && done >= total ? '✅' : done > 0 ? '⏳' : '⬜';
  console.log(`${mark} ${c.id.padEnd(24)} ${total === 0 ? 'not started' : `${done}/${total} lessons`}`);
}
