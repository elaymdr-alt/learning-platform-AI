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
