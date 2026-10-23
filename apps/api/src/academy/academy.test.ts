import { ACADEMY_CATALOG } from '@lpa/content';
import { isErr } from '@lpa/shared-kernel';
import type { IncomingMessage } from 'node:http';
import { describe, expect, it } from 'vitest';

import { compose } from '../wiring.js';
import { academyRoutes } from './routes.js';

function req(method: string): IncomingMessage {
  return { method } as IncomingMessage;
}

describe('academy routes', () => {
  it('lists every catalogue course and ignores unrelated paths', async () => {
    const composed = await compose({ LPA_LOG_LEVEL: 'error' });
    if (isErr(composed)) throw new Error('composition failed');
    const readJson = async () => ({ ok: true as const, value: {} });
    const listed = await academyRoutes(composed.value.deps.coach, req('GET'), '/academy/courses', readJson);
    expect(listed?.status).toBe(200);
    expect((listed?.body as { courses: unknown[] }).courses).toHaveLength(ACADEMY_CATALOG.length);
    expect(await academyRoutes(composed.value.deps.coach, req('GET'), '/state', readJson)).toBeUndefined();
    const missing = await academyRoutes(composed.value.deps.coach, req('GET'), '/academy/lessons/nope', readJson);
    expect(missing?.status).toBe(404);
  });
  it('serves the recommended learning path, naming only courses of the catalogue', async () => {
    const composed = await compose({ LPA_LOG_LEVEL: 'error' });
    if (isErr(composed)) throw new Error('composition failed');
    const readJson = async () => ({ ok: true as const, value: {} });
    const path = await academyRoutes(composed.value.deps.coach, req('GET'), '/academy/path', readJson);
    expect(path?.status).toBe(200);
    const stages = (path?.body as { stages: { courses: { id: string }[] }[] }).stages;
    expect(stages.length).toBeGreaterThan(5);
    for (const stage of stages) for (const course of stage.courses) expect(ACADEMY_CATALOG.some((c) => c.id === course.id)).toBe(true);
  });
});
