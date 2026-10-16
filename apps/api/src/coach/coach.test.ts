import { EXERCISES } from '@lpa/content';
import { isErr } from '@lpa/shared-kernel';
import { describe, expect, it } from 'vitest';

import { compose } from '../wiring.js';
import type { CoachDeps } from './context.js';
import { explainBack, listExercises, logStudy, runExercise } from './practice.js';
import { assessorReport, today } from './report.js';
import type { CodeRunner } from './runner.js';
import { studyStreak } from './store.js';
import { deterministicGrade } from './tutor.js';

const LEARNER = 'lrn_local-owner';

/** Passes when the code contains "PASS", otherwise fails every test. */
const fakeRunner: CodeRunner = async (code, tests) => {
  const ok = code.includes('PASS');
  return {
    passed: ok,
    results: tests.map((t) => ({ name: t.name, passed: ok })),
    compile_error: null,
    stdout: '',
    timed_out: false,
  };
};

async function coach(): Promise<CoachDeps> {
  const composed = await compose({ LPA_LOG_LEVEL: 'error' });
  if (isErr(composed)) throw new Error('composition failed');
  return { ...composed.value.deps.coach, runner: fakeRunner };
}

describe('coach', () => {
  it('hides solutions until the learner has attempted an exercise', async () => {
    const deps = await coach();
    expect(listExercises(deps).every((e) => e.solution === null)).toBe(true);
    await runExercise(deps, LEARNER, 'core-sum-evens', 'x = 1');
    expect(listExercises(deps).find((e) => e.id === 'core-sum-evens')?.solution).not.toBeNull();
  });

  it('turns a passing run into practical evidence that moves mastery, once per distinct code', async () => {
    const deps = await coach();
    const first = await runExercise(deps, LEARNER, 'core-sum-evens', '# PASS');
    expect(first.ok && first.value.passed && first.value.evidence_recorded).toBe(true);
    const repeat = await runExercise(deps, LEARNER, 'core-sum-evens', '# PASS');
    expect(repeat.ok && repeat.value.evidence_recorded).toBe(false);

    const state = await deps.stateService.getState(LEARNER);
    expect(state.ok && state.value.domains.python?.skills['skl_py-loops']?.mastery).toBeGreaterThan(0);
  });

  it('rejects an unknown exercise', async () => {
    const result = await runExercise(await coach(), LEARNER, 'nope', 'PASS');
    expect(result.ok).toBe(false);
  });

  it('logs study minutes, validates them and counts a streak', async () => {
    const deps = await coach();
    expect(logStudy(deps, 0).ok).toBe(false);
    const logged = logStudy(deps, 45);
    expect(logged.ok && logged.value.today_minutes).toBe(45);
    expect(studyStreak(deps.store.log.sessions, deps.clock.now())).toBe(1);
  });

  it('builds a two-hour plan for today', async () => {
    const deps = await coach();
    const plan = await today(deps, LEARNER);
    expect(plan.blocks.reduce((sum, b) => sum + b.minutes, 0)).toBe(120);
    expect(plan.blocks.find((b) => b.kind === 'practice')).toMatchObject({ exercise_id: expect.any(String) });
  });

  it('reports weaknesses, recommendations and Persian YouTube searches', async () => {
    const deps = await coach();
    await runExercise(deps, LEARNER, 'core-word-count', 'wrong');
    const report = await assessorReport(deps, LEARNER);
    expect(report.practice.total).toBe(EXERCISES.length);
    expect(report.recommendations.length).toBeGreaterThan(0);
    expect(report.videos.every((v) => v.url.startsWith('https://www.youtube.com/results?search_query='))).toBe(true);
  });

  it('grades an explanation without a model as approximate and records no evidence', async () => {
    const deps = await coach();
    const graded = await explainBack(deps, LEARNER, 'skl_py-functions', 'A function takes parameters and returns a value; it should do one job.');
    expect(graded.ok && graded.value.source).toBe('deterministic');
    const state = await deps.stateService.getState(LEARNER);
    expect(state.ok ? Object.keys(state.value.domains).length : 0).toBe(0);
  });

  it('scores key-point coverage deterministically', () => {
    const grade = deterministicGrade('loops repeat work over collections', {
      label: 'x',
      explanation: '',
      worked_example: '',
      key_points: ['loops repeat work', 'database indexes'],
    });
    expect(grade.score).toBe(0.5);
  });
});

describe('findVideos', () => {
  it('reads three videos from the search page and falls back to a search link', async () => {
    const { findVideos } = await import('./videos.js');
    const page = `<script>var ytInitialData = ${JSON.stringify({
      a: [1, 2, 3, 4].map((n) => ({
        videoRenderer: { videoId: `v${n}`, title: { runs: [{ text: `T${n}` }] }, ownerText: { runs: [{ text: 'C' }] }, lengthText: { simpleText: '1:00' } },
      })),
    })};</script>`;
    const ok = await findVideos('پایتون', { fetchImpl: (async () => new Response(page)) as typeof fetch });
    expect(ok.source).toBe('page');
    expect(ok.videos.map((v) => v.id)).toEqual(['v1', 'v2', 'v3']);

    const down = await findVideos('python', { fetchImpl: (async () => new Response('', { status: 500 })) as typeof fetch });
    expect(down.source).toBe('none');
    expect(down.search_url).toContain('search_query=');
  });
});

describe('deep lessons', () => {
  it('reports an unknown skill as not available and refuses to score it', async () => {
    const { deepLesson, answerDeep } = await import('./depth.js');
    expect(deepLesson('skl_nope').available).toBe(false);
    const deps = await coach();
    const result = await answerDeep(deps, LEARNER, 'skl_nope', 'pro', 0, 0);
    expect(result.ok).toBe(false);
  });
});
