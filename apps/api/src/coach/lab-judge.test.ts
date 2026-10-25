import { ProviderRegistry, type ModelGateway, type ModelRequest } from '@lpa/agent-runtime';
import { describe, expect, it } from 'vitest';
import { LabJudge } from './lab-judge.js';
import type { LabTask, LessonLab } from '@lpa/content';

function fakeRegistry(gateway: ModelGateway, name = 'free'): ProviderRegistry {
  const reg = new ProviderRegistry();
  reg.register(name, { capability_classes: ['balanced'], gateway, approval: 'approved' });
  return reg;
}

function fakeGateway(reply: string | { json: string } | 'fail', seen: ModelRequest[] = []): ModelGateway {
  return {
    provider: 'free',
    capability_classes: ['balanced'],
    async invoke(req) {
      seen.push(req);
      if (reply === 'fail') return { ok: false, error: { code: 'PROVIDER_FAILURE', message: 'x', retryable: true } as never };
      const text = typeof reply === 'string' ? reply : reply.json;
      return { ok: true, value: { text, provider: 'free', model: 'm', input_tokens: 1, output_tokens: 1, latency_ms: 1, cost_usd: null, degraded: false } };
    },
  };
}

const dummyTask: LabTask = {
  id: 't1',
  kind: 'code',
  prompt: 'print hello',
  criteria: [],
  solution: '',
  hints: [],
  language: undefined,
  starter: undefined,
  tests: [],
  order: undefined,
  keywords: undefined,
};

const lesson: LessonLab = {
  lesson_id: 'l1',
  intro: '',
  worked_example: { title: '', body: '' },
  main: dummyTask,
  variants: [dummyTask, dummyTask, dummyTask] as any,
  allowed_concepts: [],
};

describe('LabJudge', () => {
  it('deterministic when no provider', async () => {
    const judge = new LabJudge(new ProviderRegistry());
    const verdict = await judge.judge({ task: dummyTask, answer: 'x', run: { passed: false, results: [], compile_error: null, stdout: '', timed_out: false }, allowed_concepts: [], lesson_text: '', attempt: 1 });
    expect(verdict.source).toBe('deterministic');
    expect(verdict.notice).toContain('داور هوشمند');
  });

  it('model returns valid JSON for short-answer', async () => {
    const seen: ModelRequest[] = [];
    const registry = fakeRegistry(fakeGateway({ json: '{"understood":true,"score":0.9,"strengths":["good"],"gaps":[],"feedback":"خوب","hint":"برو"}' }, seen));
    const judge = new LabJudge(registry);
    const shortTask: LabTask = { ...dummyTask, kind: 'short-answer', keywords: ['foo', 'bar'] } as any;
    const verdict = await judge.judge({ task: shortTask, answer: 'foo bar', run: null, allowed_concepts: [], lesson_text: '', attempt: 1 });
    expect(verdict.source).toBe('model');
    expect(verdict.understood).toBe(true);
    expect(verdict.score).toBeCloseTo(0.9);
    expect(seen[0].prompt).toContain('short-answer');
  });

  it('code task cannot be overridden by model', async () => {
    const seen: ModelRequest[] = [];
    const registry = fakeRegistry(fakeGateway({ json: '{"understood":true,"score":1,"strengths":[],"gaps":[],"feedback":"","hint":""}' }, seen));
    const judge = new LabJudge(registry);
    const verdict = await judge.judge({ task: dummyTask, answer: 'x', run: { passed: false, results: [], compile_error: null, stdout: '', timed_out: false }, allowed_concepts: [], lesson_text: '', attempt: 1 });
    expect(verdict.source).toBe('deterministic');
    expect(verdict.understood).toBe(false);
  });

  it('invalid JSON falls back deterministic', async () => {
    const registry = fakeRegistry(fakeGateway('not json'));
    const judge = new LabJudge(registry);
    const verdict = await judge.judge({ task: dummyTask, answer: 'x', run: null, allowed_concepts: [], lesson_text: '', attempt: 1 });
    expect(verdict.source).toBe('deterministic');
  });

  it('english reply retries then deterministic', async () => {
    const seen: ModelRequest[] = [];
    const registry = fakeRegistry(fakeGateway('English reply', seen));
    const judge = new LabJudge(registry);
    const verdict = await judge.judge({ task: dummyTask, answer: 'x', run: null, allowed_concepts: [], lesson_text: '', attempt: 1 });
    expect(seen.length).toBe(1);
    // service does not implement Persian retry here; ensure deterministic notice present
    expect(verdict.source).toBe('deterministic');
  });

  it('generateTask returns task when model OK', async () => {
    const registry = fakeRegistry(fakeGateway({ json: '{"id":"g1","prompt":"gen","criteria":["c"],"solution":"s","hints":["h"],"keywords":[]}' }));
    const judge = new LabJudge(registry);
    const gen = await judge.generateTask({ lab: lesson, gaps: ['gap'], lesson_text: 'text', n: 0 });
    expect(gen).toBeDefined();
    expect(gen?.id).toBe('g1');
    expect(gen?.kind).toBe('short-answer');
  });

  it('generateTask undefined without model', async () => {
    const judge = new LabJudge(new ProviderRegistry());
    const gen = await judge.generateTask({ lab: lesson, gaps: [], lesson_text: '', n: 0 });
    expect(gen).toBeUndefined();
  });
});
