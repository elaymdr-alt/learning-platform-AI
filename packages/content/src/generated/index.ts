import type { ContentPack } from '../types.js';
import { pack as pack_ai } from './ai.js';
import { pack as pack_ai_agents } from './ai-agents.js';
import { pack as pack_backend_and_api } from './backend-and-api.js';
import { pack as pack_business_and_entrepreneurship } from './business-and-entrepreneurship.js';
import { pack as pack_cloud_computing } from './cloud-computing.js';
import { pack as pack_communication_skills } from './communication-skills.js';
import { pack as pack_critical_thinking } from './critical-thinking.js';
import { pack as pack_cybersecurity } from './cybersecurity.js';
import { pack as pack_data_engineering } from './data-engineering.js';
import { pack as pack_data_science } from './data-science.js';
import { pack as pack_databases } from './databases.js';
import { pack as pack_deep_learning } from './deep-learning.js';
import { pack as pack_devops } from './devops.js';
import { pack as pack_docker_and_kubernetes } from './docker-and-kubernetes.js';
import { pack as pack_financial_literacy } from './financial-literacy.js';
import { pack as pack_frontend } from './frontend.js';
import { pack as pack_git_and_github } from './git-and-github.js';
import { pack as pack_linux } from './linux.js';
import { pack as pack_llm } from './llm.js';
import { pack as pack_machine_learning } from './machine-learning.js';
import { pack as pack_networking } from './networking.js';
import { pack as pack_problem_solving } from './problem-solving.js';
import { pack as pack_productivity_and_time_management } from './productivity-and-time-management.js';
import { pack as pack_programming_and_algorithms } from './programming-and-algorithms.js';
import { pack as pack_prompt_engineering } from './prompt-engineering.js';
import { pack as pack_rag_and_embedding } from './rag-and-embedding.js';
import { pack as pack_research_and_learning_skills } from './research-and-learning-skills.js';
import { pack as pack_research_and_paper_reading } from './research-and-paper-reading.js';
import { pack as pack_software_architecture } from './software-architecture.js';
import { pack as pack_system_design } from './system-design.js';
import { pack as pack_technical_english } from './technical-english.js';
import { pack as pack_web_development } from './web-development.js';

/**
 * Machine-drafted content packs. Rewritten by `scripts/generate-content.mts`; do not edit by hand.
 * Every pack here has `origin: 'model'` and stays a draft until a person has reviewed it.
 */
export const GENERATED_PACKS: readonly ContentPack[] = [pack_ai, pack_ai_agents, pack_backend_and_api, pack_business_and_entrepreneurship, pack_cloud_computing, pack_communication_skills, pack_critical_thinking, pack_cybersecurity, pack_data_engineering, pack_data_science, pack_databases, pack_deep_learning, pack_devops, pack_docker_and_kubernetes, pack_financial_literacy, pack_frontend, pack_git_and_github, pack_linux, pack_llm, pack_machine_learning, pack_networking, pack_problem_solving, pack_productivity_and_time_management, pack_programming_and_algorithms, pack_prompt_engineering, pack_rag_and_embedding, pack_research_and_learning_skills, pack_research_and_paper_reading, pack_software_architecture, pack_system_design, pack_technical_english, pack_web_development];
