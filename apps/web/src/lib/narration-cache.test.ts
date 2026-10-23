import { describe, expect, it } from 'vitest';

import { getSavedNarration, saveNarration } from './narration-cache.js';

describe('narration cache without IndexedDB', () => {
  // jsdom has no IndexedDB: the cache must say "nothing saved" and never throw, so playing falls back to the server.
  it('returns nothing and saves nothing instead of failing', async () => {
    await expect(saveNarration('git-c1-l1/0', new Blob(['x']))).resolves.toBeUndefined();
    await expect(getSavedNarration('git-c1-l1/0', 1)).resolves.toBeUndefined();
  });

  it('does not look at all when the server gave no size', async () => {
    await expect(getSavedNarration('git-c1-l1/0', undefined)).resolves.toBeUndefined();
  });
});
