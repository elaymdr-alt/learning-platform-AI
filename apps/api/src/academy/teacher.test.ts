import { ProviderRegistry, type ModelGateway, type ModelRequest } from '@lpa/agent-runtime';
import { isErr } from '@lpa/shared-kernel';
import type { IncomingMessage } from 'node:http';
import { describe, expect, it } from 'vitest';

import type { CoachDeps } from '../coach/context.js';
import { PERSIAN_UNAVAILABLE } from '../coach/persian.js';
import { Tutor } from '../coach/tutor.js';
import { compose } from '../wiring.js';
import { academyRoutes } from './routes.js';
import { askTeacher, resolveCourse, type TeacherDeps } from './teacher.js';

const PASSAGES = [
  { id: 'c1', title: 'عامل و ابزار', text: 'عامل ابزارها را صدا می‌زند.', url: 'https://example.test/agent', score: 0.9 },
  { id: 'c2', title: 'حافظه', text: 'حافظه بافت را نگه می‌دارد.', url: 'https://example.test/memory', score: 0.8 },
];

function registryWith(gateway: ModelGateway): ProviderRegistry {
  const registry = new ProviderRegistry();
  registry.register('free', { capability_classes: ['balanced'], gateway, approval: 'approved' });
  return registry;
}

/** Replies with `replies[n]` for the n-th call, repeating the last one. */
function fakeGateway(replies: readonly string[], seen: ModelRequest[] = []): ModelGateway {
  return {
    provider: 'free',
    capability_classes: ['balanced'],
    async invoke(request) {
      seen.push(request);
      const text = replies[Math.min(seen.length - 1, replies.length - 1)] ?? '';
      return {
        ok: true,
        value: { text, provider: 'free', model: 'm', input_tokens: 1, output_tokens: 1, latency_ms: 1, cost_usd: null, degraded: false },
      };
    },
  };
}

async function baseCoach(): Promise<CoachDeps> {
  const composed = await compose({ LPA_LOG_LEVEL: 'error' });
  if (isErr(composed)) throw new Error('composition failed');
  return composed.value.deps.coach;
}

/** Deps with an injected dataset + retrieval, so no test depends on `data/academy/` or Ollama. */
async function depsWith(gateway?: ModelGateway): Promise<TeacherDeps> {
  const coach = await baseCoach();
  return {
    coach: gateway === undefined ? coach : { ...coach, tutor: new Tutor(registryWith(gateway)) },
    hasDataset: () => true,
    retrieve: async () => PASSAGES,
  };
}

const req = (method: string, url = '/'): IncomingMessage => ({ method, url }) as IncomingMessage;

describe('ask the teacher', () => {
  it('sends the page context to the model and returns the retrieved citations', async () => {
    const seen: ModelRequest[] = [];
    const deps = await depsWith(fakeGateway(['پاسخ فارسی و کوتاه است.'], seen));

    const answer = await askTeacher(deps, {
      question: 'اینو ساده‌تر بگو',
      context: {
        route: '/app/lesson/ai-agents-c1-l1',
        lesson_id: 'ai-agents-c1-l1',
        lesson_title: 'عامل هوشمند چیست',
        exercise_id: 'core-sum-evens',
        code: 'def solve(nums):\n    return sum(nums)',
        quiz_question: 'کدام گزینه درست است؟',
      },
    });

    expect(answer).toMatchObject({ source: 'model', course: 'ai-agents', lesson: 'ai-agents-c1-l1', persian: true });
    expect(answer.citations).toEqual([
      { n: 1, title: 'عامل و ابزار', url: 'https://example.test/agent' },
      { n: 2, title: 'حافظه', url: 'https://example.test/memory' },
    ]);
    expect(seen).toHaveLength(1);
    // The lesson title is a retrieval query as well as prompt context: "اینو" needs a referent.
    expect(seen[0]?.prompt).toContain('<sources>');
    expect(seen[0]?.system).toContain('عامل هوشمند چیست');
    expect(seen[0]?.system).toContain('core-sum-evens');
    expect(seen[0]?.system).toContain('return sum(nums)');
    expect(seen[0]?.system).toContain('کدام گزینه درست است؟');
  });

  it('retries once when the model answers in English, then keeps the Persian reply', async () => {
    const seen: ModelRequest[] = [];
    const deps = await depsWith(fakeGateway(['This answer is entirely in English.', 'این پاسخ فارسی است.'], seen));

    const answer = await askTeacher(deps, { question: 'حافظه چیست؟', context: { course_id: 'ai-agents' } });

    expect(seen).toHaveLength(2);
    expect(seen[1]?.system).toContain('فارسی');
    expect(seen[1]?.prompt_version).toBe('academy-teacher-1-fa');
    expect(answer).toMatchObject({ source: 'model', persian: true, text: 'این پاسخ فارسی است.' });
  });

  it('refuses to show English when the retry is English too', async () => {
    const seen: ModelRequest[] = [];
    const deps = await depsWith(fakeGateway(['English only.', 'Still English only.'], seen));

    const answer = await askTeacher(deps, { question: 'حافظه چیست؟', context: { course_id: 'ai-agents' } });

    expect(seen).toHaveLength(2);
    expect(answer.text).toBe(PERSIAN_UNAVAILABLE);
    expect(answer).toMatchObject({ source: 'deterministic', persian: false, citations: [] });
  });

  it('falls back to the lesson key points when no model provider is available', async () => {
    const deps = await depsWith();
    const answer = await askTeacher(deps, { question: 'حافظه چیست؟', context: { lesson_id: 'ai-agents-c1-l1' } });

    expect(answer.source).toBe('deterministic');
    expect(answer.persian).toBe(true);
    expect(answer.text).toContain('مدل هوشمند الان در دسترس نیست');
    expect(answer.text).toContain('این خلاصه‌ی درس');
    expect(answer.text).toContain('اشتباه‌های رایج');
  });

  it('answers as the mentor when the question names no course: with the plan for today, not a refusal', async () => {
    const deps = await depsWith();
    const answer = await askTeacher(deps, { question: 'سلام، امروز چه بخوانم؟', context: {} });

    expect(answer).toMatchObject({ course: null, source: 'deterministic', citations: [], persian: true });
    expect(answer.text).toContain('مربی');
    expect(answer.text).toContain('دقیقه');
  });

  it('resolves the course from context first, then from the question', () => {
    expect(resolveCourse('هیچ ربطی ندارد', { course_id: 'sql' })?.id).toBe('sql');
    expect(resolveCourse('هیچ ربطی ندارد', { lesson_id: 'ai-agents-c1-l1' })?.id).toBe('ai-agents');
    expect(resolveCourse('python decorator چیست؟', {})?.id).toBe('python');
    expect(resolveCourse('سلام', {})).toBeUndefined();
  });
});

describe('teacher routes', () => {
  it('remembers the conversation per page and forgets it on reset', async () => {
    const coach = await baseCoach();
    const post = async (suffix: string, value: Record<string, unknown>) =>
      academyRoutes(coach, req('POST'), suffix, async () => ({ ok: true as const, value }));

    const asked = await post('/academy/teacher', { question: 'سلام', page: 'page:/app/today' });
    expect(asked?.status).toBe(200);
    expect((asked?.body as { turns: unknown[] }).turns).toHaveLength(2);

    const history = await academyRoutes(coach, req('GET', '/v1/learners/x/academy/teacher?page=page%3A%2Fapp%2Ftoday'), '/academy/teacher', async () => ({ ok: true as const, value: {} }));
    expect((history?.body as { turns: unknown[] }).turns).toHaveLength(2);

    const reset = await post('/academy/teacher/reset', { page: 'page:/app/today' });
    expect((reset?.body as { turns: unknown[] }).turns).toHaveLength(0);

    const after = await academyRoutes(coach, req('GET', '/v1/learners/x/academy/teacher?page=page%3A%2Fapp%2Ftoday'), '/academy/teacher', async () => ({ ok: true as const, value: {} }));
    expect((after?.body as { turns: unknown[] }).turns).toHaveLength(0);
  });

  it('rejects a question that is missing or blank', async () => {
    const coach = await baseCoach();
    const missing = await academyRoutes(coach, req('POST'), '/academy/teacher', async () => ({ ok: true as const, value: { question: '   ' } }));
    expect(missing?.status).toBe(400);
  });

  it('reports labs per course on the catalogue and on a lesson', async () => {
    const coach = await baseCoach();
    const readJson = async () => ({ ok: true as const, value: {} });
    const listed = await academyRoutes(coach, req('GET'), '/academy/courses', readJson);
    const first = (listed?.body as { courses: { id: string; labs: number; labs_solved: number }[] }).courses[0];
    expect(first).toBeDefined();
    expect(typeof first?.labs).toBe('number');
    expect(first?.labs_solved).toBe(0);

    const lesson = await academyRoutes(coach, req('GET'), '/academy/lessons/ai-agents-c1-l1', readJson);
    expect(Array.isArray((lesson?.body as { labs: unknown[] }).labs)).toBe(true);
  });
});
