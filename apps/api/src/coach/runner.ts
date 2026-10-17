import { spawn } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import type { ExerciseLanguage, ExerciseTest } from '@lpa/content';

export interface TestOutcome {
  readonly name: string;
  readonly passed: boolean;
  readonly error?: string;
}

export interface RunResult {
  readonly passed: boolean;
  readonly results: readonly TestOutcome[];
  /** Syntax or import-time error in the learner's code; no tests ran. */
  readonly compile_error: string | null;
  readonly stdout: string;
  readonly timed_out: boolean;
}

/** Runs learner code against tests. Injected so routes are testable without Python. */
export type CodeRunner = (code: string, tests: readonly ExerciseTest[], language?: ExerciseLanguage) => Promise<RunResult>;

/**
 * The harness executes the learner file once, then each test in a fresh copy of
 * its namespace so one test cannot leak into another, and prints a single JSON line.
 */
const HARNESS = String.raw`
import json, sys, io, contextlib, traceback
src = open(sys.argv[1], encoding='utf-8').read()
tests = json.load(open(sys.argv[2], encoding='utf-8'))
ns = {'__name__': 'solution'}
out = io.StringIO()
res = {'compile_error': None, 'results': [], 'stdout': ''}
def describe(e):
    return ''.join(traceback.format_exception_only(type(e), e)).strip()
try:
    with contextlib.redirect_stdout(out):
        exec(compile(src, 'solution.py', 'exec'), ns)
except BaseException as e:
    res['compile_error'] = describe(e)
if res['compile_error'] is None:
    for t in tests:
        try:
            with contextlib.redirect_stdout(out):
                exec(compile(t['code'], 'test', 'exec'), dict(ns))
            res['results'].append({'name': t['name'], 'passed': True})
        except AssertionError as e:
            res['results'].append({'name': t['name'], 'passed': False, 'error': str(e) or 'نتیجه با مقدار مورد انتظار برابر نیست'})
        except BaseException as e:
            res['results'].append({'name': t['name'], 'passed': False, 'error': describe(e)})
res['stdout'] = out.getvalue()[-4000:]
sys.stdout.write('__RESULT__' + json.dumps(res))
`;

const MAX_CODE_CHARS = 20_000;

/**
 * Local Python runner for the single-user install. It runs the owner's own code on
 * the owner's machine (CLAUDE.md §0), isolated (`-I`), in a temp directory, with a
 * hard timeout. The interpreter comes from `LPA_PYTHON` (default `python`).
 */
export function pythonRunner(options: { readonly python?: string; readonly timeoutMs?: number } = {}): CodeRunner {
  const python = options.python ?? process.env['LPA_PYTHON'] ?? 'python';
  const timeoutMs = options.timeoutMs ?? 10_000;

  return async (code, tests) => {
    if (code.length > MAX_CODE_CHARS) {
      return { passed: false, results: [], compile_error: 'کد بیش از حد طولانی است', stdout: '', timed_out: false };
    }
    const dir = await mkdtemp(join(tmpdir(), 'lpa-run-'));
    try {
      await writeFile(join(dir, 'harness.py'), HARNESS, 'utf8');
      await writeFile(join(dir, 'solution.py'), code, 'utf8');
      await writeFile(join(dir, 'tests.json'), JSON.stringify(tests), 'utf8');

      const { stdout, stderr, timedOut } = await new Promise<{ stdout: string; stderr: string; timedOut: boolean }>(
        (resolve, reject) => {
          const child = spawn(python, ['-I', '-X', 'utf8', 'harness.py', 'solution.py', 'tests.json'], {
            cwd: dir,
            env: { PATH: process.env['PATH'] ?? '', SYSTEMROOT: process.env['SYSTEMROOT'] ?? '', PYTHONIOENCODING: 'utf-8' },
            windowsHide: true,
          });
          let out = '';
          let err = '';
          let killed = false;
          const timer = setTimeout(() => {
            killed = true;
            child.kill();
          }, timeoutMs);
          child.stdout.on('data', (chunk: Buffer) => (out += chunk.toString('utf8')));
          child.stderr.on('data', (chunk: Buffer) => (err += chunk.toString('utf8')));
          child.on('error', (error) => {
            clearTimeout(timer);
            reject(error);
          });
          child.on('close', () => {
            clearTimeout(timer);
            resolve({ stdout: out, stderr: err, timedOut: killed });
          });
        },
      );

      if (timedOut) {
        return { passed: false, results: [], compile_error: null, stdout: '', timed_out: true };
      }
      const marker = stdout.lastIndexOf('__RESULT__');
      if (marker === -1) {
        // The harness itself failed (e.g. the interpreter crashed): surface stderr, never pretend success.
        return { passed: false, results: [], compile_error: stderr.trim() || 'اجرای پایتون ناموفق بود', stdout, timed_out: false };
      }
      const parsed = JSON.parse(stdout.slice(marker + '__RESULT__'.length)) as Omit<RunResult, 'passed' | 'timed_out'>;
      const passed = parsed.compile_error === null && parsed.results.length > 0 && parsed.results.every((r) => r.passed);
      return { ...parsed, passed, timed_out: false };
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  };
}
