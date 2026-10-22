import type { SkillMastery } from './mastery.js';
import type { AcademySkill } from './skills.js';

/**
 * The memory system: what to review, and when.
 *
 * It is deliberately NOT a fixed "again after 72 hours, then after 7 days" timetable. A fixed gap
 * ignores the two things that decide whether a review is worth anything: how strong the memory
 * already is, and how long it has to last. What the evidence supports instead:
 *
 *  - Spacing beats massing, and the best gap scales with the retention interval. Cepeda et al.
 *    (2006, *Psychological Bulletin*, 254 studies) found the optimum near 10–20% of the interval
 *    you need to remember for; Cepeda et al. (2008) showed the optimum grows as that interval grows.
 *    So gaps must EXPAND, and they must be derived from a per-skill stability, not from a constant.
 *  - Retrieval, not rereading. Roediger & Karpicke (2006, *Psychological Science*) found that
 *    learners who tested themselves forgot far less a week later than learners who restudied —
 *    even though the restudiers felt more confident. Every card here is a question, never a page.
 *  - Interleaving. Rohrer & Taylor (2007) found mixed practice beat blocked practice on a later
 *    test. The due queue therefore rotates between courses instead of emptying one course at a time.
 *  - A lapse is information. A failed recall halves stability and returns the card to a one-day
 *    gap; a hesitant success grows the gap less than a confident one.
 *
 * The numbers follow the same shape as FSRS (stability, difficulty, retrievability, a target
 * retention), simplified to one stability number per skill so it can share the BKT state that
 * lessons, labs and the diagnostic already write. Target retention is 0.85: at 0.9 the daily queue
 * grows faster than a learner with a day job can clear, and the difference in remembered material
 * between the two is small.
 *
 * Sources are listed in `docs/learning-science.md`; nothing here calls a model or the network.
 */

export interface MemoryCard {
  readonly skill_id: string;
  readonly course_id: string;
  /** The lesson whose quiz supplies the review question. */
  readonly lesson_id: string;
  /** `lessonId#index`, the same id shape the diagnostic and the placement test use. */
  readonly item_id: string;
  /** Half-life of retention in days: how long until recall drops to 50%. */
  readonly stability_days: number;
  /** The gap this card is currently on, in days. */
  readonly interval_days: number;
  readonly reps: number;
  readonly lapses: number;
  readonly due_at: string;
  readonly last_review_at: string | null;
}

/** Retention the schedule aims for at the moment a card comes due. */
export const TARGET_RETENTION = 0.85;
const MIN_INTERVAL_DAYS = 1;
const MAX_INTERVAL_DAYS = 180;
const MAX_STABILITY_DAYS = 365;
/** A confident success at a real delay: the memory is stronger than we thought. */
const GROWTH_CONFIDENT = 1.8;
/** Correct but unsure: it survived, but weakly. */
const GROWTH_HESITANT = 1.35;
/** Forgetting: the old estimate was too generous. */
const LAPSE_SHRINK = 0.5;
/**
 * A declared "I don't know" on a review is worse than a wrong answer: a wrong answer is often a
 * near-miss, while "I cannot place this" means the memory is gone, not degraded.
 */
const DONT_KNOW_SHRINK = 0.35;
const MS_DAY = 86_400_000;
const clamp = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x));

/**
 * Days until predicted retention falls to `target`, from a half-life of `stabilityDays`.
 * R(t) = 0.5^(t/S) → t = S · log2(1/target).
 */
export function intervalFor(stabilityDays: number, target: number = TARGET_RETENTION): number {
  const raw = stabilityDays * Math.log2(1 / target);
  return Math.round(clamp(raw, MIN_INTERVAL_DAYS, MAX_INTERVAL_DAYS));
}

/** Predicted chance of recall right now. */
export function retentionAt(card: MemoryCard, now: Date): number {
  if (card.last_review_at === null) return 0;
  const days = (now.getTime() - new Date(card.last_review_at).getTime()) / MS_DAY;
  return Math.pow(0.5, Math.max(0, days) / card.stability_days);
}

export function isDue(card: MemoryCard, now: Date): boolean {
  return new Date(card.due_at).getTime() <= now.getTime();
}

/**
 * Seeds a card from what the mastery model already knows.
 *
 * The two models are not duplicates: mastery answers "how well is this known" from every kind of
 * evidence (quiz, labs, explain-back), while a card answers "when should this be asked again".
 * Taking the starting stability from mastery means the first review is scheduled from real
 * evidence instead of from a constant.
 */
export function cardForSkill(skill: AcademySkill, mastery: SkillMastery, now: Date): MemoryCard | null {
  const lesson = skill.lesson_ids[0];
  if (lesson === undefined) return null;
  const stability = clamp(mastery.stability_days, 1, MAX_STABILITY_DAYS);
  const interval = intervalFor(stability);
  const anchor = mastery.last_evidence_at === null ? now : new Date(mastery.last_evidence_at);
  return {
    skill_id: skill.skill_id,
    course_id: skill.course_id,
    lesson_id: lesson,
    item_id: `${lesson}#0`,
    stability_days: stability,
    interval_days: interval,
    reps: 0,
    lapses: 0,
    due_at: new Date(anchor.getTime() + interval * MS_DAY).toISOString(),
    last_review_at: mastery.last_evidence_at,
  };
}

/**
 * Applies one review.
 *
 * A correct recall grows stability (more when the learner was sure), which lengthens the next gap;
 * a miss shrinks it and puts the card back on tomorrow's queue. Stability is capped so a very old,
 * very solid skill still gets a yearly look rather than disappearing for ever.
 */
export function reviewCard(
  card: MemoryCard,
  outcome: { readonly correct: boolean; readonly sure: boolean; readonly at: Date; readonly dont_know?: boolean },
): MemoryCard {
  const shrink = outcome.dont_know === true ? DONT_KNOW_SHRINK : LAPSE_SHRINK;
  const stability = outcome.correct
    ? clamp(card.stability_days * (outcome.sure ? GROWTH_CONFIDENT : GROWTH_HESITANT), 1, MAX_STABILITY_DAYS)
    : clamp(card.stability_days * shrink, 1, MAX_STABILITY_DAYS);
  // The gap must always move forward after a success, even while stability is still small enough
  // that the formula alone would round back to the same day.
  const interval = outcome.correct
    ? Math.min(MAX_INTERVAL_DAYS, Math.max(card.interval_days + 1, intervalFor(stability)))
    : MIN_INTERVAL_DAYS;
  return {
    ...card,
    stability_days: stability,
    interval_days: interval,
    reps: card.reps + 1,
    lapses: card.lapses + (outcome.correct ? 0 : 1),
    due_at: new Date(outcome.at.getTime() + interval * MS_DAY).toISOString(),
    last_review_at: outcome.at.toISOString(),
  };
}

/**
 * The cards to review now, soonest-due first, then interleaved by course.
 *
 * Interleaving is applied after the due filter so a backlog in one course cannot crowd out the
 * rest: with ten due cards from one course and two from another, the queue still alternates.
 */
export function dueCards(cards: readonly MemoryCard[], now: Date, limit = 12): readonly MemoryCard[] {
  const due = cards.filter((card) => isDue(card, now)).sort((a, b) => new Date(a.due_at).getTime() - new Date(b.due_at).getTime());
  const byCourse = new Map<string, MemoryCard[]>();
  for (const card of due) byCourse.set(card.course_id, [...(byCourse.get(card.course_id) ?? []), card]);
  const queues = [...byCourse.values()];
  const out: MemoryCard[] = [];
  let round = 0;
  while (out.length < limit) {
    let added = false;
    for (const queue of queues) {
      const card = queue[round];
      if (card === undefined) continue;
      out.push(card);
      added = true;
      if (out.length >= limit) break;
    }
    if (!added) break;
    round += 1;
  }
  return out;
}

/** Cards whose predicted retention has fallen below `threshold` — the "about to be lost" list. */
export function atRisk(cards: readonly MemoryCard[], now: Date, threshold = 0.7): readonly MemoryCard[] {
  return cards.filter((card) => card.last_review_at !== null && retentionAt(card, now) < threshold);
}
