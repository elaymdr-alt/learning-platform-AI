import { spawn } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import type { ExerciseLanguage, ExerciseTest } from '@lpa/content';

import { pythonRunner, type CodeRunner, type RunResult } from './runner.js';

/**
 * Runs TypeScript/JavaScript (Node 24 strips types natively) or HTML labs. The learner module is
 * imported once; each test is an async snippet receiving `assert` (node:assert/strict) and `sol`
 * (the module's exports, or `{ html }` for HTML labs).
 */
const NODE_HARNESS = String.raw`
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const [, , file, testsFile] = process.argv;
const tests = JSON.parse(readFileSync(testsFile, 'utf8'));
const res = { compile_error: null, results: [], stdout: '' };
const logs = [];
const original = console.log;
console.log = (...a) => logs.push(a.map(String).join(' '));
let sol;
try {
  sol = file.endsWith('.html') ? { html: readFileSync(file, 'utf8') } : await import(pathToFileURL(file).href);
} catch (e) {
  res.compile_error = String((e && e.message) || e).slice(0, 600);
}
if (res.compile_error === null) {
  for (const t of tests) {
    try {
      const fn = new Function('assert', 'sol', 'return (async () => {\n' + t.code + '\n})()');
      await fn(assert, sol);
      res.results.push({ name: t.name, passed: true });
    } catch (e) {
      res.results.push({ name: t.name, passed: false, error: String((e && e.message) || e).slice(0, 300) });
    }
  }
}
console.log = original;
res.stdout = logs.join('\n').slice(-4000);
process.stdout.write('__RESULT__' + JSON.stringify(res));
`;

export function nodeRunner(options: { readonly timeoutMs?: number } = {}) {
  const timeoutMs = options.timeoutMs ?? 10_000;
  return async (code: string, tests: readonly ExerciseTest[], language: ExerciseLanguage): Promise<RunResult> => {
    if (code.length > 20_000) return { passed: false, results: [], compile_error: 'کد بیش از حد طولانی است', stdout: '', timed_out: false };
    const dir = await mkdtemp(join(tmpdir(), 'lpa-node-'));
    const file = join(dir, language === 'html' ? 'solution.html' : 'solution.ts');
    try {
      await writeFile(join(dir, 'harness.mjs'), NODE_HARNESS, 'utf8');
      await writeFile(file, code, 'utf8');
      await writeFile(join(dir, 'tests.json'), JSON.stringify(tests), 'utf8');
      const { stdout, stderr, timedOut } = await new Promise<{ stdout: string; stderr: string; timedOut: boolean }>((resolve, reject) => {
        const child = spawn(process.execPath, ['harness.mjs', file, 'tests.json'], {
          cwd: dir,
          env: { PATH: process.env['PATH'] ?? '', SYSTEMROOT: process.env['SYSTEMROOT'] ?? '', NODE_NO_WARNINGS: '1' },
          windowsHide: true,
        });
        let out = '';
        let err = '';
        let killed = false;
        const timer = setTimeout(() => {
          killed = true;
          child.kill();
        }, timeoutMs);
        child.stdout.on('data', (c: Buffer) => (out += c.toString('utf8')));
        child.stderr.on('data', (c: Buffer) => (err += c.toString('utf8')));
        child.on('error', (e) => {
          clearTimeout(timer);
          reject(e);
        });
        child.on('close', () => {
          clearTimeout(timer);
          resolve({ stdout: out, stderr: err, timedOut: killed });
        });
      });
      if (timedOut) return { passed: false, results: [], compile_error: null, stdout: '', timed_out: true };
      const marker = stdout.lastIndexOf('__RESULT__');
      if (marker === -1) return { passed: false, results: [], compile_error: stderr.trim() || 'اجرا ناموفق بود', stdout, timed_out: false };
      const parsed = JSON.parse(stdout.slice(marker + 10)) as Omit<RunResult, 'passed' | 'timed_out'>;
      const passed = parsed.compile_error === null && parsed.results.length > 0 && parsed.results.every((r) => r.passed);
      return { ...parsed, passed, timed_out: false };
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  };
}

/** Dispatches by language: Python labs to the Python runner, TypeScript and HTML to Node. */
export function codeRunner(): CodeRunner {
  const python = pythonRunner();
  const node = nodeRunner();
  return (code, tests, language = 'python') => (language === 'python' ? python(code, tests) : node(code, tests, language));
}
