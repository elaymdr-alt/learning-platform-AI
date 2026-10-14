import { materialisePack, type MaterialisedPack } from './materialise.js';
import { AUTHORED_COURSES } from './courses/index.js';
import { mathematicsPack } from './mathematics.js';
import { pythonPack } from './python.js';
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
export const CONTENT_PACKS: readonly ContentPack[] = [pythonPack, mathematicsPack, ...AUTHORED_COURSES];

export const MATERIALISED_PACKS: readonly MaterialisedPack[] = CONTENT_PACKS.map(materialisePack);

export function packByDomain(domainSlug: string): MaterialisedPack | undefined {
  return MATERIALISED_PACKS.find((pack) => pack.domain_slug === domainSlug);
}
