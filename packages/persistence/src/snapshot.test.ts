import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { FIXTURE_IDS, makeEvidence } from '@lpa/test-support';
import { describe, expect, it } from 'vitest';

import { InMemoryDataStore } from './in-memory.js';
import { attachFileSnapshot, restoreStore, serializeStore } from './snapshot.js';

describe('file snapshot of the in-memory store', () => {
  it('round-trips evidence into a fresh store', async () => {
    const source = new InMemoryDataStore();
    await source.evidence.append(makeEvidence());

    const target = new InMemoryDataStore();
    restoreStore(target, serializeStore(source));

    const restored = await target.evidence.listByLearner(FIXTURE_IDS.learner);
    expect(restored).toHaveLength(1);
  });

  it('writes a file on flush and loads it back on the next start', async () => {
    const path = join(mkdtempSync(join(tmpdir(), 'lpa-snap-')), 'store.json');
    const first = new InMemoryDataStore();
    const handle = attachFileSnapshot(first, path);
    await first.evidence.append(makeEvidence());
    handle.stop();
    expect(readFileSync(path, 'utf8')).toContain(FIXTURE_IDS.learner);

    const second = new InMemoryDataStore();
    attachFileSnapshot(second, path).stop();
    expect(await second.evidence.listByLearner(FIXTURE_IDS.learner)).toHaveLength(1);
  });
});
