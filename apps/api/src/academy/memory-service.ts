import {
  ACADEMY_CATALOG,
  academySkillById,
  cardForSkill,
  dueCards,
  isDontKnowChoice,
  retentionAt,
  reviewCard,
  type MemoryCard,
} from '@lpa/content';
import { diagnosticPool, type DiagnosticItem } from '@lpa/content';

import type { PersonalStore } from '../coach/store.js';

import { recordDontKnow, recordQuizAnswer } from './mastery-service.js';

/**
 * The memory system at the HTTP boundary: which cards are due, the question to ask for each, and
 * what a review does to the schedule.
 *
 * Cards are created lazily from the mastery model the first time a skill has real evidence, so a
 * learner who has never opened this page still gets a queue on their first visit instead of an
 * empty screen. Every review writes the same quiz evidence a lesson would, which keeps the mastery
 * estimate and the schedule from drifting apart.
 */

const POOL = diagnosticPool();
const BY_ID = new Map<string, DiagnosticItem>(POOL.map((item) => [item.item_id, item]));
const BY_SKILL = new Map<string, DiagnosticItem[]>();
for (const item of POOL) BY_SKILL.set(item.skill_id, [...(BY_SKILL.get(item.skill_id) ?? []), item]);

/** Creates the missing cards. Returns the store's cards afterwards. */
function ensureCards(store: PersonalStore, now: Date): readonly MemoryCard[] {
  for (const mastery of store.log.mastery) {
    if (mastery.evidence_mass <= 0) continue;
    if (store.log.memory.some((card) => card.skill_id === mastery.skill_id)) continue;
    const skill = academySkillById(mastery.skill_id);
    if (skill === undefined) continue;
    const card = cardForSkill(skill, mastery, now);
    if (card !== null) store.log.memory.push(card);
  }
  return store.log.memory;
}

export interface MemoryItemView {
  readonly skill_id: string;
  readonly course_id: string;
  readonly course_title: string;
  readonly skill_title: string;
  readonly item_id: string;
  readonly prompt: string;
  readonly options: readonly string[];
  readonly due_at: string;
  readonly interval_days: number;
  readonly reps: number;
  readonly lapses: number;
  /** Predicted chance of recall right now, 0..1. */
  readonly retention: number;
}

function serve(card: MemoryCard, now: Date): MemoryItemView | null {
  const item = BY_ID.get(card.item_id) ?? BY_SKILL.get(card.skill_id)?.[0];
  const skill = academySkillById(card.skill_id);
  if (item === undefined || skill === undefined) return null;
  return {
    skill_id: card.skill_id,
    course_id: card.course_id,
    course_title: ACADEMY_CATALOG.find((course) => course.id === card.course_id)?.title ?? card.course_id,
    skill_title: skill.title,
    item_id: item.item_id,
    prompt: item.prompt,
    options: item.options,
    due_at: card.due_at,
    interval_days: card.interval_days,
    reps: card.reps,
    lapses: card.lapses,
    retention: retentionAt(card, now),
  };
}

/** What to review now, interleaved across courses. */
export function memoryQueue(store: PersonalStore, now: Date, limit = 10): readonly MemoryItemView[] {
  return dueCards(ensureCards(store, now), now, limit)
    .map((card) => serve(card, now))
    .filter((item): item is MemoryItemView => item !== null);
}

export interface MemorySummary {
  readonly due: number;
  readonly total: number;
  /** Cards whose predicted recall has already fallen below 70%. */
  readonly at_risk: number;
}

export function memorySummary(store: PersonalStore, now: Date): MemorySummary {
  const cards = ensureCards(store, now);
  return {
    due: dueCards(cards, now, Number.MAX_SAFE_INTEGER).length,
    total: cards.length,
    at_risk: cards.filter((card) => card.last_review_at !== null && retentionAt(card, now) < 0.7).length,
  };
}

export type MemoryReviewOutcome =
  | {
      readonly ok: true;
      readonly correct: boolean;
      readonly dont_know: boolean;
      readonly answer_index: number;
      readonly why: string;
      readonly next_due_at: string;
      readonly interval_days: number;
    }
  | { readonly ok: false; readonly code: 'not_found' | 'bad_choice' | 'no_card' };

/**
 * Grades one review and reschedules the card.
 *
 * The next question for the same skill is rotated: asking the identical wording every time turns a
 * memory test into a memory of the question.
 */
export function reviewMemory(store: PersonalStore, skillId: string, itemId: string, choice: number, sure: boolean, now: Date): MemoryReviewOutcome {
  ensureCards(store, now);
  const index = store.log.memory.findIndex((card) => card.skill_id === skillId);
  if (index === -1) return { ok: false, code: 'no_card' };
  const card = store.log.memory[index] as MemoryCard;
  const pool = BY_SKILL.get(skillId) ?? [];
  const item = BY_ID.get(itemId) ?? pool[0];
  if (item === undefined) return { ok: false, code: 'not_found' };
  if (!Number.isInteger(choice) || choice < 0 || choice > item.options.length) return { ok: false, code: 'bad_choice' };

  const dontKnow = isDontKnowChoice(choice, item.options.length);
  const correct = !dontKnow && choice === item.answer_index;
  const reviewed = reviewCard(card, { correct, sure, at: now, dont_know: dontKnow });
  const currentIndex = pool.findIndex((candidate) => candidate.item_id === item.item_id);
  const next = pool.length === 0 ? undefined : pool[(currentIndex + 1) % pool.length];
  store.log.memory[index] = next === undefined ? reviewed : { ...reviewed, item_id: next.item_id, lesson_id: next.lesson_id };

  if (dontKnow) recordDontKnow(store, item.lesson_id, now);
  else recordQuizAnswer(store, item.lesson_id, correct, sure, now);
  store.log.memory_reviews.push({ skill_id: skillId, item_id: item.item_id, correct, sure, at: now.toISOString(), dont_know: dontKnow });

  return {
    ok: true,
    correct,
    dont_know: dontKnow,
    answer_index: item.answer_index,
    why: item.why,
    next_due_at: reviewed.due_at,
    interval_days: reviewed.interval_days,
  };
}
