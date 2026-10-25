import type { LabTask, LessonLab } from '@lpa/content';
import { isErr } from '@lpa/shared-kernel';
import { describe, expect, it } from 'vitest';

import { compose } from '../wiring.js';
import type { CoachDeps } from './context.js';
import { getLab, MAX_ANSWER_CHARS, restartLab, submitLab } from './lab-service.js';
import type { CodeRunner } from './runner.js';

const LESSON = 'programming-foundations-c3-l1';

/** Passes when the code contains "PASS". */
const fakeRunner: CodeRunner = async (code, tests) => {
  const ok = code.includes('PASS');
  return { passed: ok, results: tests.map((t) => ({ name: t.name, passed: ok })), compile_error: null, stdout: '', timed_out: false };
};

const task = (id: string): LabTask => ({
  id,
  kind: 'code',
  prompt: `prompt ${id}`,
  language: 'html',
  starter: '<p></p>',
  tests: [{ name: 't', code: 'assert.ok(true)' }],
  criteria: ['c'],
  solution: `solution ${id}`,
  hints: ['h'],
});

const LAB: LessonLab = {
  lesson_id: LESSON,
  intro: 'intro',
  worked_example: { title: 'e', body: 'b' },
  main: task('main'),
  variants: [task('a'), task('b'), task('c')],
  allowed_concepts: ['tag'],
};
const find = (id: string): LessonLab | undefined => (id === LESSON ? LAB : undefined);

async function coach(): Promise<CoachDeps> {
  const composed = await compose({ LPA_LOG_LEVEL: 'error' });
  if (isErr(composed)) throw new Error('composition failed');
  return { ...composed.value.deps.coach, runner: fakeRunner };
}

describe('lesson lab service', () => {
  it('shows the first task without its solution, tests or keywords', async () => {
    const view = getLab(await coach(), LESSON, find);
    expect(view.ok && view.value.status).toBe('active');
    expect(view.ok && JSON.stringify(view.value.task)).not.toContain('solution main');
    expect(view.ok && 'tests' in view.value.task).toBe(false);
  });

  it('finishes on a pass and records lab evidence for the chapter skill', async () => {
    const deps = await coach();
    const done = await submitLab(deps, LESSON, 'PASS', find);
    expect(done.ok && done.value.status).toBe('done');
    expect(done.ok && done.value.solution).toBe('solution main');
    expect(deps.store.log.mastery.length).toBeGreaterThan(0);
  });

  it('retries once, then moves to a variant, and says plainly that the judge is unavailable', async () => {
    const deps = await coach();
    const first = await submitLab(deps, LESSON, 'x1', find);
    expect(first.ok && first.value.attempt).toBe(1);
    const second = await submitLab(deps, LESSON, 'x2', find);
    expect(second.ok && second.value.failed_tasks).toBe(1);
    expect(second.ok && second.value.task.id).not.toBe('main');
    expect(second.ok && second.value.last_verdict?.source).toBe('deterministic');
    expect(second.ok && second.value.last_verdict?.notice).not.toBeNull();
  });

  it('does not count the same answer twice', async () => {
    const deps = await coach();
    await submitLab(deps, LESSON, 'same', find);
    const again = await submitLab(deps, LESSON, 'same', find);
    expect(again.ok && again.value.attempt).toBe(1);
  });

  it('rejects empty, over-long and unknown-lab submissions', async () => {
    const deps = await coach();
    const empty = await submitLab(deps, LESSON, '   ', find);
    expect(!empty.ok && empty.error.code).toBe('VALIDATION_FAILED');
    const long = await submitLab(deps, LESSON, 'x'.repeat(MAX_ANSWER_CHARS + 1), find);
    expect(!long.ok && long.error.code).toBe('VALIDATION_FAILED');
    const unknown = await submitLab(deps, 'nope', 'x', find);
    expect(!unknown.ok && unknown.error.code).toBe('NOT_FOUND');
    expect(getLab(deps, 'nope', find).ok).toBe(false);
  });

  it('sends the learner back to the lesson after three failed tasks and reveals the solution', async () => {
    const deps = await coach();
    let last = await submitLab(deps, LESSON, 'w0', find);
    for (let i = 1; i < 6; i += 1) last = await submitLab(deps, LESSON, `w${i}`, find);
    expect(last.ok && last.value.status).toBe('review_lesson');
    expect(last.ok && last.value.solution).not.toBeNull();
    const blocked = await submitLab(deps, LESSON, 'late', find);
    expect(blocked.ok).toBe(false);
    const fresh = restartLab(deps, LESSON, find);
    expect(fresh.ok && fresh.value.status).toBe('active');
  });

  it('survives a snapshot round trip of the store log', async () => {
    const deps = await coach();
    await submitLab(deps, LESSON, 'w0', find);
    const copy = JSON.parse(JSON.stringify(deps.store.log.labs)) as typeof deps.store.log.labs;
    deps.store.log.labs.splice(0, deps.store.log.labs.length, ...copy);
    const view = getLab(deps, LESSON, find);
    expect(view.ok && view.value.attempt).toBe(1);
  });
});
