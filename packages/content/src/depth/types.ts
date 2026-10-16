/**
 * Deeper layers on top of each basic lesson: "professional" (how experts really do it) and
 * "mastery" (build something personal). Generated in Persian by scripts/generate-depth.mts.
 * Questions are multiple choice and scored on the server by option index.
 */
export interface DepthQuestion {
  readonly prompt: string;
  readonly options: readonly string[];
  readonly answer_index: number;
  /** Why the right option is right; shown after answering. */
  readonly why: string;
}

export interface ProLayer {
  /** One-line teaser shown as the hook after the basic lesson. */
  readonly hook: string;
  readonly title: string;
  readonly explanation: string;
  readonly techniques: readonly string[];
  readonly example: string;
  readonly pitfalls: readonly string[];
  readonly questions: readonly DepthQuestion[];
}

export interface MasterLayer {
  readonly hook: string;
  readonly title: string;
  readonly goal: string;
  readonly steps: readonly string[];
  /** A reusable personal template: a prompt, a code skeleton, a checklist. */
  readonly template: string;
  readonly questions: readonly DepthQuestion[];
}

export interface SkillDepth {
  readonly pro: ProLayer;
  readonly master: MasterLayer;
}

export interface DepthOverlay {
  readonly domain_slug: string;
  readonly skills: Readonly<Record<string, SkillDepth>>;
}
