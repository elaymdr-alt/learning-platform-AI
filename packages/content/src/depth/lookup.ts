import { CONTENT_PACKS } from '../packs.js';
import { DEPTH_OVERLAYS } from './index.js';
import type { SkillDepth } from './types.js';

export function depthFor(skillId: string): SkillDepth | undefined {
  for (const overlay of DEPTH_OVERLAYS) {
    const depth = overlay.skills[skillId];
    if (depth !== undefined) return depth;
  }
  return undefined;
}

/** The skill after this one in its course, for the "keep going" hook; undefined at the end. */
export function nextSkillOf(skillId: string): { readonly skill_id: string; readonly label: string; readonly domain_slug: string } | undefined {
  for (const pack of CONTENT_PACKS) {
    const index = pack.skills.findIndex((s) => s.skill_id === skillId);
    if (index === -1) continue;
    const next = pack.skills[index + 1];
    return next === undefined ? undefined : { skill_id: next.skill_id, label: next.label, domain_slug: pack.domain_slug };
  }
  return undefined;
}
