import { LAB_LINKS_A } from './lab-links-a.js';
import { LAB_LINKS_B } from './lab-links-b.js';
import { LAB_SKILL_MAP, type LabSkillLink } from './lab-skill-map.js';

/** Every exercise-to-skill link: the generated map plus the later additions. */
export const ALL_LAB_LINKS: readonly LabSkillLink[] = [...LAB_SKILL_MAP, ...LAB_LINKS_A, ...LAB_LINKS_B];
