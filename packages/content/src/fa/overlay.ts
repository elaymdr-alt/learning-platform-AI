import type { ContentPack } from '../types.js';

/** A Persian translation of one pack, produced by `scripts/translate-content.mts`. */
export interface FaQuestion {
  readonly prompt: string;
  readonly expected_answer: string;
  readonly options?: readonly string[];
}

export interface FaSkill {
  readonly label?: string;
  readonly explanation?: string;
  readonly worked_example?: string;
  readonly misconception_hint?: string;
  readonly key_points?: readonly string[];
  /** Only questions that passed the scorer check are present; others stay English. */
  readonly questions?: Readonly<Record<string, FaQuestion>>;
}

export interface FaOverlay {
  readonly domain_slug: string;
  readonly units?: Readonly<Record<string, string>>;
  readonly skills: Readonly<Record<string, FaSkill>>;
}

/** Applies a translation; anything missing keeps the English original. */
export function applyOverlay(pack: ContentPack, overlay: FaOverlay | undefined): ContentPack {
  if (overlay === undefined) return pack;
  return {
    ...pack,
    language: 'fa',
    units: pack.units.map((unit) => ({ ...unit, title: overlay.units?.[unit.unit_id] ?? unit.title })),
    skills: pack.skills.map((skill) => {
      const fa = overlay.skills[skill.skill_id];
      if (fa === undefined) return skill;
      return {
        ...skill,
        label: fa.label ?? skill.label,
        explanation: fa.explanation ?? skill.explanation,
        worked_example: fa.worked_example ?? skill.worked_example,
        misconception_hint: fa.misconception_hint ?? skill.misconception_hint,
        key_points: fa.key_points ?? skill.key_points,
        questions: skill.questions.map((q) => {
          const t = fa.questions?.[q.version_id];
          return t === undefined
            ? q
            : { ...q, prompt: t.prompt, expected_answer: t.expected_answer, ...(t.options === undefined ? {} : { options: t.options }) };
        }),
      };
    }),
  } as ContentPack;
}
