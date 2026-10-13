import { materialisePack, type MaterialisedPack } from './materialise.js';
import { GENERATED_PACKS } from './generated/index.js';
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

export const CONTENT_PACKS: readonly ContentPack[] = [pythonPack, mathematicsPack, ...GENERATED_PACKS];

export const MATERIALISED_PACKS: readonly MaterialisedPack[] = CONTENT_PACKS.map(materialisePack);

export function packByDomain(domainSlug: string): MaterialisedPack | undefined {
  return MATERIALISED_PACKS.find((pack) => pack.domain_slug === domainSlug);
}
