import { materialisePack, type MaterialisedPack } from './materialise.js';
import { AUTHORED_COURSES } from './courses/index.js';
import { mathematicsPack } from './mathematics.js';
import { pythonPack } from './python.js';
import { FA_OVERLAYS } from './fa/index.js';
import { applyOverlay } from './fa/overlay.js';
import { MC_OVERLAYS } from './mc/index.js';
import { applyChoices } from './mc/overlay.js';
import type { ContentPack } from './types.js';

/**
 * The content registry.
 *
 * Adding a pack here makes it available to the teaching loop, the retrieval
 * corpus and the evaluation harness at once. Packs are validated by
 * `content.test.ts`, which fails the build rather than letting a broken pack
 * reach a learner.
 */


/** One hand-written pack per domain (34 domains). */
export const ENGLISH_PACKS: readonly ContentPack[] = [pythonPack, mathematicsPack, ...AUTHORED_COURSES];

/** The personal install is Persian-first: a translated pack replaces its English original. */
export const TRANSLATED_PACKS: readonly ContentPack[] = ENGLISH_PACKS.map((pack) =>
  applyOverlay(pack, FA_OVERLAYS.find((overlay) => overlay.domain_slug === pack.domain_slug)),
);

/** Click, don't type: short answers become multiple choice where a checked option set exists. */
export const CONTENT_PACKS: readonly ContentPack[] = TRANSLATED_PACKS.map((pack) =>
  applyChoices(pack, MC_OVERLAYS.find((overlay) => overlay.domain_slug === pack.domain_slug)),
);

export const MATERIALISED_PACKS: readonly MaterialisedPack[] = CONTENT_PACKS.map(materialisePack);

export function packByDomain(domainSlug: string): MaterialisedPack | undefined {
  return MATERIALISED_PACKS.find((pack) => pack.domain_slug === domainSlug);
}
