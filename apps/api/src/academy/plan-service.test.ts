import { ACADEMY_COURSES, DEFAULT_PROFILE, PENDING_PLACEMENT } from '@lpa/content';
import { restoreStore, serializeStore } from '@lpa/persistence';
import { isErr } from '@lpa/shared-kernel';
import type { IncomingMessage } from 'node:http';
import { describe, expect, it } from 'vitest';

import { PersonalStore } from '../coach/store.js';
import { compose } from '../wiring.js';

import { getProfile, planView, setProfile } from './plan-service.js';
import { answerSession, startSession, type PlacementView } from './placement-service.js';
import { academyRoutes } from './routes.js';
import { findLesson } from './teacher.js';

const T0 = new Date('2026-08-01T08:00:00Z');

function placeLearner(store: PersonalStore, course: string, boundary: number): PlacementView {
  let view = startSession(store, course, T0)!;
  for (let step = 0; step < 150 && view.item !== null; step += 1) {
    const item = view.item;
    const [lessonId, index] = item.item_id.split('#') as [string, string];
    const q = findLesson(lessonId)!.lesson.quiz[Number(index)]!;
    const knows = Number(item.skill_id.split('-c').pop()) <= boundary;
    const outcome = answerSession(store, view.session_id, item.item_id, knows ? q.answer_index : (q.answer_index + 1) % 4, true, new Date(T0.getTime() + step * 1000));
    if (!outcome.ok) throw new Error(outcome.code);
    view = outcome.view;
  }
  return view;
}

describe('profile', () => {
  it('defaults to the owner profile, validates input and persists across a restart', () => {
    const store = new PersonalStore();
    expect(getProfile(store)).toEqual(DEFAULT_PROFILE);
    expect(setProfile(store, { track_weights: { nope: 1 } })).toMatchObject({ ok: false });
    expect(setProfile(store, { track_weights: { ai: 2 } })).toMatchObject({ ok: false });
    expect(setProfile(store, { track_weights: { foundations: 0, frontend: 0, backend: 0, ai: 0, mobile: 0 } })).toMatchObject({ ok: false });
    expect(setProfile(store, { minutes_per_day: 5 })).toMatchObject({ ok: false });
    expect(setProfile(store, { minutes_per_day: 45.5 })).toMatchObject({ ok: false });
    expect(store.log.profile).toHaveLength(0);
    const saved = setProfile(store, { track_weights: { mobile: 0.2 }, minutes_per_day: 60 });
    expect(saved).toMatchObject({ ok: true });
    expect(getProfile(store).track_weights.mobile).toBe(0.2);
    expect(getProfile(store).track_weights.ai).toBe(1);
    const restored = new PersonalStore();
    restoreStore(restored, serializeStore(store));
    expect(getProfile(restored)).toEqual(getProfile(store));
  });
});

describe('plan and roadmap', () => {
  it('gives a new learner a titled plan that starts at the first chapter, and a roadmap of every course', () => {
    const view = planView(new PersonalStore(), T0);
    expect(view.plan[0]).toMatchObject({ kind: 'lesson', course_id: 'programming-foundations' });
    expect(view.plan.every((a) => a.title.length > 0 && a.course_title.length > 0)).toBe(true);
    expect(view.planned_minutes).toBe(view.plan.reduce((n, a) => n + a.minutes, 0));
    expect(view.roadmap.courses).toHaveLength(ACADEMY_COURSES.filter((c) => !PENDING_PLACEMENT.has(c.id)).length);
    expect(view.roadmap.days_left).toBeGreaterThan(30);
  });

  it('skips what a finished placement test found known, and quick-checks what it only inferred', () => {
    const store = new PersonalStore();
    const placed = placeLearner(store, 'programming-foundations', 8);
    expect(placed.result.finished).toBe(true);
    expect(store.log.placed.length).toBe(8);
    const view = planView(store, new Date(T0.getTime() + 3_600_000));
    expect(view.plan.some((a) => a.kind === 'lesson' && a.course_id === 'programming-foundations')).toBe(false);
    if (store.log.placed.some((p) => p.verdict === 'inferred_known')) expect(view.plan.some((a) => a.kind === 'quick_check')).toBe(true);
    expect(view.plan.find((a) => a.kind === 'lesson')?.course_id).toBe('html-css');
  });

  it('a profile change re-orders the plan (AI only: Python comes first, web courses disappear)', () => {
    const store = new PersonalStore();
    expect(setProfile(store, { track_weights: { foundations: 0, frontend: 0, backend: 0, ai: 1, mobile: 0 } })).toMatchObject({ ok: true });
    const view = planView(store, T0);
    expect(view.plan[0]!.course_id).toBe('python');
    // By course depth: Python, then what needs it (data-science hard from chapter 2, ai-for-beginners hard from
    // chapter 3, deep-rl hard from chapter 1, prompting and ML softly or hard), then the application course, RAG and agents.
    // mcp-for-beginners (soft on python-c2 from chapter 1) sits with the other Python-dependent AI courses.
    // deep-learning-d2l is hard on ml-foundations-c3 and python-c2 from chapter 2, so it lands after both.
    expect(view.roadmap.order).toEqual(['python', 'ai-for-beginners', 'data-science', 'llm-prompting', 'mcp-for-beginners', 'ml-foundations', 'smol-course', 'deep-learning-d2l', 'deep-rl', 'genai-apps', 'rag', 'ai-agents']);
  });

  it('feeds back: reading a lesson and passing a lab changes the next plan', () => {
    const store = new PersonalStore();
    const first = planView(store, T0).plan[0]!;
    store.log.completed.push(first.lesson_id!);
    const second = planView(store, T0).plan[0]!;
    expect(second.lesson_id).not.toBe(first.lesson_id);
  });
});

describe('HTTP', () => {
  it('serves the plan and saves the profile, rejecting a bad one with 400', async () => {
    const composed = await compose({ LPA_LOG_LEVEL: 'error' });
    if (isErr(composed)) throw new Error('composition failed');
    const coach = composed.value.deps.coach!;
    const req = (method: string): IncomingMessage => ({ method }) as IncomingMessage;
    const body = (value: unknown) => async () => ({ ok: true as const, value: value as Record<string, unknown> });
    const plan = await academyRoutes(coach, req('GET'), '/academy/plan', body({}));
    expect(plan?.status).toBe(200);
    expect((plan!.body as { plan: unknown[] }).plan.length).toBeGreaterThan(0);
    const bad = await academyRoutes(coach, req('PUT'), '/academy/profile', body({ minutes_per_day: 1 }));
    expect(bad?.status).toBe(400);
    const ok = await academyRoutes(coach, req('PUT'), '/academy/profile', body({ minutes_per_day: 120 }));
    expect(ok?.status).toBe(200);
    expect(((await academyRoutes(coach, req('GET'), '/academy/profile', body({})))!.body as { minutes_per_day: number }).minutes_per_day).toBe(120);
  });
});
