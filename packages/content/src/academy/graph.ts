import { ACADEMY_SKILLS, academySkillById } from './skills.js';

/**
 * The academy's prerequisite graph and learning tracks.
 *
 * Granularity: a node is a skill (= chapter). Edges are authored at COURSE level (which course
 * needs which chapters of which other course, from which of its own chapters on) plus an
 * in-course order, then expanded to skill level. Every edge carries the reason and the evidence
 * it rests on; `graph.test.ts` proves the graph is acyclic, complete and consistent.
 *
 * Evidence used (measured on the generated lessons, not assumed):
 *  - code languages per course: dsa = JavaScript (so its prerequisite is JavaScript, not Python),
 *    mobile = TypeScript, ml-foundations/fastapi = Python, nodejs = JavaScript, react = JSX;
 *  - the typescript lessons mention JavaScript 19 times, ai-agents mention prompting 25 times.
 */

export type Track = 'foundations' | 'frontend' | 'backend' | 'ai' | 'mobile';

/** `all`: every listed skill is needed. `any`: one of the listed skills is enough. */
export type Requirement = { readonly all: readonly string[] } | { readonly any: readonly string[] };

export interface CourseEdge {
  readonly course: string;
  /** hard = the lessons cannot be followed without it; soft = clearly helps, may be skipped. */
  readonly kind: 'hard' | 'soft';
  readonly requires: Requirement;
  /** First chapter (1-based) of `course` that needs it; earlier chapters are conceptual. */
  readonly from_chapter: number;
  readonly reason: string;
}

const all = (...skills: string[]): Requirement => ({ all: skills });
const any = (...skills: string[]): Requirement => ({ any: skills });

export const COURSE_EDGES: readonly CourseEdge[] = [
  { course: 'python', kind: 'soft', requires: all('programming-foundations-c1', 'programming-foundations-c2'), from_chapter: 1, reason: 'Python can be started cold; the foundations chapters on how programs and tools work make it faster.' },
  { course: 'javascript', kind: 'soft', requires: all('programming-foundations-c6'), from_chapter: 1, reason: 'The foundations course already teaches JavaScript basics; repeating them is skippable.' },
  { course: 'android-kotlin', kind: 'soft', requires: all('programming-foundations-c6', 'programming-foundations-c7'), from_chapter: 1, reason: 'Kotlin is a typed object-oriented language: variables, control flow and data from the foundations make its first chapters quick.' },
  { course: 'git', kind: 'soft', requires: all('programming-foundations-c2'), from_chapter: 1, reason: 'Needs a terminal and a working environment (professional setup chapter).' },
  { course: 'ui-ux', kind: 'hard', requires: all('html-css-c2', 'html-css-c4'), from_chapter: 2, reason: 'Accessible structure, forms and tables are discussed on real HTML (lessons carry html and css code).' },
  { course: 'typescript', kind: 'hard', requires: all('javascript-c3', 'javascript-c4', 'javascript-c6'), from_chapter: 1, reason: 'TypeScript is typed JavaScript: functions, objects and classes must be known (lessons mention JavaScript 19 times).' },
  { course: 'react', kind: 'hard', requires: all('javascript-c3', 'javascript-c4', 'javascript-c5'), from_chapter: 1, reason: 'Components are functions; props and state are objects and arrays that are transformed (lessons are JSX).' },
  { course: 'react', kind: 'hard', requires: all('javascript-c7'), from_chapter: 7, reason: 'Effects and refs rely on asynchronous behaviour and errors.' },
  { course: 'react', kind: 'soft', requires: all('html-css-c8'), from_chapter: 1, reason: 'Layout and responsive CSS are used in every example UI.' },
  { course: 'mobile', kind: 'hard', requires: all('react-c3', 'react-c4', 'react-c5'), from_chapter: 1, reason: 'React Native is React with native components: props, state and hooks are assumed.' },
  { course: 'mobile', kind: 'soft', requires: all('typescript-c2', 'typescript-c4'), from_chapter: 1, reason: 'The lessons use TypeScript code (22 blocks).' },
  { course: 'nodejs', kind: 'hard', requires: all('javascript-c3', 'javascript-c4', 'javascript-c7'), from_chapter: 1, reason: 'Callbacks, errors and async code are the core of every Node API (lessons are JavaScript).' },
  { course: 'dsa', kind: 'hard', requires: all('javascript-c2', 'javascript-c3', 'javascript-c4'), from_chapter: 1, reason: 'All algorithm lessons are written in JavaScript (37 code blocks): control flow, functions, arrays and objects.' },
  { course: 'algorithmic-thinking', kind: 'hard', requires: all('dsa-c1', 'dsa-c2', 'dsa-c3'), from_chapter: 1, reason: 'The advanced course assumes the basic vocabulary of the data-structures course: complexity analysis, arrays and lists, and the first graph and sorting ideas it builds its graph, DP and range-structure chapters on (lessons are C++).' },
  { course: 'sql', kind: 'soft', requires: all('programming-foundations-c7'), from_chapter: 1, reason: 'Thinking in data and logic helps; SQL itself starts from zero.' },
  { course: 'fastapi', kind: 'hard', requires: all('python-c2', 'python-c3', 'python-c4'), from_chapter: 1, reason: 'Functions, built-in data structures and modules are used from the first example (lessons are Python).' },
  { course: 'fastapi', kind: 'hard', requires: all('python-c5', 'python-c6'), from_chapter: 3, reason: 'Request and response models are classes; errors map to HTTP errors.' },
  { course: 'fastapi', kind: 'soft', requires: all('sql-c4'), from_chapter: 8, reason: 'Project structure and tests usually involve a database.' },
  { course: 'api-security', kind: 'hard', requires: any('nodejs-c4', 'fastapi-c1'), from_chapter: 1, reason: 'Needs HTTP and a server framework: either Node or FastAPI is enough.' },
  { course: 'api-security', kind: 'soft', requires: all('sql-c4'), from_chapter: 4, reason: 'Injection chapter is about queries.' },
  { course: 'system-design', kind: 'soft', requires: any('nodejs-c4', 'fastapi-c1'), from_chapter: 2, reason: 'Scaling an application is easier to follow after building one.' },
  { course: 'system-design', kind: 'soft', requires: all('sql-c4'), from_chapter: 3, reason: 'Replication, sharding and consistency talk about databases.' },
  { course: 'ml-foundations', kind: 'hard', requires: all('python-c2', 'python-c3', 'python-c4'), from_chapter: 3, reason: 'Regression onwards is Python code (49 blocks): functions, lists and imports.' },
  { course: 'rag', kind: 'hard', requires: all('llm-prompting-c1', 'llm-prompting-c2'), from_chapter: 1, reason: 'RAG is retrieval put into a prompt: what a prompt and a context window are must be known.' },
  { course: 'rag', kind: 'hard', requires: all('python-c2', 'python-c3'), from_chapter: 2, reason: 'Loading, chunking and indexing are built in Python.' },
  { course: 'ai-agents', kind: 'hard', requires: all('llm-prompting-c1', 'llm-prompting-c2', 'llm-prompting-c3'), from_chapter: 1, reason: 'An agent is a prompted model in a loop (lessons mention prompting 25 times).' },
  { course: 'ai-agents', kind: 'hard', requires: all('python-c2', 'python-c3', 'python-c5'), from_chapter: 2, reason: 'Agent structure and tools are code: functions, data structures and error handling.' },
  { course: 'ai-agents', kind: 'soft', requires: all('rag-c1', 'rag-c4'), from_chapter: 6, reason: 'The knowledge and retrieval chapter builds on retrieval.' },
  { course: 'llm-prompting', kind: 'soft', requires: all('python-c1'), from_chapter: 5, reason: 'Programs and tools around prompts are shown in code.' },
  { course: 'genai-apps', kind: 'hard', requires: all('python-c2', 'python-c3', 'python-c4'), from_chapter: 7, reason: 'From the text-generation app lesson on, every lesson builds an application in Python or TypeScript: functions, data structures and imports are assumed.' },
  { course: 'genai-apps', kind: 'soft', requires: all('llm-prompting-c1'), from_chapter: 5, reason: 'The prompting lessons repeat the basics, but the learner who has seen them moves faster.' },
  { course: 'missing-semester', kind: 'soft', requires: all('programming-foundations-c2'), from_chapter: 1, reason: 'A terminal and a working environment are assumed from the first lecture; the foundations chapter on the professional setup makes the shell chapters quicker.' },
  { course: 'kubernetes-hard-way', kind: 'soft', requires: all('system-design-c1'), from_chapter: 1, reason: 'The labs assume the vocabulary of containers, orchestration and deployment that the system design course introduces first.' },
  { course: 'data-science', kind: 'hard', requires: all('python-c2', 'python-c3', 'python-c4'), from_chapter: 2, reason: 'From chapter 2 on, the lessons work with pandas and NumPy in Python: functions, built-in data structures and modules are assumed.' },
  { course: 'ai-for-beginners', kind: 'hard', requires: all('python-c2', 'python-c3', 'python-c4'), from_chapter: 3, reason: 'The neural-network chapter onwards is written in Python (perceptron and framework code): functions, built-in data structures and imports are assumed, while the first two chapters stay conceptual.' },
  { course: 'deep-rl', kind: 'hard', requires: all('ml-foundations-c3', 'python-c2'), from_chapter: 1, reason: 'Every unit is Python code around a value or policy function (NumPy tables, PyTorch networks): the ML foundations chapter on learning a model and the Python chapter on functions are assumed from the first agent.' },
  { course: 'api-security', kind: 'soft', requires: all('security-101-c1'), from_chapter: 1, reason: 'The API security course assumes the vocabulary of threats, risk, zero trust and shared responsibility that security-101 builds in its first chapter.' },
  { course: 'rust-book', kind: 'soft', requires: all('programming-foundations-c7'), from_chapter: 1, reason: 'Rust starts from zero, but its ownership and borrowing chapters assume the mental model of how a program and its data are laid out that the foundations chapter on functions and data builds.' },
  { course: 'mcp-for-beginners', kind: 'soft', requires: all('python-c2'), from_chapter: 1, reason: 'The hands-on labs ship Python servers and clients (tool functions, decorators, async entry points), so the Python chapter on functions makes the code readable; the protocol lessons themselves start from zero.' },
  { course: 'deep-learning-d2l', kind: 'hard', requires: all('ml-foundations-c3', 'python-c2'), from_chapter: 2, reason: 'From the preliminaries on, every lesson is PyTorch code (tensors, autograd, training loops) around a model that is fitted to data: the ML foundations chapter on learning a model and the Python chapter on functions are assumed.' },
  { course: 'project-design', kind: 'soft', requires: all('programming-foundations-c7'), from_chapter: 1, reason: 'The course is tool-neutral: it teaches what to decide and how to write it down, and can be read by someone who has not built a system yet. The foundations chapter on data and logic only makes the code and configuration examples (C#, YAML, HTTP, SQL) quicker to read.' },
  { course: 'smol-course', kind: 'hard', requires: all('python-c2', 'python-c3', 'python-c4'), from_chapter: 1, reason: "The labs and code of fine-tuning small models are Python: functions, data structures and modules are used from the first unit." },
];

/**
 * In-course predecessors for chapters that do NOT simply follow the previous one. Every other
 * chapter n depends on chapter n-1. Indexes are 1-based chapter positions.
 */
export const IN_COURSE_PREDECESSORS: Readonly<Record<string, Readonly<Record<number, readonly number[]>>>> = {
  'ui-ux': { 3: [2], 4: [2], 5: [2], 6: [2], 7: [6], 8: [2, 6] },
  'system-design': { 6: [1], 7: [6], 8: [7] },
  nodejs: { 3: [1], 4: [1, 3], 5: [1], 6: [5], 7: [4], 8: [5] },
  git: { 7: [4], 8: [2] },
  'html-css': { 5: [1] },
  'api-security': { 3: [2], 4: [1], 5: [4], 6: [2], 7: [3], 8: [1] },
  sql: { 8: [4, 5] },
  rag: { 8: [6] },
  'llm-prompting': { 7: [2], 8: [5, 6] },
  // genai-apps mirrors the 22 upstream lessons (chapter n = lesson n-1): the first five are foundations, then each
  // application lesson builds on text generation; RAG needs search; agents need function calling; the model
  // lessons (open source, fine-tuning, SLM, Mistral, Meta) need the LLM survey and, for the last three, agents.
  'genai-apps': { 3: [2], 4: [2], 5: [2], 6: [5], 7: [6, 1], 8: [7], 9: [7], 10: [7], 11: [7], 12: [8], 13: [7], 14: [7, 4], 15: [7], 16: [9], 17: [3, 7], 18: [12], 19: [3, 7], 20: [17], 21: [17], 22: [17] },
};

/**
 * Courses that are built and in the catalog but deliberately not on a track yet: the owner decides where they belong,
 * so they must not move the existing study order. They are skipped by `studyOrder` until they are added to TRACKS.
 */
export const PENDING_PLACEMENT: ReadonlySet<string> = new Set(['security-101']);

/** Which courses make up each track (a course may serve several tracks). */
export const TRACKS: Readonly<Record<Track, readonly string[]>> = {
  foundations: ['programming-foundations', 'missing-semester', 'git', 'python', 'javascript', 'dsa', 'algorithmic-thinking', 'rust-book'],
  frontend: ['html-css', 'javascript', 'typescript', 'react', 'ui-ux'],
  backend: ['python', 'sql', 'fastapi', 'nodejs', 'api-security', 'system-design', 'project-design', 'kubernetes-hard-way'],
  ai: ['python', 'llm-prompting', 'genai-apps', 'data-science', 'ai-for-beginners', 'ml-foundations', 'deep-rl', 'rag', 'ai-agents', 'mcp-for-beginners', 'deep-learning-d2l', 'smol-course'],
  mobile: ['javascript', 'typescript', 'react', 'mobile', 'android-kotlin'],
};

export interface LearnerProfile {
  readonly goal: 'software-engineer';
  /** 0..1: how much the learner wants each track. 0 drops it from the plan. */
  readonly track_weights: Readonly<Record<Track, number>>;
  readonly minutes_per_day: number;
}

/** The owner: a finance professional becoming a full engineer, with AI, apps and UI/UX as priorities. */
export const DEFAULT_PROFILE: LearnerProfile = {
  goal: 'software-engineer',
  track_weights: { foundations: 1, frontend: 0.9, backend: 1, ai: 1, mobile: 0.8 },
  minutes_per_day: 90,
};

/**
 * How deep a course sits in the course-level graph: the longest chain of (hard or soft) prerequisite
 * courses below it. 0 = can be started cold. Derived from the edges, never authored, so it cannot
 * disagree with them.
 */
export function courseDepth(courseId: string, edges: readonly CourseEdge[] = COURSE_EDGES, seen: readonly string[] = []): number {
  if (seen.includes(courseId)) throw new Error(`course cycle: ${[...seen, courseId].join(' -> ')}`);
  const parents = new Set(
    edges.filter((e) => e.course === courseId).flatMap((e) => requirementSkills(e.requires).map((id) => id.replace(/-c\d+$/, ''))),
  );
  let depth = 0;
  for (const parent of parents) depth = Math.max(depth, 1 + courseDepth(parent, edges, [...seen, courseId]));
  return depth;
}

export interface SkillPrerequisites {
  readonly hard: readonly Requirement[];
  readonly soft: readonly Requirement[];
}

function inCoursePredecessors(courseId: string, chapterIndex: number): readonly number[] {
  if (chapterIndex <= 1) return [];
  return IN_COURSE_PREDECESSORS[courseId]?.[chapterIndex] ?? [chapterIndex - 1];
}

/** Expands the authored edges into per-skill requirements (hard and soft). */
export function buildPrerequisites(): ReadonlyMap<string, SkillPrerequisites> {
  const result = new Map<string, { hard: Requirement[]; soft: Requirement[] }>();
  for (const skill of ACADEMY_SKILLS) {
    const hard: Requirement[] = [];
    const soft: Requirement[] = [];
    const before = inCoursePredecessors(skill.course_id, skill.chapter_index);
    if (before.length > 0) hard.push({ all: before.map((n) => `${skill.course_id}-c${n}`) });
    for (const edge of COURSE_EDGES) {
      if (edge.course === skill.course_id && edge.from_chapter === skill.chapter_index) (edge.kind === 'hard' ? hard : soft).push(edge.requires);
    }
    result.set(skill.skill_id, { hard, soft });
  }
  return result;
}

export const SKILL_PREREQUISITES: ReadonlyMap<string, SkillPrerequisites> = buildPrerequisites();

export const requirementSkills = (requirement: Requirement): readonly string[] => ('all' in requirement ? requirement.all : requirement.any);

/** Every skill a requirement list mentions (used for ordering and validation). */
function mentioned(requirements: readonly Requirement[]): string[] {
  return requirements.flatMap((r) => [...requirementSkills(r)]);
}

export interface GraphReport {
  readonly unknown_skills: readonly string[];
  readonly cycle: readonly string[];
}

/** Checks that every referenced skill exists and that the hard+soft graph has no cycle. */
export function validateGraph(prerequisites: ReadonlyMap<string, SkillPrerequisites> = SKILL_PREREQUISITES): GraphReport {
  const unknown = new Set<string>();
  const deps = new Map<string, string[]>();
  for (const [skillId, reqs] of prerequisites) {
    const needed = mentioned([...reqs.hard, ...reqs.soft]);
    for (const id of needed) if (academySkillById(id) === undefined) unknown.add(id);
    deps.set(skillId, needed);
  }
  const state = new Map<string, 1 | 2>();
  let cycle: string[] = [];
  const visit = (id: string, path: string[]): boolean => {
    if (state.get(id) === 2) return false;
    if (state.get(id) === 1) {
      cycle = [...path.slice(path.indexOf(id)), id];
      return true;
    }
    state.set(id, 1);
    for (const next of deps.get(id) ?? []) if (visit(next, [...path, id])) return true;
    state.set(id, 2);
    return false;
  };
  for (const id of deps.keys()) if (visit(id, [])) break;
  return { unknown_skills: [...unknown], cycle };
}

/** Courses of the tracks the learner wants, with the weight of the best track that includes them. */
export function courseWeights(profile: LearnerProfile = DEFAULT_PROFILE): ReadonlyMap<string, number> {
  const weights = new Map<string, number>();
  for (const [track, courses] of Object.entries(TRACKS) as [Track, readonly string[]][]) {
    const w = profile.track_weights[track];
    if (w <= 0) continue;
    for (const course of courses) weights.set(course, Math.max(weights.get(course) ?? 0, w));
  }
  return weights;
}

/**
 * A deterministic study order for the profile: only skills of wanted courses, every skill after
 * all its prerequisites (hard and soft), shallower courses first (see courseDepth), then heavier
 * tracks, then the catalog order of the course, then the chapter number. Pure: same input, same output.
 */
export function studyOrder(profile: LearnerProfile = DEFAULT_PROFILE, prerequisites: ReadonlyMap<string, SkillPrerequisites> = SKILL_PREREQUISITES): readonly string[] {
  const weights = courseWeights(profile);
  const wanted = new Set(ACADEMY_SKILLS.filter((s) => weights.has(s.course_id)).map((s) => s.skill_id));
  // Pull in prerequisites from courses outside the chosen tracks: they are needed to reach the goal.
  const queue = [...wanted];
  while (queue.length > 0) {
    const id = queue.pop() as string;
    const reqs = prerequisites.get(id);
    if (reqs === undefined) continue;
    for (const requirement of reqs.hard) {
      // `all`: every skill is pulled in; `any`: one alternative is enough, so take the first.
      const needed = "all" in requirement ? requirement.all : requirement.any.some((id) => wanted.has(id)) ? [] : [requirement.any[0] as string];
      for (const dep of needed) {
        if (!wanted.has(dep)) {
          wanted.add(dep);
          queue.push(dep);
        }
      }
    }
  }
  const courseRank = new Map(ACADEMY_SKILLS.map((s) => s.course_id).filter((c, i, a) => a.indexOf(c) === i).map((c, i) => [c, i] as const));
  // Foundations before specialities (course depth), then what the learner wants most, then catalog order.
  const priority = (id: string): [number, number, number, number] => {
    const skill = academySkillById(id)!;
    return [courseDepth(skill.course_id), -(weights.get(skill.course_id) ?? 0), courseRank.get(skill.course_id) ?? 0, skill.chapter_index];
  };
  const order: string[] = [];
  const placed = new Set<string>();
  const remaining = new Set(wanted);
  while (remaining.size > 0) {
    const ready = [...remaining].filter((id) => {
      const reqs = prerequisites.get(id)!;
      const ok = (requirement: Requirement): boolean => {
        const present = requirementSkills(requirement).filter((s) => wanted.has(s));
        if (present.length === 0) return true;
        return 'all' in requirement ? present.every((s) => placed.has(s)) : present.some((s) => placed.has(s));
      };
      return reqs.hard.every(ok) && reqs.soft.every(ok);
    });
    if (ready.length === 0) throw new Error('study order stalled: the prerequisite graph has a cycle');
    ready.sort((a, b) => {
      const pa = priority(a);
      const pb = priority(b);
      return pa[0] - pb[0] || pa[1] - pb[1] || pa[2] - pb[2] || pa[3] - pb[3];
    });
    const next = ready[0] as string;
    order.push(next);
    placed.add(next);
    remaining.delete(next);
  }
  return order;
}
