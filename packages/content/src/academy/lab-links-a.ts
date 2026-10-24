import { ACADEMY_COURSES } from './courses/index.js';
import type { LabSkillLink } from './lab-skill-map.js';

/**
 * Links of the labs added by the parallel worker "a" (chapter = skill). The generated lab-skill-map.ts
 * is never edited by hand.
 *
 * Same dormancy rule as `exercises/labs-gap-a.ts`: a link is exported only when its course exists in
 * `ACADEMY_COURSES`. A chapter id of a course still being written cannot be resolved by
 * `academySkillById`, so those links wait in `ALL_LAB_LINKS_A` and go live with their course.
 */
export const ALL_LAB_LINKS_A: readonly LabSkillLink[] = [
  {
    exercise_id: 'lab-smol-course-chat-template',
    skill_id: 'smol-course-c2',
    extra_skill_ids: [],
    course: 'smol-course',
    method: 'manual',
    confidence: 0.9,
    reason: 'Builds the ChatML chat template with special tokens, exactly as the messages lesson of the fine-tuning unit teaches',
  },
  {
    exercise_id: 'lab-smol-course-loss-mask',
    skill_id: 'smol-course-c2',
    extra_skill_ids: [],
    course: 'smol-course',
    method: 'manual',
    confidence: 0.9,
    reason: 'Masks the prompt tokens with -100 so SFT trains on the answer only, as the training-configuration lesson shows',
  },
  {
    exercise_id: 'lab-smol-course-preference-pair',
    skill_id: 'smol-course-c3',
    extra_skill_ids: [],
    course: 'smol-course',
    method: 'manual',
    confidence: 0.9,
    reason: 'Validates and dedupes prompt/chosen/rejected rows before DPO, the data format taught in the preference unit',
  },
  {
    exercise_id: 'lab-smol-course-answer-match',
    skill_id: 'smol-course-c2',
    extra_skill_ids: [],
    course: 'smol-course',
    method: 'manual',
    confidence: 0.9,
    reason: 'Extracts the GSM8K answer after #### and scores exact match, the evaluation step of the dataset lesson',
  },
  {
    exercise_id: 'lab-smol-course-vlm-messages',
    skill_id: 'smol-course-c4',
    extra_skill_ids: [],
    course: 'smol-course',
    method: 'manual',
    confidence: 0.9,
    reason: 'Builds image-then-text multimodal messages, the conversation format taught in the vision-language unit',
  },
  {
    exercise_id: 'lab-langgraph-mini-graph',
    skill_id: 'langgraph-langsmith-c2',
    extra_skill_ids: [],
    course: 'langgraph-langsmith',
    method: 'manual',
    confidence: 0.9,
    reason: 'Builds nodes, fixed and conditional edges and an entry point, the Graph API taught in chapter 2',
  },
  {
    exercise_id: 'lab-langgraph-reducer',
    skill_id: 'langgraph-langsmith-c2',
    extra_skill_ids: [],
    course: 'langgraph-langsmith',
    method: 'manual',
    confidence: 0.9,
    reason: 'Implements per-key state reducers (append/add/replace), the state-update rules of the Graph API lessons',
  },
  {
    exercise_id: 'lab-langgraph-checkpoint',
    skill_id: 'langgraph-langsmith-c4',
    extra_skill_ids: [],
    course: 'langgraph-langsmith',
    method: 'manual',
    confidence: 0.9,
    reason: 'Stores thread state per step and rolls back, the persistence and time-travel lesson of chapter 4',
  },
  {
    exercise_id: 'lab-langgraph-interrupt',
    skill_id: 'langgraph-langsmith-c5',
    extra_skill_ids: [],
    course: 'langgraph-langsmith',
    method: 'manual',
    confidence: 0.9,
    reason: 'Pauses a run at a node and resumes it with an approval value, the interrupt lesson of chapter 5',
  },
  {
    exercise_id: 'lab-langgraph-retry',
    skill_id: 'langgraph-langsmith-c5',
    extra_skill_ids: [],
    course: 'langgraph-langsmith',
    method: 'manual',
    confidence: 0.9,
    reason: 'Applies a retry policy with attempts and a non-retryable error, the fault-tolerance lesson of chapter 5',
  },
  {
    exercise_id: 'lab-langgraph-span-tree',
    skill_id: 'langgraph-langsmith-c7',
    extra_skill_ids: [],
    course: 'langgraph-langsmith',
    method: 'manual',
    confidence: 0.9,
    reason: 'Builds the span tree of a trace and its self time, the trace analysis taught in chapter 7',
  },
  {
    exercise_id: 'lab-langgraph-cost-trace',
    skill_id: 'langgraph-langsmith-c7',
    extra_skill_ids: [],
    course: 'langgraph-langsmith',
    method: 'manual',
    confidence: 0.9,
    reason: 'Adds up token cost per trace and per model, the cost tracking lesson of chapter 7',
  },
  {
    exercise_id: 'lab-langgraph-dataset-split',
    skill_id: 'langgraph-langsmith-c8',
    extra_skill_ids: [],
    course: 'langgraph-langsmith',
    method: 'manual',
    confidence: 0.9,
    reason: 'Splits a dataset deterministically and drops duplicates, the dataset management taught in chapter 8',
  },
  {
    exercise_id: 'lab-langgraph-dataset-eval',
    skill_id: 'langgraph-langsmith-c9',
    extra_skill_ids: [],
    course: 'langgraph-langsmith',
    method: 'manual',
    confidence: 0.9,
    reason: 'Runs evaluators over a dataset and aggregates scores, the code-evaluator lesson of chapter 9',
  },
  {
    exercise_id: 'lab-langgraph-pairwise',
    skill_id: 'langgraph-langsmith-c10',
    extra_skill_ids: [],
    course: 'langgraph-langsmith',
    method: 'manual',
    confidence: 0.9,
    reason: 'Compares two agent versions pairwise and aggregates win rate, the agent evaluation of chapter 10',
  },
];

/** Courses whose module exists (the course itself is written and committed). */
const registeredCourses = new Set(ACADEMY_COURSES.map((course) => course.id));

/** The links whose course exists; the rest wait in `ALL_LAB_LINKS_A`. */
export const LAB_LINKS_A: readonly LabSkillLink[] = ALL_LAB_LINKS_A.filter(
  (link) => link.course !== null && registeredCourses.has(link.course),
);
