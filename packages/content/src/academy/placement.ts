import { IN_COURSE_PREDECESSORS } from './graph.js';
import { applyEvidence, effectiveMastery, initialMastery, type SkillMastery } from './mastery.js';
import { ACADEMY_COURSES } from './courses/index.js';
import { ACADEMY_SKILLS } from './skills.js';

/**
 * Adaptive placement test for one course: finds which chapters the learner already knows with as
 * few questions as possible, instead of making them sit the whole course.
 *
 * Idea (a search over the in-course prerequisite graph, not a fixed quiz):
 *  - a chapter is TESTED with a few of its quiz questions until a sequential likelihood-ratio test is decisive
 *    (30 : 1 either way, using the answers and the learner's confidence ticks);
 *  - a chapter that is known makes its prerequisites INFERRED known; a chapter that is not known makes
 *    the chapters that depend on it INFERRED not known (you cannot know what rests on a gap);
 *  - the next chapter tested is the undecided one whose answer would settle the most others
 *    (the largest min(#undecided ancestors, #undecided descendants)), i.e. a binary search on the graph.
 * Inferred verdicts are never written as evidence: only real answers update mastery. They only decide
 * what to skip and what to teach; a learner can always ask for a check of an inferred chapter.
 */

export interface PlacementItem {
  /** `<lesson id>#<question index>` */
  readonly item_id: string;
  readonly lesson_id: string;
  readonly question_index: number;
  readonly skill_id: string;
}

export type Verdict = 'known' | 'unknown' | 'inferred_known' | 'inferred_unknown' | 'undecided';

export interface PlacementState {
  readonly course_id: string;
  /** Item ids already asked in this session. */
  readonly asked: readonly string[];
  /** Each answer: correct or not, and whether the learner was sure (item id -> answer). */
  readonly answers: Readonly<Record<string, { readonly correct: boolean; readonly sure: boolean }>>;
  /** Log-odds each chapter started the session with (0 = nothing known about it). */
  readonly prior_logit: Readonly<Record<string, number>>;
  /** Working mastery per skill of the course (starts from what the learner already has). */
  readonly masteries: Readonly<Record<string, SkillMastery>>;
}

export interface PlacementSkillResult {
  readonly skill_id: string;
  readonly chapter_index: number;
  readonly verdict: Verdict;
  readonly p_known: number;
  readonly items: number;
}

/** Hard cap per chapter: never grind one chapter for ever. */
const MAX_ITEMS_PER_SKILL = 8;

const courseSkills = (courseId: string) => ACADEMY_SKILLS.filter((s) => s.course_id === courseId);

/** Every quiz question of the course as a placement item, in a stable order. */
export function placementPool(courseId: string): readonly PlacementItem[] {
  const course = ACADEMY_COURSES.find((c) => c.id === courseId);
  if (course === undefined) return [];
  return course.chapters.flatMap((chapter) =>
    chapter.lessons.flatMap((lesson) =>
      lesson.quiz.map((_, index) => ({ item_id: `${lesson.id}#${index}`, lesson_id: lesson.id, question_index: index, skill_id: chapter.id })),
    ),
  );
}

/** Direct in-course predecessors of chapter `n` (1-based), as skill ids. */
function predecessors(courseId: string, n: number): string[] {
  if (n <= 1) return [];
  return (IN_COURSE_PREDECESSORS[courseId]?.[n] ?? [n - 1]).map((k) => `${courseId}-c${k}`);
}

/** Transitive ancestors and descendants of each chapter inside the course. */
function closures(courseId: string): { ancestors: Map<string, Set<string>>; descendants: Map<string, Set<string>> } {
  const skills = courseSkills(courseId);
  const ancestors = new Map<string, Set<string>>();
  for (const skill of skills) {
    const seen = new Set<string>();
    const stack = predecessors(courseId, skill.chapter_index);
    while (stack.length > 0) {
      const id = stack.pop() as string;
      if (seen.has(id)) continue;
      seen.add(id);
      const n = Number(id.split('-c').pop());
      stack.push(...predecessors(courseId, n));
    }
    ancestors.set(skill.skill_id, seen);
  }
  const descendants = new Map<string, Set<string>>(skills.map((s) => [s.skill_id, new Set<string>()]));
  for (const [id, up] of ancestors) for (const a of up) descendants.get(a)?.add(id);
  return { ancestors, descendants };
}

export function startPlacement(courseId: string, existing: Readonly<Record<string, SkillMastery>> = {}): PlacementState {
  const masteries: Record<string, SkillMastery> = {};
  for (const skill of courseSkills(courseId)) masteries[skill.skill_id] = existing[skill.skill_id] ?? initialMastery(skill.skill_id);
  const prior_logit: Record<string, number> = {};
  for (const skill of courseSkills(courseId)) {
    const m = masteries[skill.skill_id] as SkillMastery;
    // A chapter with real evidence starts from what is known about it; an unmeasured one starts neutral.
    prior_logit[skill.skill_id] = m.evidence_mass > 0 ? Math.log(clampP(m.p_known) / (1 - clampP(m.p_known))) : 0;
  }
  return { course_id: courseId, asked: [], answers: {}, prior_logit, masteries };
}

const askedFor = (state: PlacementState, skillId: string): number => state.asked.filter((id) => id.startsWith(`${skillId}-l`)).length;

/** Likelihood ratio (known : not known) of one answer, from the same table the mastery model uses. */
const LR = { sure_correct: 0.91 / 0.22, sure_wrong: 0.09 / 0.78, unsure_correct: 0.75 / 0.4, unsure_wrong: 0.25 / 0.6 } as const;
const clampP = (p: number): number => Math.min(0.99, Math.max(0.01, p));
/** Decide when the evidence favours one side by 30 : 1 (about 3% error either way; 80 : 1 for "known" was tried and bought no safety, only 15% more questions). */
const DECISION_KNOWN = Math.log(30);
const DECISION_UNKNOWN = Math.log(30);

/**
 * Decisive verdicts from evidence alone (before inference): a sequential likelihood-ratio test on the
 * answers to this chapter. The log-odds start neutral (or from earlier evidence) and move with each answer;
 * known at +ln 30, not known at -ln 30. Two sure wrong answers decide "not known", three sure correct decide
 * "known"; a single wrong answer never decides (9% of people who know a chapter slip once), so one slip cannot
 * send a learner back to the start. After 8 answers the sign decides.
 */
function tested(state: PlacementState, skillId: string): 'known' | 'unknown' | undefined {
  let logOdds = state.prior_logit[skillId] ?? 0;
  let n = 0;
  for (const id of state.asked) {
    if (!id.startsWith(`${skillId}-l`)) continue;
    const a = state.answers[id];
    if (a === undefined) continue;
    n += 1;
    logOdds += Math.log(a.correct ? (a.sure ? LR.sure_correct : LR.unsure_correct) : a.sure ? LR.sure_wrong : LR.unsure_wrong);
  }
  if (logOdds >= DECISION_KNOWN) return 'known';
  if (logOdds <= -DECISION_UNKNOWN) return 'unknown';
  if (n >= MAX_ITEMS_PER_SKILL) return logOdds >= 0 ? 'known' : 'unknown';
  return undefined;
}

/** Verdict of every chapter after inference. */
export function placementVerdicts(state: PlacementState): ReadonlyMap<string, Verdict> {
  const { ancestors, descendants } = closures(state.course_id);
  const verdicts = new Map<string, Verdict>();
  const skills = courseSkills(state.course_id);
  for (const skill of skills) verdicts.set(skill.skill_id, tested(state, skill.skill_id) ?? 'undecided');
  // A known chapter implies its ancestors; an unknown one implies its descendants. Tested verdicts win.
  for (const skill of skills) {
    const own = verdicts.get(skill.skill_id);
    if (own === 'known') for (const a of ancestors.get(skill.skill_id) ?? []) if (verdicts.get(a) === 'undecided') verdicts.set(a, 'inferred_known');
    if (own === 'unknown') for (const d of descendants.get(skill.skill_id) ?? []) if (verdicts.get(d) === 'undecided') verdicts.set(d, 'inferred_unknown');
  }
  return verdicts;
}

/**
 * Next question, or null when every chapter is decided (tested or inferred). Picks the undecided
 * chapter that splits the remaining ones best, then a question not yet asked from a lesson not yet used.
 */
export function nextItem(state: PlacementState): PlacementItem | null {
  const verdicts = placementVerdicts(state);
  const undecided = courseSkills(state.course_id).filter((s) => verdicts.get(s.skill_id) === 'undecided');
  if (undecided.length === 0) return null;
  const { ancestors, descendants } = closures(state.course_id);
  const open = new Set(undecided.map((s) => s.skill_id));
  const gain = (id: string): number => Math.min([...(ancestors.get(id) ?? [])].filter((a) => open.has(a)).length, [...(descendants.get(id) ?? [])].filter((d) => open.has(d)).length);
  // Prefer a chapter already started (finish what is begun), then the best splitter, then the earlier chapter.
  const target = [...undecided].sort((a, b) => {
    const started = Number(askedFor(state, b.skill_id) > 0) - Number(askedFor(state, a.skill_id) > 0);
    return started || gain(b.skill_id) - gain(a.skill_id) || a.chapter_index - b.chapter_index;
  })[0]!;
  const pool = placementPool(state.course_id).filter((item) => item.skill_id === target.skill_id && !state.asked.includes(item.item_id));
  if (pool.length === 0) return null;
  const usedLessons = new Set(state.asked.map((id) => id.split('#')[0]));
  return pool.find((item) => !usedLessons.has(item.lesson_id)) ?? pool[0]!;
}

/** Records one answer (real evidence for the chapter) and returns the new state. */
export function submitAnswer(state: PlacementState, itemId: string, correct: boolean, sure: boolean, now: Date): PlacementState {
  const item = placementPool(state.course_id).find((i) => i.item_id === itemId);
  if (item === undefined || state.asked.includes(itemId)) return state;
  const m = applyEvidence(state.masteries[item.skill_id] as SkillMastery, { kind: 'quiz', correct, sure }, now);
  return { ...state, asked: [...state.asked, itemId], answers: { ...state.answers, [itemId]: { correct, sure } }, masteries: { ...state.masteries, [item.skill_id]: m } };
}

export interface PlacementResult {
  readonly skills: readonly PlacementSkillResult[];
  readonly finished: boolean;
  readonly items_asked: number;
  /** First chapter (1-based) the learner should study, or null when the whole course is known. */
  readonly start_chapter: number | null;
}

export function placementResult(state: PlacementState, now: Date): PlacementResult {
  const verdicts = placementVerdicts(state);
  const skills = courseSkills(state.course_id).map((s) => ({
    skill_id: s.skill_id,
    chapter_index: s.chapter_index,
    verdict: verdicts.get(s.skill_id) as Verdict,
    p_known: effectiveMastery(state.masteries[s.skill_id] as SkillMastery, now),
    items: askedFor(state, s.skill_id),
  }));
  const firstGap = skills.find((s) => s.verdict !== 'known' && s.verdict !== 'inferred_known');
  return { skills, finished: nextItem(state) === null, items_asked: state.asked.length, start_chapter: firstGap?.chapter_index ?? null };
}
