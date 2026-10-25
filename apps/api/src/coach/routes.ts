import type { IncomingMessage } from 'node:http';

import { isErr, type LpaError } from '@lpa/shared-kernel';

import type { CoachDeps } from './context.js';
import { chat, explainBack, listExercises, logStudy, runExercise } from './practice.js';
import { getLab, restartLab, submitLab } from './lab-service.js';
import { assessorReport, today } from './report.js';
import type { ChatMessage } from './tutor.js';
import { findVideos } from './videos.js';
import { answerDeep, deepLesson } from './depth.js';

type Reply = { readonly status: number; readonly body: unknown };
type ReadJson = (req: IncomingMessage) => Promise<{ ok: true; value: Record<string, unknown> } | { ok: false; error: LpaError }>;

const bad = (message: string): Reply => ({
  status: 400,
  body: { error: { code: 'VALIDATION_FAILED', message, retryable: false } },
});

/**
 * Learner-scoped coach routes (already authorised by the caller):
 * GET  /today · GET /coach/report · GET /exercises · POST /exercises/{id}/run
 * POST /study-sessions · POST /tutor/chat · POST /tutor/explain-back
 */
export async function coachRoutes(
  coach: CoachDeps | undefined,
  req: IncomingMessage,
  learnerId: string,
  suffix: string,
  readJson: ReadJson,
  statusFor: (error: LpaError) => number,
): Promise<Reply | undefined> {
  const method = req.method ?? 'GET';
  const known =
    suffix === '/today' ||
    suffix === '/coach/report' ||
    suffix === '/exercises' ||
    suffix === '/study-sessions' ||
    suffix === '/videos' ||
    /^\/deep\/[^/]+(\/answer)?$/.test(suffix) ||
    suffix.startsWith('/tutor/') ||
    /^\/labs\/[^/]+(\/(submit|restart))?$/.test(suffix) ||
    /^\/exercises\/[^/]+\/run$/.test(suffix);
  if (!known) return undefined;
  if (coach === undefined) {
    return { status: 501, body: { error: { code: 'NOT_IMPLEMENTED', message: 'coach is not wired', retryable: false } } };
  }

  if (method === 'GET' && suffix === '/today') return { status: 200, body: await today(coach, learnerId) };
  if (method === 'GET' && suffix === '/coach/report') return { status: 200, body: await assessorReport(coach, learnerId) };
  if (method === 'GET' && suffix === '/videos') {
    const topic = new URL(req.url ?? '/', 'http://local').searchParams.get('topic')?.trim() ?? '';
    if (topic === '' || topic.length > 200) return bad('?topic= is required');
    return { status: 200, body: await findVideos(topic, { apiKey: process.env['LPA_YOUTUBE_API_KEY'] }) };
  }
  const deep = /^\/deep\/([^/]+)$/.exec(suffix);
  if (method === 'GET' && deep !== null) return { status: 200, body: deepLesson(decodeURIComponent(deep[1] as string)) };
  const labGet = /^\/labs\/([^/]+)$/.exec(suffix);
  if (method === 'GET' && labGet !== null) {
    const lab = getLab(coach, decodeURIComponent(labGet[1] as string));
    return isErr(lab) ? { status: statusFor(lab.error), body: { error: lab.error } } : { status: 200, body: lab.value };
  }
  if (method === 'GET' && suffix === '/exercises') return { status: 200, body: { exercises: listExercises(coach) } };

  const body = await readJson(req);
  if (isErr(body)) return { status: 400, body: { error: body.error } };

  const labPost = /^\/labs\/([^/]+)\/(submit|restart)$/.exec(suffix);
  if (method === 'POST' && labPost !== null) {
    const lessonId = decodeURIComponent(labPost[1] as string);
    if (labPost[2] === 'submit' && typeof body.value['answer'] !== 'string') return bad('answer (string) is required');
    const lab = labPost[2] === 'restart' ? restartLab(coach, lessonId) : await submitLab(coach, lessonId, body.value['answer'] as string);
    return isErr(lab) ? { status: statusFor(lab.error), body: { error: lab.error } } : { status: 200, body: lab.value };
  }

  const run = /^\/exercises\/([^/]+)\/run$/.exec(suffix);
  if (method === 'POST' && run !== null) {
    if (typeof body.value['code'] !== 'string') return bad('code (string) is required');
    // Optional honesty fields from the UI: hints opened before this run, and whether the reference solution was shown.
    const hints = typeof body.value['hints_used'] === 'number' && body.value['hints_used'] >= 0 ? Math.floor(body.value['hints_used']) : undefined;
    const solutionViewed = body.value['solution_viewed'] === true ? true : undefined;
    const result = await runExercise(coach, learnerId, decodeURIComponent(run[1] as string), body.value['code'], hints, solutionViewed);
    return isErr(result) ? { status: statusFor(result.error), body: { error: result.error } } : { status: 200, body: result.value };
  }

  const deepAnswer = /^\/deep\/([^/]+)\/answer$/.exec(suffix);
  if (method === 'POST' && deepAnswer !== null) {
    const layer = body.value['layer'];
    const index = Number(body.value['index']);
    const choice = Number(body.value['choice']);
    if ((layer !== 'pro' && layer !== 'master') || !Number.isInteger(index) || !Number.isInteger(choice)) {
      return bad('layer (pro|master), index and choice are required');
    }
    const result = await answerDeep(coach, learnerId, decodeURIComponent(deepAnswer[1] as string), layer, index, choice);
    return isErr(result) ? { status: statusFor(result.error), body: { error: result.error } } : { status: 200, body: result.value };
  }

  if (method === 'POST' && suffix === '/study-sessions') {
    const logged = logStudy(coach, Number(body.value['minutes']));
    return isErr(logged) ? { status: 400, body: { error: logged.error } } : { status: 201, body: logged.value };
  }

  if (method === 'POST' && suffix === '/tutor/chat') {
    const raw = body.value['messages'];
    if (!Array.isArray(raw)) return bad('messages (array) is required');
    const messages: ChatMessage[] = raw
      .filter((m): m is { role: string; content: string } => typeof m === 'object' && m !== null && typeof (m as { content?: unknown }).content === 'string')
      .map((m) => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: m.content }));
    const skill = typeof body.value['skill_id'] === 'string' ? body.value['skill_id'] : null;
    return { status: 200, body: await chat(coach, messages, skill) };
  }

  if (method === 'POST' && suffix === '/tutor/explain-back') {
    const skill = body.value['skill_id'];
    const explanation = body.value['explanation'];
    if (typeof skill !== 'string' || typeof explanation !== 'string') return bad('skill_id and explanation are required strings');
    const graded = await explainBack(coach, learnerId, skill, explanation);
    return isErr(graded) ? { status: statusFor(graded.error), body: { error: graded.error } } : { status: 200, body: graded.value };
  }

  return undefined;
}
