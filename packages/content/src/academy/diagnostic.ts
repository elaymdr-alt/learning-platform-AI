import { ACADEMY_CATALOG } from './catalog.js';
import { ACADEMY_COURSES } from './courses/index.js';
import { applyEvidence, initialMastery, statusOf, type MasteryStatus } from './mastery.js';
import { ACADEMY_SKILLS, academySkillById } from './skills.js';

/**
 * The comprehensive diagnostic: one exam over the whole academy, then a multi-layer estimate of
 * what the learner already knows.
 *
 * Why it exists next to the per-course placement test (`placement.ts`): the placement test searches
 * one chapter graph adaptively and is the cheapest way to skip what is known inside a course. This
 * exam answers a different question — "across twenty-one courses, where does this person actually
 * stand?" — so it must touch every course, and it must be honest about how little two questions per
 * course prove. Every estimate therefore carries `asked` and `confidence` next to the number, and
 * the UI is expected to show them.
 *
 * Layers:
 *  1. answer   — correct / incorrect, plus the learner's own confidence tick (`sure`).
 *  2. skill    — one BKT state per chapter (the same model lessons and labs feed), replayed in
 *                memory here so the analysis is a pure function of the answers.
 *  3. course   — coverage (how many chapters were touched), mean knowledge, and a coarse level.
 *  4. overall  — accuracy, mean knowledge, a level, and where to start.
 *
 * Everything is deterministic: the same answers and the same seed give the same exam and the same
 * numbers. No model, no network.
 */

/** One question as served to the learner: never carries `answer_index` or `why`. */
export interface DiagnosticQuestion {
  readonly item_id: string;
  readonly skill_id: string;
  readonly course_id: string;
  readonly lesson_id: string;
  readonly prompt: string;
  readonly options: readonly string[];
  /** 0..1 inside its course: later chapters are harder. Used to order a course's questions. */
  readonly difficulty: number;
}

/** The full record, used only on the server for scoring. */
export interface DiagnosticItem extends DiagnosticQuestion {
  readonly answer_index: number;
  readonly why: string;
}

export interface DiagnosticAnswer {
  readonly item_id: string;
  readonly correct: boolean;
  readonly sure: boolean;
  /** The learner picked "I don't know" instead of an option. Always also `correct: false`. */
  readonly dont_know?: boolean;
}

export type KnowledgeLevel = 'beginner' | 'foundation' | 'intermediate' | 'advanced';

export interface SkillEstimate {
  readonly skill_id: string;
  readonly course_id: string;
  readonly title: string;
  readonly asked: number;
  readonly correct: number;
  /** Answers where the learner said they could not even place the topic. */
  readonly dont_know: number;
  readonly p_known: number;
  readonly status: MasteryStatus;
}

export interface CourseEstimate {
  readonly course_id: string;
  readonly title: string;
  readonly asked: number;
  readonly correct: number;
  readonly dont_know: number;
  readonly skills_asked: number;
  readonly skills_total: number;
  /** Mean of the measured chapters only; null when the course was not touched. */
  readonly mean_p_known: number | null;
  /** 0..1 placement score: knowledge estimate blended with raw accuracy (see `scoreOf`). */
  readonly score: number | null;
  readonly level: KnowledgeLevel | null;
  /** True when every question asked from this course came back "I don't know". */
  readonly unfamiliar: boolean;
  /** 0..1: how much the course estimate is worth (grows with the number of chapters asked). */
  readonly confidence: number;
}

export interface DiagnosticAnalysis {
  readonly overall: {
    readonly asked: number;
    readonly correct: number;
    readonly dont_know: number;
    readonly accuracy: number;
    readonly mean_p_known: number;
    readonly level: KnowledgeLevel;
    readonly confidence: number;
  };
  readonly skills: readonly SkillEstimate[];
  readonly courses: readonly CourseEstimate[];
  /** Courses that were measured, strongest first. */
  readonly strongest: readonly CourseEstimate[];
  /** Courses that were measured, weakest first: where the work is. */
  readonly weakest: readonly CourseEstimate[];
  /** The first thing to study: the weakest measured course's first unmeasured chapter. */
  readonly start_here: { readonly course_id: string; readonly skill_id: string; readonly lesson_id: string } | null;
}

/** Every 4-option quiz question in the academy, in a stable order. */
export function diagnosticPool(): readonly DiagnosticItem[] {
  return ACADEMY_COURSES.flatMap((course) =>
    course.chapters.flatMap((chapter, chapterIndex) =>
      chapter.lessons.flatMap((lesson) =>
        lesson.quiz
          // A four-option question is the format the learner asked for and the one the BKT
          // likelihoods are calibrated for (25% guessing); anything else is left out.
          .map((question, index) => ({ question, index }))
          .filter(({ question }) => question.options.length === 4)
          .map(({ question, index }): DiagnosticItem => ({
            item_id: `${lesson.id}#${index}`,
            skill_id: chapter.id,
            course_id: course.id,
            lesson_id: lesson.id,
            prompt: question.prompt,
            options: question.options,
            answer_index: question.answer_index,
            why: question.why,
            difficulty: (chapterIndex + 1) / Math.max(1, course.chapters.length),
          })),
      ),
    ),
  );
}

/** Deterministic PRNG: the same seed gives the same exam on every machine. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    const a = copy[i] as T;
    const b = copy[j] as T;
    copy[i] = b;
    copy[j] = a;
  }
  return copy;
}

export interface ExamOptions {
  /** Questions per course. Two touches each of the twenty-one courses without exhausting anyone. */
  readonly per_course?: number;
  /** Hard cap on the exam length (the interleaved order is trimmed from the end). */
  readonly size?: number;
  readonly seed?: number;
}

/**
 * Builds the exam: every course contributes `per_course` questions from different chapters, then
 * the courses are interleaved (one question per course per round) rather than blocked.
 *
 * Interleaving is deliberate: mixed practice is harder while it happens and better for later
 * performance than practising one subject in a block (Rohrer & Taylor, 2007), and it also stops a
 * single weak course from colouring the whole sitting.
 */
export function buildExam(pool: readonly DiagnosticItem[] = diagnosticPool(), options: ExamOptions = {}): readonly DiagnosticItem[] {
  const perCourse = Math.max(1, options.per_course ?? 2);
  const seed = options.seed ?? 1;
  const random = mulberry32(seed);

  const byCourse = new Map<string, DiagnosticItem[]>();
  for (const item of pool) byCourse.set(item.course_id, [...(byCourse.get(item.course_id) ?? []), item]);

  const picked: DiagnosticItem[][] = [];
  for (const items of byCourse.values()) {
    // One question per chapter where possible, so a course is sampled across its whole span
    // instead of from its first chapter only.
    const bySkill = new Map<string, DiagnosticItem[]>();
    for (const item of items) bySkill.set(item.skill_id, [...(bySkill.get(item.skill_id) ?? []), item]);
    const chapters = shuffle([...bySkill.keys()], random).slice(0, perCourse);
    const courseItems = chapters.map((skillId) => {
      const candidates = bySkill.get(skillId) as DiagnosticItem[];
      return shuffle(candidates, random)[0] as DiagnosticItem;
    });
    picked.push(courseItems.sort((a, b) => a.difficulty - b.difficulty));
  }

  // Interleave: round 0 takes the first question of every course, round 1 the second, and so on.
  const rounds = Math.max(...picked.map((items) => items.length));
  const interleaved: DiagnosticItem[] = [];
  for (let round = 0; round < rounds; round += 1) {
    for (const items of picked) {
      const item = items[round];
      if (item !== undefined) interleaved.push(item);
    }
  }
  return options.size === undefined ? interleaved : interleaved.slice(0, Math.max(1, options.size));
}

/** Strips the answer and the explanation: what the client is allowed to see. */
export function toQuestion(item: DiagnosticItem): DiagnosticQuestion {
  const { answer_index: _answer, why: _why, ...question } = item;
  return question;
}

const LEVELS: readonly { readonly min: number; readonly level: KnowledgeLevel }[] = [
  { min: 0.75, level: 'advanced' },
  { min: 0.55, level: 'intermediate' },
  { min: 0.35, level: 'foundation' },
  { min: 0, level: 'beginner' },
];

export const levelOf = (mean: number): KnowledgeLevel => LEVELS.find((entry) => mean >= entry.min)?.level ?? 'beginner';

/**
 * The overall level, read off accuracy.
 *
 * The exam asks the same number of questions from every course, so accuracy is an even sample of
 * "how much of this curriculum can this person answer" — the right question for a placement. The
 * BKT estimate stays next to it (`mean_p_known`) as a measure of how solid each answer was, but it
 * cannot carry the level on its own: one answer per chapter can never pass the mastery threshold,
 * so a flawless sitting would be labelled "intermediate" for a purely structural reason.
 */
export const levelOfAccuracy = (accuracy: number): KnowledgeLevel =>
  accuracy >= 0.8 ? 'advanced' : accuracy >= 0.6 ? 'intermediate' : accuracy >= 0.4 ? 'foundation' : 'beginner';

/**
 * The placement score behind a level: 60% knowledge estimate, 40% raw accuracy, minus a penalty for
 * declared ignorance.
 *
 * A quiz-only chapter cannot reach the BKT mastery threshold on two answers — after two confident
 * correct answers `p_known` settles near 0.65, deliberately, because a lab or an explain-back is
 * what proves a skill. Reading that number alone would label a learner who answered everything
 * right as "intermediate". Blending in accuracy keeps the level honest about what was demonstrated
 * while `confidence` (next to it) keeps saying how little two questions prove.
 *
 * The third term is what the learner asked for: "I don't know" must cost points, not just fail to
 * earn them. A wrong answer is already penalised twice (no accuracy point, a lower `p_known`); a
 * declared "I don't know" is penalised a third time, in proportion to how much of the course came
 * back blank, so a course answered entirely with "I don't know" scores negative — it is not
 * "0%, just untested", it is worse than guessing.
 */
export const DONT_KNOW_PENALTY = 0.2;

export const scoreOf = (meanP: number, accuracy: number, dontKnowRate = 0): number =>
  0.6 * meanP + 0.4 * accuracy - DONT_KNOW_PENALTY * Math.min(1, Math.max(0, dontKnowRate));

/**
 * Analyses a finished (or partial) exam.
 *
 * The skill layer replays each answer through the same BKT model the lessons use, so an answer here
 * counts exactly as much as the same answer inside a lesson — the diagnostic is evidence, not a
 * separate score kept in parallel. Answers are replayed oldest-first per skill, and `sure` decides
 * how much a correct answer proves (a guessed hit is weak evidence).
 */
export function analyseDiagnostic(
  answers: readonly DiagnosticAnswer[],
  items: readonly DiagnosticItem[],
  now: Date,
): DiagnosticAnalysis {
  const byId = new Map(items.map((item) => [item.item_id, item]));
  const states = new Map<string, ReturnType<typeof initialMastery>>();
  const perSkill = new Map<string, { asked: number; correct: number; dontKnow: number }>();
  const perCourse = new Map<string, { asked: number; correct: number; dontKnow: number; skills: Set<string> }>();
  let matched = 0;

  for (const answer of answers) {
    const item = byId.get(answer.item_id);
    if (item === undefined) continue;
    matched += 1;
    const dontKnow = answer.dont_know === true;
    const before = states.get(item.skill_id) ?? initialMastery(item.skill_id);
    states.set(
      item.skill_id,
      applyEvidence(before, dontKnow ? { kind: 'dont_know' } : { kind: 'quiz', correct: answer.correct, sure: answer.sure }, now),
    );
    const skill = perSkill.get(item.skill_id) ?? { asked: 0, correct: 0, dontKnow: 0 };
    perSkill.set(item.skill_id, { asked: skill.asked + 1, correct: skill.correct + (answer.correct ? 1 : 0), dontKnow: skill.dontKnow + (dontKnow ? 1 : 0) });
    const course = perCourse.get(item.course_id) ?? { asked: 0, correct: 0, dontKnow: 0, skills: new Set<string>() };
    course.skills.add(item.skill_id);
    perCourse.set(item.course_id, {
      asked: course.asked + 1,
      correct: course.correct + (answer.correct ? 1 : 0),
      dontKnow: course.dontKnow + (dontKnow ? 1 : 0),
      skills: course.skills,
    });
  }

  const skills: SkillEstimate[] = [...states.entries()].map(([skillId, state]) => {
    const counts = perSkill.get(skillId) as { asked: number; correct: number; dontKnow: number };
    const known = academySkillById(skillId);
    return {
      skill_id: skillId,
      course_id: known?.course_id ?? '',
      title: known?.title ?? skillId,
      asked: counts.asked,
      correct: counts.correct,
      dont_know: counts.dontKnow,
      p_known: state.p_known,
      status: statusOf(state, now),
    };
  });

  const courses: CourseEstimate[] = ACADEMY_SKILLS.reduce<CourseEstimate[]>((list, skill) => {
    const found = list.find((entry) => entry.course_id === skill.course_id);
    if (found !== undefined) return list;
    const touched = perCourse.get(skill.course_id);
    const measured = skills.filter((s) => s.course_id === skill.course_id);
    const total = ACADEMY_SKILLS.filter((s) => s.course_id === skill.course_id).length;
    const mean = measured.length === 0 ? null : measured.reduce((n, s) => n + s.p_known, 0) / measured.length;
    const accuracy = touched === undefined || touched.asked === 0 ? 0 : touched.correct / touched.asked;
    const dontKnowRate = touched === undefined || touched.asked === 0 ? 0 : touched.dontKnow / touched.asked;
    const score = mean === null ? null : scoreOf(mean, accuracy, dontKnowRate);
    list.push({
      course_id: skill.course_id,
      title: ACADEMY_CATALOG.find((entry) => entry.id === skill.course_id)?.title ?? skill.course_id,
      asked: touched?.asked ?? 0,
      correct: touched?.correct ?? 0,
      dont_know: touched?.dontKnow ?? 0,
      skills_asked: measured.length,
      skills_total: total,
      mean_p_known: mean,
      score,
      level: score === null ? null : levelOf(score),
      unfamiliar: touched !== undefined && touched.asked > 0 && touched.dontKnow === touched.asked,
      // Two questions over two chapters say something, but not much: 4 chapters would be 1.0.
      confidence: Math.min(1, measured.length / 4),
    });
    return list;
  }, []);

  const measuredCourses = courses.filter((course) => course.score !== null);
  const strongest = [...measuredCourses].sort((a, b) => (b.score ?? 0) - (a.score ?? 0)).slice(0, 3);
  const weakest = [...measuredCourses].sort((a, b) => (a.score ?? 0) - (b.score ?? 0)).slice(0, 3);

  const asked = matched;
  const correct = skills.reduce((n, skill) => n + skill.correct, 0);
  const dontKnow = skills.reduce((n, skill) => n + skill.dont_know, 0);
  const meanP = skills.length === 0 ? 0 : skills.reduce((n, s) => n + s.p_known, 0) / skills.length;
  const accuracy = asked === 0 ? 0 : correct / asked;
  const firstWeak = weakest[0];
  const startSkill =
    firstWeak === undefined
      ? undefined
      : ACADEMY_SKILLS.filter((s) => s.course_id === firstWeak.course_id).find((s) => !skills.some((m) => m.skill_id === s.skill_id && m.p_known >= 0.6));

  return {
    overall: {
      asked,
      correct,
      dont_know: dontKnow,
      accuracy,
      mean_p_known: meanP,
      level: levelOfAccuracy(accuracy),
      confidence: Math.min(1, skills.length / 8),
    },
    skills: skills.sort((a, b) => a.p_known - b.p_known),
    courses,
    strongest,
    weakest,
    start_here:
      firstWeak === undefined || startSkill === undefined
        ? null
        : { course_id: firstWeak.course_id, skill_id: startSkill.skill_id, lesson_id: startSkill.lesson_ids[0] ?? '' },
  };
}
