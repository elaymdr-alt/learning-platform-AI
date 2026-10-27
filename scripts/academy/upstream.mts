/**
 * How an upstream course is laid out, so an academy course can mirror it exactly (one chapter per upstream
 * module or lecture, lessons cut from that module's own text and nothing else).
 *
 * A rule per course says, for a chunk path (the part of the chunk id after `<course>:`), which chapter it
 * belongs to and which upstream unit (lecture, lesson, file). Chunks are joined in file order, so a unit's
 * text reads as the upstream author wrote it.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export interface Chunk {
  readonly id: string;
  readonly title: string;
  readonly text: string;
  readonly url: string;
}

export interface Unit {
  readonly key: string;
  /** English title: the file or folder name made readable (the model turns it into a Persian title). */
  readonly titleEn: string;
  readonly chunks: readonly Chunk[];
}

export interface UpstreamChapter {
  readonly key: string;
  readonly titleEn: string;
  readonly units: readonly Unit[];
}

interface Rule {
  /** Returns null to leave a path out. */
  readonly place: (path: string) => { chapter: string; chapterTitle: string; unit: string; unitTitle: string } | null;
  /** Explicit chapter order (keys); unlisted chapters follow in path order. */
  readonly order?: readonly string[];
  /** Note for the writer: what the upstream course is and how code should be treated. */
  readonly note: string;
  /** Source text one lesson is written from, and the most lessons one unit is cut into (defaults: 15000 and 6). */
  readonly lessonChars?: number;
  readonly maxLessons?: number;
}

const words = (slug: string): string => slug.replace(/\.md$/, '').replace(/[-_]+/g, ' ').replace(/^\d+[.\-\s]*/, '').trim();

/** Sub-lesson folders of the big MCP modules, grouped into chapters (folders match by prefix). */
const MCP_GROUPS: Readonly<Record<string, readonly { id: string; title: string; folders: readonly string[] }[]>> = {
  '03': [
    { id: 'a', title: 'Part 1: first server and client', folders: ['README', '01-', '02-'] },
    { id: 'b', title: 'Part 2: LLM client, VS Code, stdio', folders: ['03-', '04-', '05-'] },
    { id: 'c', title: 'Part 3: streaming, testing, deployment', folders: ['06-', '07-', '08-', '09-', '10-'] },
    { id: 'd', title: 'Part 4: auth, hosts, inspector, sampling, apps', folders: ['11-', '12-', '13-', '14-', '15-'] },
  ],
  '05': [
    { id: 'a', title: 'Part 1: adversarial agents, context, integration', folders: ['README', 'mcp-adversarial', 'mcp-contextengineering', 'mcp-foundry', 'mcp-integration'] },
    { id: 'b', title: 'Part 2: multi-modality, OAuth, protocol, real-time search', folders: ['mcp-multi-modality', 'mcp-oauth2', 'mcp-protocol', 'mcp-realtimesearch'] },
    { id: 'c', title: 'Part 3: streaming, roots, routing, sampling, scaling', folders: ['mcp-realtimestreaming', 'mcp-root', 'mcp-routing', 'mcp-sampling', 'mcp-scaling'] },
    { id: 'd', title: 'Part 4: security', folders: ['mcp-security'] },
    { id: 'e', title: 'Part 5: transport and web search', folders: ['mcp-transport', 'web-search'] },
  ],
  '11': [
    { id: 'a', title: 'Part 1: introduction, architecture, security', folders: ['README', '00-', '01-', '02-'] },
    { id: 'b', title: 'Part 2: setup, database, MCP server', folders: ['03-', '04-', '05-'] },
    { id: 'c', title: 'Part 3: tools and semantic search', folders: ['06-', '07-'] },
    { id: 'd', title: 'Part 4: testing, VS Code, deployment', folders: ['08-', '09-', '10-'] },
    { id: 'e', title: 'Part 5: monitoring and best practices', folders: ['11-', '12-'] },
  ],
};

/** The core path of Dive into Deep Learning, in teaching order. */
const D2L_CHAPTERS: readonly string[] = [
  'chapter_introduction',
  'chapter_preliminaries',
  'chapter_linear-regression',
  'chapter_linear-classification',
  'chapter_multilayer-perceptrons',
  'chapter_builders-guide',
  'chapter_convolutional-neural-networks',
  'chapter_convolutional-modern',
  'chapter_recurrent-neural-networks',
  'chapter_recurrent-modern',
  'chapter_attention-mechanisms-and-transformers',
  'chapter_computer-vision',
  'chapter_natural-language-processing-pretraining',
  'chapter_natural-language-processing-applications',
  'chapter_generative-adversarial-networks',
];

interface ChapterSpec {
  readonly key: string;
  readonly title: string;
  /** Files (paths relative to their source) that belong to the chapter, in reading order. */
  readonly files: readonly RegExp[];
  /** One unit for the whole chapter (small files read as one text) instead of one unit per file. */
  readonly merge?: boolean;
}

/** cp-algorithms articles chosen and grouped into chapters of at most nine lessons (one lesson per article of up to 15k characters). */
const ALGO_CHAPTERS: readonly ChapterSpec[] = [
  { key: 'a01', title: 'Graph search: BFS, DFS, components, cycles, topological order', files: [/graph\/breadth-first-search/, /graph\/01_bfs/, /graph\/depth-first-search/, /graph\/search-for-connected-components/, /graph\/bipartite-check/, /graph\/finding-cycle/, /graph\/topological-sort/] },
  { key: 'a02', title: 'Shortest paths', files: [/graph\/dijkstra\.md/, /graph\/dijkstra_sparse/, /graph\/bellman_ford/, /graph\/finding-negative-cycle/, /graph\/all-pair-shortest-path-floyd-warshall/, /graph\/desopo_pape/] },
  { key: 'a03', title: 'Spanning trees, connectivity and 2-SAT', files: [/graph\/mst_kruskal\.md/, /graph\/mst_prim/, /data_structures\/disjoint_set_union/, /graph\/bridge-searching\.md/, /graph\/strongly-connected-components/, /graph\/2SAT/] },
  { key: 'a04', title: 'Trees: LCA, heavy-light and centroid decomposition, Euler paths', files: [/graph\/lca\.md/, /graph\/lca_binary_lifting/, /graph\/lca_tarjan/, /graph\/hld/, /graph\/centroid_decomposition/, /graph\/euler_path/] },
  { key: 'a05', title: 'Flows and matchings', files: [/graph\/edmonds_karp/, /graph\/dinic/, /graph\/min_cost_flow/, /graph\/kuhn_maximum_bipartite_matching/, /graph\/hungarian-algorithm/, /graph\/push-relabel\.md/] },
  { key: 'a06', title: 'Dynamic programming', files: [/dynamic_programming\/intro-to-dp/, /dynamic_programming\/knapsack/, /dynamic_programming\/longest_increasing_subsequence/, /dynamic_programming\/divide-and-conquer-dp/, /dynamic_programming\/knuth-optimization/, /dynamic_programming\/profile-dynamics/, /dynamic_programming\/zero_matrix/] },
  { key: 'a07', title: 'Data structures for ranges: Fenwick, sparse table, sqrt decomposition, segment tree', files: [/data_structures\/fenwick/, /data_structures\/sparse-table/, /data_structures\/sqrt_decomposition/, /data_structures\/segment_tree/] },
  { key: 'a08', title: 'Advanced data structures: treap, heaps, sqrt tree, order statistics', files: [/data_structures\/treap/, /data_structures\/randomized_heap/, /data_structures\/sqrt-tree/, /data_structures\/deleting_in_log_n/, /sequences\/rmq/, /sequences\/k-th/, /sequences\/mex/] },
  { key: 'a09', title: 'Strings: prefix and Z functions, hashing, palindromes', files: [/string\/prefix-function/, /string\/z-function/, /string\/string-hashing/, /string\/rabin-karp/, /string\/manacher/, /string\/lyndon_factorization/] },
  { key: 'a10', title: 'Strings: suffix structures, Aho-Corasick, parsing', files: [/string\/suffix-array/, /string\/suffix-automaton/, /string\/aho_corasick/, /string\/suffix-tree-ukkonen/, /string\/expression_parsing/] },
  { key: 'a11', title: 'Number theory for algorithms', files: [/algebra\/binary-exp/, /algebra\/euclid-algorithm/, /algebra\/extended-euclid-algorithm/, /algebra\/module-inverse/, /algebra\/chinese-remainder-theorem/, /algebra\/sieve-of-eratosthenes/, /algebra\/factorization/, /algebra\/phi-function/] },
  { key: 'a12', title: 'Counting: combinatorics and bit tricks', files: [/combinatorics\/binomial-coefficients/, /combinatorics\/inclusion-exclusion/, /combinatorics\/burnside/, /combinatorics\/catalan-numbers/, /combinatorics\/bracket_sequences/, /combinatorics\/stars_and_bars/, /algebra\/bit-manipulation/, /algebra\/fibonacci-numbers/] },
  { key: 'a13', title: 'Games, puzzles and scheduling', files: [/game_theory\/games_on_graphs/, /game_theory\/sprague-grundy-nim/, /others\/josephus_problem/, /others\/tortoise_and_hare\.md/, /others\/15-puzzle/, /schedules\/schedule_one_machine/, /schedules\/schedule_two_machines/, /others\/maximum_average_segment/] },
];

/** The project-design course: arc42 documentation, decisions, Azure architecture guidance, documentation and review practice. */
const DESIGN_CHAPTERS: readonly ChapterSpec[] = [
  { key: 'p01', title: 'Goals, constraints and context (arc42 sections 1-3)', merge: true, files: [/EN\/adoc\/0[123]_/, /_pages\/section-[123]\.md/] },
  { key: 'p02', title: 'Solution strategy, building blocks, runtime (arc42 sections 4-6)', merge: true, files: [/EN\/adoc\/0[456]_/, /_pages\/section-[456]\.md/] },
  { key: 'p03', title: 'Deployment and cross-cutting concepts (arc42 sections 7-8)', merge: true, files: [/EN\/adoc\/0[78]_/, /_pages\/section-[78]\.md/] },
  { key: 'p04', title: 'Architecture decisions and ADRs', merge: true, files: [/EN\/adoc\/09_/, /_pages\/section-9\.md/, /^_tabs\//, /^_posts\//, /^index\.md$/] },
  { key: 'p05', title: 'Quality requirements, risks, glossary (arc42 sections 10-12)', merge: true, files: [/EN\/adoc\/1[012]_/, /_pages\/section-1[012]\.md/] },
  { key: 'p06', title: 'Architecture styles', files: [/guide\/architecture-styles\/(?!index)/] },
  { key: 'p07', title: 'Design principles', files: [/guide\/design-principles\/(?!index|identity|managed-services)/] },
  { key: 'p08', title: 'Domain analysis for microservices', files: [/microservices\/model\//] },
  { key: 'p08b', title: 'Microservice design: APIs, data, communication, gateways', files: [/microservices\/design\/(?!index|patterns|compute-options|orchestration)/] },
  { key: 'p09', title: 'Resilience patterns', files: [/patterns\/circuit-breaker/, /patterns\/retry-content/, /patterns\/bulkhead/, /patterns\/throttling/, /patterns\/saga-content/] },
  { key: 'p10', title: 'Messaging and data patterns', files: [/patterns\/cqrs/, /patterns\/event-sourcing/, /patterns\/publisher-subscriber/, /patterns\/competing-consumers/, /patterns\/idempotent-consumer/] },
  { key: 'p11', title: 'Structure and migration patterns', files: [/patterns\/strangler-fig/, /patterns\/anti-corruption-layer/, /patterns\/backends-for-frontends/, /patterns\/sidecar/, /patterns\/ambassador/, /patterns\/gateway-aggregation/, /patterns\/gateway-offloading/, /patterns\/cache-aside/] },
  { key: 'p12', title: 'Performance antipatterns', files: [/antipatterns\/busy-database/, /antipatterns\/chatty-io/, /antipatterns\/extraneous-fetching/, /antipatterns\/improper-instantiation/, /antipatterns\/no-caching/, /antipatterns\/retry-storm/, /antipatterns\/synchronous-io/] },
  { key: 'p13', title: 'Designing and implementing APIs', files: [/best-practices\/api-design/, /best-practices\/api-implementation/] },
  { key: 'p14', title: 'Caching, faults and background work', files: [/best-practices\/caching/, /best-practices\/transient-faults/, /best-practices\/background-jobs/] },
  { key: 'p15', title: 'Monitoring', files: [/best-practices\/monitoring/] },
  { key: 'p16', title: 'Documentation that works (Diataxis)', merge: true, files: [/^source\/(?!translation)/] },
  { key: 'p17', title: 'Code review practice', merge: true, files: [/^review\//] },
  { key: 'p18', title: 'The twelve-factor app', merge: true, files: [/^content\//] },
];

/** GitHub Copilot paired-programming course: topic folders grouped into chapters (LICENSE, SECURITY and conduct files are left out). */
const COPILOT_CHAPTERS: readonly ChapterSpec[] = [
  { key: 'g01', title: 'Getting started and advanced Copilot features', merge: true, files: [/^Getting-Started-with-GitHub-Copilot\//, /^Using-Advanced-GitHub-Copilot-Features\//] },
  { key: 'g02', title: 'Copilot with Python, JavaScript and C#', files: [/^Using-GitHub-Copilot-with-Python\//, /^Using-GitHub-Copilot-with-JavaScript\//, /^Using-GitHub-Copilot-with-CSharp\//] },
  { key: 'g03', title: 'Copilot for SQL and data science', files: [/^Challenging-GitHub-Copilot-with-SQL\//, /^GitHub-Copilot-for-Data-Scientists\//] },
  { key: 'g04', title: 'Mini game and MCP with Copilot', merge: true, files: [/^Creating-Mini-Game-with-GitHub-Copilot\/README/, /^Integrate-MCP-with-Copilot\//] },
  { key: 'g05', title: 'Migrating languages and upgrading legacy projects', files: [/^Migrating-Languages\//, /^Upgrading-Legacy-Projects\//] },
  { key: 'g06', title: 'GitHub Copilot CLI', files: [/^Using-GitHub-Copilot-CLI\//] },
  { key: 'g07', title: 'GitHub Copilot coding agent', files: [/^Using-GitHub-Copilot-Coding-Agent\//] },
  { key: 'g08', title: 'GitHub Copilot for Azure', files: [/^Using-GitHub-Copilot-for-Azure-to-Deploy-to-Cloud\//] },
];

/** LangGraph (OSS docs) and LangSmith (observability, prompts, datasets, evaluation), grouped into chapters. */
const LANGGRAPH_CHAPTERS: readonly ChapterSpec[] = [
  { key: 'l01', title: 'LangGraph: first steps and the way of thinking', files: [/oss\/langgraph\/(overview|install|quickstart|thinking-in-langgraph|choosing-apis|local-server|studio)\./] },
  { key: 'l02', title: 'The graph API', files: [/oss\/langgraph\/(graph-api|use-graph-api)\./] },
  { key: 'l03', title: 'Functional API, workflows and the Pregel runtime', files: [/oss\/langgraph\/(functional-api|use-functional-api|workflows-agents|pregel)\./] },
  { key: 'l04', title: 'Persistence, memory and time travel', files: [/oss\/langgraph\/(persistence|checkpointers|add-memory|stores|use-time-travel)\./] },
  { key: 'l05', title: 'Streaming, interrupts and fault tolerance', files: [/oss\/langgraph\/(streaming|event-streaming|interrupts|fault-tolerance)\./] },
  { key: 'l06', title: 'Subgraphs, RAG and SQL agents, testing, deployment, front ends', files: [/oss\/langgraph\//] },
  { key: 's01', title: 'LangSmith observability and tracing', files: [/langsmith\/(observability|log-|nest-traces|distributed-tracing|attach-user-feedback|filter-traces|insights|cost-tracking|monitor-deployment)/] },
  { key: 's02', title: 'LangSmith prompts and datasets', files: [/langsmith\/(prompt-engineering|create-a-prompt|manage-prompts|manage-datasets)/] },
  { key: 's03', title: 'Evaluation concepts, evaluators and judges', files: [/langsmith\/(evaluation|evaluators|evaluate-llm-application|compare-experiment|analyze-an-experiment|annotation-queues|code-evaluator|llm-as-judge|online-evaluations)/] },
  { key: 's04', title: 'Evaluation tutorials and testing', files: [/langsmith\/(evaluate-|local-dev-testing|pytest)/] },
];

function chapterRule(specs: readonly ChapterSpec[], place: (path: string) => string): (path: string) => { chapter: string; chapterTitle: string; unit: string; unitTitle: string } | null {
  return (path) => {
    const spec = specs.find((c) => c.files.some((f) => f.test(path)));
    if (spec === undefined) return null;
    const unit = spec.merge === true ? spec.key : place(path);
    return { chapter: spec.key, chapterTitle: spec.title, unit, unitTitle: spec.merge === true ? spec.title : words(unit) };
  };
}
const fileUnit = (path: string): string => path.replace(/\.[a-z]+$/, '').split('/').slice(-2).join('-');

const RULES: Record<string, Rule> = {
  // MIT "The Missing Semester" 2026: one chapter per lecture, in the order the lectures were given.
  'missing-semester': {
    order: ['course-shell', 'command-line-environment', 'development-environment', 'debugging-profiling', 'version-control', 'shipping-code', 'agentic-coding', 'beyond-code', 'code-quality'],
    place: (path) => {
      const m = /^_2026\/([a-z-]+)\.md$/.exec(path);
      if (m === null || m[1] === 'index') return null;
      return { chapter: m[1] as string, chapterTitle: words(m[1] as string), unit: m[1] as string, unitTitle: words(m[1] as string) };
    },
    note: 'The passages are MIT lecture notes on the shell, editors, Git, debugging, packaging and agentic coding. Commands are for a Unix-like shell; keep them exactly. Mention macOS/Linux/Windows differences only when the passages do.',
  },
  // Microsoft Security-101: chapter = module (1..8), unit = one lesson file.
  'security-101': {
    place: (path) => {
      const m = /^(\d)\.(\d) (.+)\.md$/.exec(path);
      if (m === null) return null;
      return { chapter: `m${m[1]}`, chapterTitle: `module ${m[1]}`, unit: `${m[1]}.${m[2]}`, unitTitle: m[3] as string };
    },
    note: 'The passages are Microsoft Security 101 lessons (concepts, zero trust, Microsoft security products). Teach the concept first; say which Microsoft product a passage names, never assume the learner uses it.',
  },
  // Microsoft Data Science for Beginners: chapter = the six sections, unit = one lesson folder (README + assignment).
  'data-science': {
    place: (path) => {
      const m = /^(\d)-([A-Za-z-]+)\/(\d\d-[A-Za-z-]+)\/(README|assignment)\.md$/.exec(path);
      if (m === null) return null;
      return { chapter: `s${m[1]}`, chapterTitle: (m[2] as string).replace(/-/g, ' '), unit: m[3] as string, unitTitle: words(m[3] as string) };
    },
    note: 'The passages are Microsoft Data Science for Beginners lessons with Python (pandas, matplotlib) and some Azure. Keep code exactly; the lesson assignment may be summarised as a practice task.',
  },
  // Kubernetes the Hard Way: 13 short labs, grouped into five stages so each chapter has enough source text to teach from.
  'kubernetes-hard-way': {
    place: (path) => {
      const m = /^docs\/(\d\d)-(.+)\.md$/.exec(path);
      if (m === null) return null;
      const n = Number(m[1]);
      const stage = n <= 3 ? 'a' : n <= 6 ? 'b' : n <= 8 ? 'c' : n <= 11 ? 'd' : 'e';
      const titles: Record<string, string> = { a: 'setup: prerequisites, jumpbox, compute resources', b: 'certificates, kubeconfigs and encryption keys', c: 'bootstrapping etcd and the control plane', d: 'workers, kubectl and pod networking', e: 'smoke test and cleanup' };
      return { chapter: stage, chapterTitle: titles[stage] as string, unit: stage, unitTitle: titles[stage] as string };
    },
    note: 'The passages are the labs of Kubernetes the Hard Way (a manual cluster bootstrap on Debian VMs). Commands and file contents must stay exactly as in the passages; explain what each command does and why the step exists.',
  },
  // Microsoft AI for Beginners: chapter = the numbered section folder, unit = one lesson folder inside it.
  'ai-for-beginners': {
    place: (path) => {
      const m = /^lessons\/([1-7])-([A-Za-z]+)\/(?:(\d\d-[A-Za-z]+)\/)?(?:lab\/)?(README|assignment)\.md$/.exec(path);
      if (m === null) return null;
      const lesson = m[3] ?? `${m[1]}-${m[2]}`;
      return { chapter: `s${m[1]}`, chapterTitle: m[2] as string, unit: lesson, unitTitle: words(lesson) };
    },
    note: 'The passages are Microsoft AI for Beginners lessons (symbolic AI, neural networks with TensorFlow and PyTorch, computer vision, NLP). Keep code exactly; notebooks are referred to, not reproduced.',
  },
  // Hugging Face Deep RL class: chapter = unit folder (unit0..unit8, bonus units); the whole unit is one source.
  'deep-rl': {
    place: (path) => {
      const m = /^units\/en\/(unit\d+|unitbonus\d+)\/(.+)\.mdx$/.exec(path);
      if (m === null || /^(quiz|certification)$/.test(m[2] as string)) return null;
      return { chapter: m[1] as string, chapterTitle: (m[1] as string).replace(/unit(bonus)?/, (_, b) => (b ? 'bonus unit ' : 'unit ')), unit: m[1] as string, unitTitle: m[1] as string };
    },
    order: ['unit0', 'unit1', 'unit2', 'unit3', 'unit4', 'unit5', 'unit6', 'unit7', 'unit8', 'unitbonus1', 'unitbonus2', 'unitbonus3', 'unitbonus5'],
    note: 'The passages are Hugging Face Deep Reinforcement Learning class units (theory plus hands-on with Gymnasium, Stable-Baselines3, Hugging Face Hub). Keep code exactly; hands-on parts run in Colab.',
  },
  // The Rust Programming Language: chapter = book chapter (ch01..ch21), the appendices come last as one chapter.
  'rust-book': {
    order: Array.from({ length: 22 }, (_, i) => `ch${String(i).padStart(2, '0')}`).concat('zz'),
    place: (path) => {
      const m = /^src\/(?:ch(\d\d)-\d\d-.+|appendix-\d\d-.+)\.md$/.exec(path);
      if (m === null) return null;
      return m[1] === undefined
        ? { chapter: 'zz', chapterTitle: 'appendices', unit: 'zz', unitTitle: 'appendices' }
        : { chapter: `ch${m[1]}`, chapterTitle: `Rust book chapter ${Number(m[1])}`, unit: `ch${m[1]}`, unitTitle: `chapter ${Number(m[1])}` };
    },
    note: 'The passages are chapters of the official Rust book. Keep Rust code exactly; explain compiler errors the passages show and why the compiler rejects the code.',
  },
  // cp-algorithms (CC BY-SA 4.0): the hard, problem-solving side of algorithms; chosen articles grouped by technique.
  'algorithmic-thinking': {
    order: ALGO_CHAPTERS.map((c) => c.key),
    place: chapterRule(ALGO_CHAPTERS, fileUnit),
    note: 'The passages are cp-algorithms articles: each explains the idea behind an algorithm, why it works, its complexity and a C++ implementation. Teach the way of thinking (what to notice in a problem, how the idea arises, what it costs); keep code exactly and explain it.',
  },
  // Architecture and documentation practice from several open sources, ordered from requirements to operation.
  'project-design': {
    order: DESIGN_CHAPTERS.map((c) => c.key),
    place: chapterRule(DESIGN_CHAPTERS, fileUnit),
    note: 'The passages come from arc42, the ADR community site, Azure Architecture Center, Diataxis, Google engineering practices and the twelve-factor app. Teach tool-neutral thinking: what to decide, how to write it down, why. When a passage is about Azure services, say so and give the general idea first.',
  },
  // Microsoft MCP for Beginners: one chapter per numbered module; the three big modules (03, 05, 11) are cut into several
  // chapters, each a run of their sub-lesson folders (about 60-110k characters), so no lesson has to be written from 40k+.
  // Samples and solutions are left out (code, not teaching text).
  'mcp-for-beginners': {
    place: (path) => {
      const m = /^(\d\d)-([A-Za-z]+[A-Za-z-]*)\/(.+)\.md$/.exec(path);
      if (m === null || /\/(solution|samples?|src|translations)\//.test(path) || /\/(solution|samples?)\//.test(`/${m[3]}/`)) return null;
      const module = m[1] as string;
      // Community contributions and early-adopter stories are news and links, not something to learn from.
      if (module === '06' || module === '07') return null;
      const folder = (m[3] as string).split('/')[0] as string;
      const group = MCP_GROUPS[module]?.find((g) => g.folders.some((f) => folder === f || folder.startsWith(f)));
      if (group !== undefined) return { chapter: `m${module}${group.id}`, chapterTitle: `${words(m[2] as string)} ${group.title}`, unit: `m${module}${group.id}`, unitTitle: `${words(m[2] as string)} ${group.title}` };
      return { chapter: `m${module}`, chapterTitle: words(m[2] as string), unit: `m${module}`, unitTitle: words(m[2] as string) };
    },
    note: 'The passages are Microsoft MCP for Beginners modules (Model Context Protocol: concepts, security, building servers and clients in several languages, hands-on labs). Keep code exactly and name the language of each snippet.',
  },
  // Dive into Deep Learning (d2l.ai): the core path of the book, one chapter per book chapter (appendices, installation, notation,
  // preface and the specialised chapters are left out). A chapter is cut into up to 9 lessons of about 25k characters.
  'deep-learning-d2l': {
    lessonChars: 25_000,
    maxLessons: 9,
    order: D2L_CHAPTERS,
    place: (path) => {
      const m = /^(chapter_[a-z-]+)\/.+\.md$/.exec(path);
      if (m === null || !D2L_CHAPTERS.includes(m[1] as string)) return null;
      const title = words((m[1] as string).replace(/^chapter_/, ''));
      return { chapter: m[1] as string, chapterTitle: title, unit: m[1] as string, unitTitle: title };
    },
    note: 'The passages are chapters of Dive into Deep Learning (d2l.ai): theory, math and PyTorch code. Keep code exactly (PyTorch) and explain what each block computes and why; formulas are given in words and in the original notation.',
  },
  // Hugging Face smol course: chapter = unit folder; the unit's files are read as one source.
  'smol-course': {
    lessonChars: 22_000,
    maxLessons: 6,
    place: (path) => {
      const m = /^units\/en\/(unit[0-3])\/.+\.mdx?$/.exec(path);
      if (m === null) return null;
      return { chapter: m[1] as string, chapterTitle: (m[1] as string).replace('unit', 'unit '), unit: m[1] as string, unitTitle: m[1] as string };
    },
    note: 'The passages are units of the Hugging Face smol course (fine-tuning and post-training small language models: instruction tuning, preference alignment, evaluation, TRL and Transformers). Keep code exactly; hands-on notebooks are referred to, not reproduced.',
  },
  // Microsoft Web Dev for Beginners: chapter = project folder (1..10), unit = lesson folder (README + assignment together).
  'web-dev-for-beginners': {
    lessonChars: 30_000,
    maxLessons: 3,
    place: (path) => {
      const m = /^(\d+)-([a-z-]+)\/(?:(\d-[A-Za-z0-9-]+|typing-game)\/)?(?:README|assignment)\.md$/.exec(path);
      if (m === null) return null;
      const chapterTitle = (m[2] as string).replace(/-/g, ' ');
      const unit = m[3] ?? `${m[1]}-${m[2]}`;
      return { chapter: `w${String(m[1]).padStart(2, '0')}`, chapterTitle, unit, unitTitle: words(unit) };
    },
    order: Array.from({ length: 10 }, (_, i) => `w${String(i + 1).padStart(2, '0')}`),
    note: 'The passages are lessons of Microsoft Web Dev for Beginners (programming basics, JavaScript, HTML/CSS/DOM, a typing game, a browser extension, a canvas space game, a bank app with an API, a code editor, AI chat projects). Keep code exactly; the assignment becomes a practice task.',
  },
  // Microsoft Mastering GitHub Copilot for paired programming: topic folders grouped into chapters.
  'github-copilot-pair-programming': {
    order: COPILOT_CHAPTERS.map((c) => c.key),
    place: chapterRule(COPILOT_CHAPTERS, (path) => path.replace(/\.[A-Za-z]+$/, '').split('/').slice(-2).join('-')),
    note: 'The passages are Microsoft workshop lessons on working with GitHub Copilot (chat, agents, CLI, coding agent, Azure). Product features change quickly: say what a feature does and why, keep prompts and commands exactly, never invent menu names.',
  },
  // Full Stack Open (University of Helsinki, CC BY-SA 3.0): chapter = part 0..11, unit = one section file; the short part intro files are left out.
  'fullstack-open': {
    lessonChars: 22_000,
    maxLessons: 4,
    order: Array.from({ length: 12 }, (_, i) => `f${String(i).padStart(2, '0')}`),
    place: (path) => {
      const m = /^src\/content\/(\d+)\/en\/part(\d+)([a-e])\.md$/.exec(path);
      if (m === null) return null;
      return { chapter: `f${String(m[1]).padStart(2, '0')}`, chapterTitle: `Part ${m[1]}`, unit: `${m[2]}${m[3]}`, unitTitle: `part ${m[2]}${m[3]}` };
    },
    note: 'The passages are sections of Full Stack Open (University of Helsinki): web development with React, Node.js, Express, MongoDB, GraphQL, TypeScript, React Native and CI/CD. Keep code exactly; exercises become practice tasks.',
  },
  // LangGraph and LangSmith documentation (MIT): see LANGGRAPH_CHAPTERS.
  'langgraph-langsmith': {
    lessonChars: 20_000,
    maxLessons: 5,
    order: LANGGRAPH_CHAPTERS.map((c) => c.key),
    place: chapterRule(LANGGRAPH_CHAPTERS, fileUnit),
    note: 'The passages are LangGraph and LangSmith documentation (stateful agent graphs, persistence, streaming, human-in-the-loop, tracing, datasets, evaluation). Keep code exactly (Python or TypeScript as shown) and name the language; docs may contain tab-group markup, ignore it.',
  },
};

export function hasRule(course: string): boolean {
  return RULES[course] !== undefined;
}

export function lessonLimits(course: string): { chars: number; max: number } {
  return { chars: RULES[course]?.lessonChars ?? 15_000, max: RULES[course]?.maxLessons ?? 6 };
}

export function courseNote(course: string): string {
  return RULES[course]?.note ?? '';
}

export function readChunks(course: string): Chunk[] {
  return readFileSync(join('data/academy', course, 'chunks.jsonl'), 'utf8')
    .split('\n')
    .filter((line) => line.trim() !== '')
    .map((line) => JSON.parse(line) as Chunk);
}

export function upstreamChapters(course: string): UpstreamChapter[] {
  const rule = RULES[course];
  if (rule === undefined) throw new Error(`no upstream rule for "${course}": add one to scripts/academy/upstream.mts`);
  const chapters = new Map<string, { title: string; units: Map<string, { title: string; chunks: Chunk[] }> }>();
  for (const chunk of readChunks(course)) {
    const path = chunk.id.slice(course.length + 1).split('#')[0] as string;
    const placed = rule.place(path);
    if (placed === null) continue;
    const chapter = chapters.get(placed.chapter) ?? { title: placed.chapterTitle, units: new Map() };
    chapters.set(placed.chapter, chapter);
    const unit = chapter.units.get(placed.unit) ?? { title: placed.unitTitle, chunks: [] };
    chapter.units.set(placed.unit, unit);
    unit.chunks.push(chunk);
  }
  const keys = [...chapters.keys()];
  const order = rule.order === undefined ? keys : [...rule.order.filter((k) => chapters.has(k)), ...keys.filter((k) => !rule.order?.includes(k))];
  return order.map((key) => {
    const chapter = chapters.get(key)!;
    return { key, titleEn: chapter.title, units: [...chapter.units].map(([unitKey, u]) => ({ key: unitKey, titleEn: u.title, chunks: u.chunks })) };
  });
}
