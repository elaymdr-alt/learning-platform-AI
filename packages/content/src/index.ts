/**
 * @lpa/content — authored curriculum, teaching material and question bank.
 *
 * Master §10 separates the knowledge plane from the learner-state plane, and
 * phase 03 §16 requires the teaching loop to have real material behind it. This
 * package supplies that material as *authored* data, so the whole loop runs
 * without a paid model provider, and it supplies the retrieval corpus that
 * `@lpa/knowledge-retrieval` indexes (phase 07 §18.6).
 *
 * Generation of new content is a probabilistic stage and stays behind
 * `@lpa/agent-runtime`; nothing here calls a model.
 */

export * from './types.js';
export * from './materialise.js';
export * from './packs.js';
export * from './library.js';
export * from './seed.js';
export { pythonPack } from './python.js';
export { mathematicsPack } from './mathematics.js';
export * from './authoring.js';
export { AUTHORED_COURSES } from './courses/index.js';
export * from './exercises/index.js';
export * from './fa/overlay.js';
export * from './mc/overlay.js';
export * from './depth/types.js';
export * from './depth/lookup.js';
export * from './academy/catalog.js';
export * from './academy/types.js';
export * from './academy/concepts.js';
export * from './academy/lab.js';
export * from './academy/labs/index.js';
export * from './academy/courses/index.js';
export * from './academy/lab-links.js';
export * from './academy/lab-skill-map.js';
export * from './academy/graph.js';
export * from './academy/learning-path.js';
export * from './academy/mastery.js';
export * from './academy/placement.js';
export * from './academy/planner.js';
export * from './academy/skills.js';
export * from './academy/diagnostic.js';
export * from './academy/memory.js';
export * from './academy/audio-plan.js';
