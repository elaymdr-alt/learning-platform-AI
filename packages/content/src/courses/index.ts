import type { ContentPack } from '../types.js';
import { financialLiteracyCourse } from './financial-literacy.js';
import { businessAndEntrepreneurshipCourse } from './business-and-entrepreneurship.js';
import { communicationSkillsCourse } from './communication-skills.js';
import { productivityAndTimeManagementCourse } from './productivity-and-time-management.js';
import { technicalEnglishCourse } from './technical-english.js';
import { researchAndPaperReadingCourse } from './research-and-paper-reading.js';
import { researchAndLearningSkillsCourse } from './research-and-learning-skills.js';
import { criticalThinkingCourse } from './critical-thinking.js';
import { problemSolvingCourse } from './problem-solving.js';
import { dataEngineeringCourse } from './data-engineering.js';
import { systemDesignCourse } from './system-design.js';
import { softwareArchitectureCourse } from './software-architecture.js';
import { cloudComputingCourse } from './cloud-computing.js';
import { dockerAndKubernetesCourse } from './docker-and-kubernetes.js';
import { devopsCourse } from './devops.js';
import { cybersecurityCourse } from './cybersecurity.js';
import { networkingCourse } from './networking.js';
import { linuxCourse } from './linux.js';
import { frontendCourse } from './frontend.js';
import { aiCourse } from './ai.js';
import { aiAgentsCourse } from './ai-agents.js';
import { backendAndApiCourse } from './backend-and-api.js';
import { dataScienceCourse } from './data-science.js';
import { databasesCourse } from './databases.js';
import { gitAndGithubCourse } from './git-and-github.js';
import { deepLearningCourse } from './deep-learning.js';
import { llmCourse } from './llm.js';
import { machineLearningCourse } from './machine-learning.js';
import { programmingAndAlgorithmsCourse } from './programming-and-algorithms.js';
import { promptEngineeringCourse } from './prompt-engineering.js';
import { ragCourse } from './rag-and-embedding.js';
import { webDevelopmentCourse } from './web-development.js';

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
  gitAndGithubCourse,
  databasesCourse,
  programmingAndAlgorithmsCourse,
  dataScienceCourse,
  webDevelopmentCourse,
  backendAndApiCourse,
  frontendCourse,
  linuxCourse,
  networkingCourse,
  cybersecurityCourse,
  devopsCourse,
  dockerAndKubernetesCourse,
  cloudComputingCourse,
  softwareArchitectureCourse,
  systemDesignCourse,
  dataEngineeringCourse,
  problemSolvingCourse,
  criticalThinkingCourse,
  researchAndLearningSkillsCourse,
  researchAndPaperReadingCourse,
  technicalEnglishCourse,
  productivityAndTimeManagementCourse,
  communicationSkillsCourse,
  businessAndEntrepreneurshipCourse,
  financialLiteracyCourse,
];
