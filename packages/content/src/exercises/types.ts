/**
 * Hands-on coding exercises: real Python run against real tests on the owner's machine.
 *
 * Descriptions are Persian (the learner's language); code, identifiers and test
 * expressions stay in Python. Each test is a self-contained snippet that raises
 * `AssertionError` on failure, run in a fresh copy of the learner's namespace.
 */
export interface ExerciseTest {
  /** Persian label shown next to the pass/fail mark. */
  readonly name: string;
  /** Python statements, typically one or more `assert`s. */
  readonly code: string;
}

export type ExerciseTrack = 'core' | 'finance' | 'lab';

/** How the learner code runs: Python, TypeScript/JavaScript on Node, or HTML checked by tests. */
export type ExerciseLanguage = 'python' | 'typescript' | 'html';

export interface Exercise {
  readonly id: string;
  readonly track: ExerciseTrack;
  /** 1 (warm-up) … 5 (project milestone). */
  readonly level: 1 | 2 | 3 | 4 | 5;
  /** Defaults to python. TypeScript code must `export` what the tests use (available as `sol`). */
  readonly language?: ExerciseLanguage;
  /** Academy course this lab belongs to. */
  readonly course?: string;
  /** Skill whose mastery a passing run counts as practical evidence for. */
  readonly skill_id: string;
  readonly domain_slug: string;
  readonly title: string;
  /** Persian task statement, with the concept it trains. */
  readonly description: string;
  /** The deeper idea behind the task, revealed on demand. */
  readonly concept: string;
  readonly starter: string;
  readonly tests: readonly ExerciseTest[];
  /** Persian hints, revealed one at a time. */
  readonly hints: readonly string[];
  /** Reference solution, revealed only after an attempt; also proves the tests pass. */
  readonly solution: string;
}
