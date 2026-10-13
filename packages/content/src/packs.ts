import { materialisePack, type MaterialisedPack } from './materialise.js';
import { AUTHORED_COURSES } from './courses/index.js';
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

const HAND_WRITTEN: readonly ContentPack[] = [pythonPack, mathematicsPack, ...AUTHORED_COURSES];
const HAND_WRITTEN_DOMAINS = new Set<string>(HAND_WRITTEN.map((pack) => pack.domain_slug));

/**
 * One pack per domain. A hand-written pack always wins; a machine draft only fills a domain that
 * has none, so a stale draft can never shadow (or duplicate) a better course.
 */
export const CONTENT_PACKS: readonly ContentPack[] = [
  ...HAND_WRITTEN,
  ...GENERATED_PACKS.filter((pack) => !HAND_WRITTEN_DOMAINS.has(pack.domain_slug)),
];

export const MATERIALISED_PACKS: readonly MaterialisedPack[] = CONTENT_PACKS.map(materialisePack);

export function packByDomain(domainSlug: string): MaterialisedPack | undefined {
  return MATERIALISED_PACKS.find((pack) => pack.domain_slug === domainSlug);
}
