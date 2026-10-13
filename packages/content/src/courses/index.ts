import type { ContentPack } from '../types.js';
import { aiCourse } from './ai.js';
import { aiAgentsCourse } from './ai-agents.js';
import { deepLearningCourse } from './deep-learning.js';
import { llmCourse } from './llm.js';
import { machineLearningCourse } from './machine-learning.js';
import { promptEngineeringCourse } from './prompt-engineering.js';
import { ragCourse } from './rag-and-embedding.js';

/**
 * The AI-related courses, written by hand (by an AI assistant) rather than drafted in bulk by the
 * free model: richer explanations, worked examples and carefully built questions. Python's
 * extension lives in `python-extension.ts` and is merged inside `python.ts`.
 *
 * A domain listed here takes precedence over any machine draft for the same domain.
 */
export const AUTHORED_COURSES: readonly ContentPack[] = [
  aiCourse,
  llmCourse,
  promptEngineeringCourse,
  aiAgentsCourse,
  ragCourse,
  machineLearningCourse,
  deepLearningCourse,
];
