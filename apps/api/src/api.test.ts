import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { isErr } from '@lpa/shared-kernel';
import { FIXTURE_IDS, makeEvidence, makeExperiment } from '@lpa/test-support';

import { startServer, type RunningServer } from './server.js';
import { compose, type Composition } from './wiring.js';

/**
 * Experience-plane integration tests.
 *
 * These exercise the real closed loop through HTTP: evidence → canonical state →
 * decision. Nothing is mocked except the model provider (which is not used by any
 * deterministic path).
 */

let composition: Composition;
let running: RunningServer;
let baseUrl: string;

const LEARNER = FIXTURE_IDS.learner;

beforeAll(async () => {
  const composed = await compose({ LPA_LOG_LEVEL: 'error', LPA_ALLOW_LEGACY_HEADER: 'true' });
  if (isErr(composed)) throw new Error(`composition failed: ${composed.error.message}`);
  composition = composed.value;
  running = await startServer(composition.deps, { port: 0 });
  baseUrl = `http://127.0.0.1:${running.port}`;
});

afterAll(async () => {
  await running.close();
});

describe('operational endpoints', () => {
  it('reports health and version without requiring learner authorization', async () => {
    const health = await fetch(`${baseUrl}/health`);
    expect(health.status).toBe(200);
    expect((await readJson<{ status: string }>(health)).status).toBe('ok');

    const version = await fetch(`${baseUrl}/version`);
    const body = await readJson<{ api: string; model_provider: string }>(version);
    expect(body.api).toBe('0.1.0');
    expect(body.model_provider).toBe('stub');
  });

  it('serves the approved domain catalogue', async () => {
    const response = await fetch(`${baseUrl}/v1/domains`);
    const body = await readJson<{ domains: { teacher_agent_id: string }[] }>(response);
    expect(body.domains).toHaveLength(34);
    expect(body.domains[7]?.teacher_agent_id).toBe('agn_teacher-python');
  });

  it('returns 404 for an unknown route instead of guessing', async () => {
    const response = await fetch(`${baseUrl}/v1/nope`);
    expect(response.status).toBe(404);
  });
});

describe('authorization at the learner boundary (master §17)', () => {
  it('rejects a learner-scoped request with no identity header', async () => {
    const response = await fetch(`${baseUrl}/v1/learners/${LEARNER}/state`);
    expect(response.status).toBe(401);
  });

  it('rejects a request that presents a different learner identity', async () => {
    const response = await fetch(`${baseUrl}/v1/learners/${LEARNER}/state`, {
      headers: { 'x-learner-id': FIXTURE_IDS.otherLearner },
    });
    expect(response.status).toBe(401);
  });

  it('rejects evidence that claims a different learner in its payload', async () => {
    const response = await postEvidence(makeEvidence({ learner_id: FIXTURE_IDS.otherLearner }));
    expect(response.status).toBe(403);
  });
});

describe('the closed learning loop over HTTP', () => {
  it('rejects malformed evidence with a schema error, not a crash', async () => {
    const response = await postEvidence({ nope: true });
    expect(response.status).toBe(400);
    expect((await readJson<{ error: { code: string } }>(response)).error.code).toBe('VALIDATION_FAILED');
  });

  it('ingests evidence, updates canonical state and then decides the next action', async () => {
    const ingested = await postEvidence(makeEvidence());
    expect(ingested.status).toBe(201);
    const ingestedBody = await readJson<{ snapshot_version: number }>(ingested);
    expect(ingestedBody.snapshot_version).toBe(2);

    const stateResponse = await fetch(`${baseUrl}/v1/learners/${LEARNER}/state`, { headers: auth() });
    expect(stateResponse.status).toBe(200);
    const { state } = await readJson<{ state: LearnerStateJson }>(stateResponse);
    const skill = state.domains.python.skills[FIXTURE_IDS.skill];
    expect(skill.mastery).toBeGreaterThan(0);
    expect(skill.evidence_count).toBe(1);
    expect(skill.change_reason).toBe('new_evidence');

    const decisionResponse = await fetch(`${baseUrl}/v1/learners/${LEARNER}/next-action`, {
      method: 'POST',
      headers: { ...auth(), 'content-type': 'application/json' },
      body: JSON.stringify({ domain_slug: 'python' }),
    });
    expect(decisionResponse.status).toBe(200);

    const { decision } = await readJson<{ decision: DecisionJson }>(decisionResponse);
    expect(decision.target_domain).toBe('python');
    expect(decision.policy_version).toMatch(/^decision-policy@/);
    expect(decision.provenance.method).toBe('deterministic');
    expect(decision.evidence_refs).toContain(FIXTURE_IDS.evidence);
    // The decision must cite the state version it was derived from.
    expect(decision.learner_state_ref.snapshot_version).toBe(2);

    // Decisions are persisted, not merely returned.
    const stored = await composition.deps.store.decisions.get(decision.decision_id);
    expect(stored?.decision_id).toBe(decision.decision_id);

    const journal = await fetch(`${baseUrl}/v1/learners/${LEARNER}/decisions?limit=5`, { headers: auth() });
    expect(journal.status).toBe(200);
    const { decisions } = await readJson<{ decisions: DecisionJson[] }>(journal);
    expect(decisions.map((entry) => entry.decision_id)).toContain(decision.decision_id);
  });

  it('validates the explain route: body required, unknown activity is 404', async () => {
    const url = `${baseUrl}/v1/learners/${LEARNER}/activities/act_missing/explain`;
    const headers = { ...auth(), 'content-type': 'application/json' };
    const bad = await fetch(url, { method: 'POST', headers, body: '{}' });
    expect(bad.status).toBe(400);
    const missing = await fetch(url, { method: 'POST', headers, body: JSON.stringify({ response: 'x' }) });
    expect(missing.status).toBe(404);
  });

  it('rejects duplicate evidence with a conflict instead of double-counting', async () => {
    const response = await postEvidence(makeEvidence());
    expect(response.status).toBe(409);
    expect((await readJson<{ error: { code: string } }>(response)).error.code).toBe('CONFLICT');
  });

  it('emits the loop events into the event store', async () => {
    const events = await composition.deps.store.events.read({ learner_id: LEARNER });
    const types = events.map((event) => event.event_type);
    expect(types).toContain('EvidenceCaptured');
    expect(types).toContain('LearnerStateUpdated');
  });

  it('GET /evidence returns recent evidence for the learner', async () => {
    await postEvidence(makeEvidence({ evidence_id: 'evd_0123456789abcdf0' }));

    const response = await fetch(`${baseUrl}/v1/learners/${LEARNER}/evidence`, { headers: auth() });
    expect(response.status).toBe(200);
    const body = await readJson<{ evidence: unknown[] }>(response);
    expect(Array.isArray(body.evidence)).toBe(true);
    expect(body.evidence.length).toBeGreaterThan(0);
  });

  it('GET /evidence rejects a learner the caller does not own', async () => {
    const response = await fetch(`${baseUrl}/v1/learners/${FIXTURE_IDS.otherLearner}/evidence`, { headers: auth() });
    expect(response.status).toBe(401);
  });
});

describe('recent evidence for the dashboard (phase 02 §16)', () => {
  it('GET /evidence returns recent evidence for the learner, newest reasonable subset', async () => {
    await postEvidence(makeEvidence());

    const res = await fetch(`${baseUrl}/v1/learners/${LEARNER}/evidence`, { headers: auth() });
    expect(res.status).toBe(200);
    const body = await readJson<{ evidence: unknown[] }>(res);
    expect(Array.isArray(body.evidence)).toBe(true);
    expect(body.evidence.length).toBeGreaterThan(0);
  });

  it('GET /evidence rejects a learner the caller does not own', async () => {
    const res = await fetch(`${baseUrl}/v1/learners/lrn_someoneElse/evidence`, { headers: auth() });
    expect(res.status).toBe(401);
  });
});

describe('review scheduling and pacing over HTTP (phase 02 §16–§17)', () => {
  /** The first authored python unit's skill — the only thing that can be reviewed. */
  const TAUGHT_SKILL = 'skl_py-values';

  it('returns the spaced-review queue derived from retention signals', async () => {
    // Evidence recorded a month ago, for a skill the curriculum actually teaches:
    // review scheduling is a projection of evidence + the unit's review policy.
    const observedAt = '2026-08-01T10:00:00.000Z';
    const ingested = await postEvidence(
      makeEvidence({
        evidence_id: 'evd_0123456789abcdee',
        observed_at: observedAt,
        created_at: observedAt,
        target: { domain_slug: 'python', skill_id: TAUGHT_SKILL },
        observations: [
          { outcome: 'correct', score: 1, weight: 1, aspect: 'knowledge', target_skill_id: TAUGHT_SKILL },
        ],
      }),
    );
    expect(ingested.status).toBe(201);

    const response = await fetch(`${baseUrl}/v1/learners/${LEARNER}/reviews?domain=python`, {
      headers: auth(),
    });
    expect(response.status).toBe(200);

    const { review_schedule: schedule } = await readJson<{ review_schedule: ReviewScheduleJson }>(response);
    expect(schedule.domain_slug).toBe('python');
    expect(schedule.policy_version).toMatch(/^review-policy@/);

    // The taught skill is due: either its retention has decayed below the unit
    // floor or the spaced interval has elapsed — both mean "review now".
    const item = schedule.items.find((entry) => entry.skill_id === TAUGHT_SKILL);
    expect(item).toBeDefined();
    if (item !== undefined) {
      expect(item.interval_days).toBeGreaterThan(0);
      expect(item.retention_signal).toBeLessThanOrEqual(1);
      expect(item.reason).toMatch(/retention_below_floor|interval_elapsed/);
      expect(item.due).toBe(true);
      expect(schedule.due_skill_ids).toContain(TAUGHT_SKILL);
    }

    // A skill with no evidence is never scheduled for review (phase 04 §17).
    expect(schedule.items.some((entry) => entry.skill_id === 'skl_py-variables')).toBe(false);
  });

  it('sizes the next session from the active plan pacing, else the defaults', async () => {
    const response = await fetch(`${baseUrl}/v1/learners/${LEARNER}/session-plan?domain=python`, {
      headers: auth(),
    });
    expect(response.status).toBe(200);

    const { session_plan: session } = await readJson<{ session_plan: SessionPlanJson }>(response);
    // No plan is active for this learner, so the schema defaults apply.
    expect(session.sessions_per_week).toBeGreaterThan(0);
    expect(session.total_minutes).toBeLessThanOrEqual(session.minutes_per_session);
    expect(session.review_minutes).toBeLessThanOrEqual(session.total_minutes);
    expect(session.unit_ids.length).toBeGreaterThan(0);
  });

  it('requires the domain instead of guessing one', async () => {
    const review = await fetch(`${baseUrl}/v1/learners/${LEARNER}/reviews`, { headers: auth() });
    expect(review.status).toBe(400);

    const session = await fetch(`${baseUrl}/v1/learners/${LEARNER}/session-plan`, { headers: auth() });
    expect(session.status).toBe(400);
  });
});

describe('experimentation on live traffic (phase 13 §16)', () => {
  it('serves the assigned policy and records a shadow comparison of the candidate', async () => {
    const experiments = composition.deps.experiments;
    const experiment = makeExperiment({ shadow_policy_version: 'decision-policy@9.9.9-shadow' });
    expect(isErr(experiments.register(experiment))).toBe(false);

    const response = await fetch(`${baseUrl}/v1/learners/${LEARNER}/next-action`, {
      method: 'POST',
      headers: { ...auth(), 'content-type': 'application/json' },
      body: JSON.stringify({ domain_slug: 'python' }),
    });
    expect(response.status).toBe(200);
    const { decision } = await readJson<{ decision: DecisionJson }>(response);

    // The learner is on exactly one variant, and the decision cites it.
    const assigned = experiments.assignmentsFor(experiment.experiment_id);
    expect(assigned).toHaveLength(1);
    expect(decision.policy_version).toBe(assigned[0]?.policy_version);

    // The candidate was evaluated against the same state — as an observation.
    const comparisons = experiments.comparisonsFor(experiment.experiment_id);
    expect(comparisons).toHaveLength(1);
    expect(comparisons[0]?.primary_decision_id).toBe(decision.decision_id);
    expect(comparisons[0]?.shadow_policy_version).toBe('decision-policy@9.9.9-shadow');
    // ...and it never reached the learner, who still sees the deterministic decision.
    expect(decision.policy_version).not.toBe('decision-policy@9.9.9-shadow');
    expect(decision.provenance.method).toBe('deterministic');

    // A second decision for the same learner stays on the same variant.
    const replay = await fetch(`${baseUrl}/v1/learners/${LEARNER}/next-action`, {
      method: 'POST',
      headers: { ...auth(), 'content-type': 'application/json' },
      body: JSON.stringify({ domain_slug: 'python' }),
    });
    const replayed = await readJson<{ decision: DecisionJson }>(replay);
    expect(replayed.decision.policy_version).toBe(decision.policy_version);
    expect(experiments.assignmentsFor(experiment.experiment_id)).toHaveLength(1);
  });
});

describe('streaming interaction boundary (phase 12 §18)', () => {
  it('streams session, stage, result and done frames', async () => {
    const response = await fetch(`${baseUrl}/v1/learners/${LEARNER}/next-action/stream`, {
      method: 'POST',
      headers: { ...auth(), 'content-type': 'application/json' },
      body: JSON.stringify({ domain_slug: 'python' }),
    });

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('text/event-stream');

    const text = await response.text();
    expect(text).toContain('event: session');
    expect(text).toContain('event: stage');
    expect(text).toContain('event: result');
    expect(text).toContain('event: done');
    expect(text).toContain('"stage":"state_loaded"');

    // A partial stream is never canonical state: the session, not the learner,
    // carries the interaction.
    expect(composition.deps.sessions.size()).toBeGreaterThan(0);
  });

  it('never persists a second result for a replayed request', () => {
    const session = composition.deps.sessions.open({
      learner_id: LEARNER,
      trace_id: FIXTURE_IDS.trace,
      request_id: 'request-replay',
    });
    const second = composition.deps.sessions.open({
      learner_id: LEARNER,
      trace_id: FIXTURE_IDS.trace,
      request_id: 'request-replay',
    });

    const firstFinal = composition.deps.sessions.finalize(session.session_id, 'persisted');
    const secondFinal = composition.deps.sessions.finalize(second.session_id, 'persisted');

    expect(firstFinal.finalization_status).toBe('persisted');
    expect(secondFinal.finalization_status).toBe('discarded');
  });

  it('discards partial output when the client disconnects', () => {
    const session = composition.deps.sessions.open({
      learner_id: LEARNER,
      trace_id: FIXTURE_IDS.trace,
      request_id: 'request-cancel',
    });
    composition.deps.sessions.markPartial(session.session_id);
    const cancelled = composition.deps.sessions.cancel(session.session_id, 'client_disconnected');

    expect(cancelled?.streaming_state).toBe('cancelled');
    expect(cancelled?.finalization_status).toBe('discarded');
    expect(cancelled?.partial_output).toBe(true);
  });
});

describe('configuration gate (phase 12 §16)', () => {
  it('refuses to boot a production API on the in-memory adapter', async () => {
    const composed = await compose({ LPA_ENV: 'production' });
    expect(isErr(composed)).toBe(true);
  });

  it('refuses to boot with the postgres adapter before that decision is approved', async () => {
    const composed = await compose({
      LPA_PERSISTENCE_ADAPTER: 'postgres',
      DATABASE_URL: 'postgres://lpa:lpa@localhost:5432/lpa',
    });
    expect(isErr(composed)).toBe(true);
    if (isErr(composed)) expect(composed.error.code).toBe('NOT_IMPLEMENTED');
  });
});

describe('auth routes (accounts)', () => {
  function postAuth(path: string, body: unknown, token?: string): Promise<Response> {
    return fetch(`${baseUrl}${path}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...(token === undefined ? {} : { authorization: `Bearer ${token}` }) },
      body: JSON.stringify(body),
    });
  }

  function getAuth(path: string, token: string): Promise<Response> {
    return fetch(`${baseUrl}${path}`, { headers: { authorization: `Bearer ${token}` } });
  }

  it('signup then login then me works end to end, and logout revokes the session', async () => {
    const signup = await postAuth('/v1/auth/signup', {
      email: 'ada@example.com',
      password: 'a-strong-password',
      display_name: 'Ada',
    });
    expect(signup.status).toBe(201);

    const login = await postAuth('/v1/auth/login', { email: 'ada@example.com', password: 'a-strong-password' });
    expect(login.status).toBe(200);
    const { session_token: token } = await readJson<{ session_token: string }>(login);

    const me = await getAuth('/v1/auth/me', token);
    expect(me.status).toBe(200);
    const meBody = await readJson<{ user: { email: string } }>(me);
    expect(meBody.user.email).toBe('ada@example.com');

    const logout = await fetch(`${baseUrl}/v1/auth/logout`, { method: 'POST', headers: { authorization: `Bearer ${token}` } });
    expect(logout.status).toBe(204);

    const meAfterLogout = await getAuth('/v1/auth/me', token);
    expect(meAfterLogout.status).toBe(401);
  });

  it('login with wrong password fails with 401', async () => {
    await postAuth('/v1/auth/signup', { email: 'grace@example.com', password: 'right-password', display_name: 'Grace' });
    const login = await postAuth('/v1/auth/login', { email: 'grace@example.com', password: 'wrong-password' });
    expect(login.status).toBe(401);
  });

  it('a learner-scoped route accepts a bearer session that owns the learner', async () => {
    const signup = await postAuth('/v1/auth/signup', {
      email: 'hopper@example.com',
      password: 'a-strong-password',
      display_name: 'Hopper',
    });
    const { learner_profile: learnerProfile } = await readJson<{ learner_profile: { learner_id: string } }>(signup);

    const login = await postAuth('/v1/auth/login', { email: 'hopper@example.com', password: 'a-strong-password' });
    const { session_token: token } = await readJson<{ session_token: string }>(login);

    const state = await getAuth(`/v1/learners/${learnerProfile.learner_id}/state`, token);
    expect(state.status).not.toBe(401);
  });

  it('a learner-scoped route rejects a bearer session for a learner it does not own', async () => {
    await postAuth('/v1/auth/signup', { email: 'lovelace@example.com', password: 'a-strong-password', display_name: 'Lovelace' });
    const login = await postAuth('/v1/auth/login', { email: 'lovelace@example.com', password: 'a-strong-password' });
    const { session_token: token } = await readJson<{ session_token: string }>(login);

    const state = await getAuth(`/v1/learners/${LEARNER}/state`, token);
    expect(state.status).toBe(401);
  });

  it('x-learner-id still works unchanged when no bearer token is presented', async () => {
    const state = await fetch(`${baseUrl}/v1/learners/${LEARNER}/state`, { headers: auth() });
    expect(state.status).not.toBe(401);
  });
});

describe('cross-origin browser access (CORS)', () => {
  const ORIGIN = 'http://localhost:5173';

  it('answers the browser preflight for a JSON route so the real request can follow', async () => {
    // The web app lives on another origin; a preflight that 404s (or arrives
    // without allow-headers) makes the browser drop the actual POST silently,
    // which is exactly how "signup does nothing" manifests in the UI.
    const preflight = await fetch(`${baseUrl}/v1/auth/signup`, {
      method: 'OPTIONS',
      headers: {
        origin: ORIGIN,
        'access-control-request-method': 'POST',
        'access-control-request-headers': 'content-type',
      },
    });

    expect(preflight.status).toBe(204);
    expect(preflight.headers.get('access-control-allow-origin')).toBe(ORIGIN);
    expect(preflight.headers.get('access-control-allow-methods')).toContain('POST');
    expect(preflight.headers.get('access-control-allow-headers')).toContain('content-type');
    expect(preflight.headers.get('access-control-allow-headers')).toContain('authorization');
  });

  it('lets an allowed origin read a successful response', async () => {
    const signup = await fetch(`${baseUrl}/v1/auth/signup`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: ORIGIN },
      body: JSON.stringify({ email: 'cors-ok@example.com', password: 'a-strong-password', display_name: 'Cors' }),
    });

    expect(signup.status).toBe(201);
    expect(signup.headers.get('access-control-allow-origin')).toBe(ORIGIN);
  });

  it('lets an allowed origin read an error response too', async () => {
    const missing = await fetch(`${baseUrl}/v1/nope`, { headers: { origin: ORIGIN } });
    expect(missing.status).toBe(404);
    expect(missing.headers.get('access-control-allow-origin')).toBe(ORIGIN);
  });

  it('advertises no origin to requests that are not cross-origin', async () => {
    const health = await fetch(`${baseUrl}/health`);
    expect(health.headers.get('access-control-allow-origin')).toBeNull();
  });
});

interface SkillJson {
  readonly mastery: number;
  readonly evidence_count: number;
  readonly change_reason: string;
}

interface LearnerStateJson {
  readonly domains: Record<string, { readonly skills: Record<string, SkillJson> }>;
}

interface ReviewScheduleJson {
  readonly domain_slug: string;
  readonly policy_version: string;
  readonly due_skill_ids: readonly string[];
  readonly items: readonly {
    readonly skill_id: string;
    readonly interval_days: number;
    readonly retention_signal: number;
    readonly due: boolean;
    readonly reason: string;
  }[];
}

interface SessionPlanJson {
  readonly sessions_per_week: number;
  readonly minutes_per_session: number;
  readonly total_minutes: number;
  readonly review_minutes: number;
  readonly unit_ids: readonly string[];
}

interface DecisionJson {
  readonly decision_id: string;
  readonly target_domain: string;
  readonly policy_version: string;
  readonly evidence_refs: string[];
  readonly learner_state_ref: { readonly snapshot_version: number };
  readonly provenance: { readonly method: string };
}

async function readJson<T>(response: Response): Promise<T> {
  return (await response.json()) as T;
}

function auth(): Record<string, string> {
  return { 'x-learner-id': LEARNER };
}

function postEvidence(body: unknown): Promise<Response> {
  return fetch(`${baseUrl}/v1/learners/${LEARNER}/evidence`, {
    method: 'POST',
    headers: { ...auth(), 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
}

describe('uploaded lesson narration', () => {
  it('stores an uploaded recording, lists it in the manifest and serves it back', async () => {
    const previous = process.env['LPA_AUDIO_DIR'];
    process.env['LPA_AUDIO_DIR'] = mkdtempSync(join(tmpdir(), 'lpa-upload-'));
    try {
      const wav = Buffer.concat([Buffer.from('RIFF'), Buffer.alloc(4), Buffer.from('WAVE'), Buffer.alloc(32)]);
      const put = await fetch(`${baseUrl}/v1/learners/${LEARNER}/academy/audio/git-c1-l1?blocks=intro:10,section-0:90`, {
        method: 'PUT',
        headers: { ...auth(), 'content-type': 'audio/wav' },
        body: wav,
      });
      expect(put.status).toBe(201);

      const manifest = await readJson<{ segments: { file: string; blocks: { id: string }[] }[] }>(
        await fetch(`${baseUrl}/v1/learners/${LEARNER}/academy/audio/git-c1-l1`, { headers: auth() }),
      );
      expect(manifest.segments[0]?.blocks.map((b) => b.id)).toEqual(['intro', 'section-0']);

      const file = await fetch(`${baseUrl}/v1/learners/${LEARNER}/academy/audio/git-c1-l1/${manifest.segments[0]?.file}`, { headers: auth() });
      expect(file.headers.get('content-type')).toBe('audio/wav');
      // By number, with no extension: sent with a neutral type so a download manager leaves it alone.
      const byNumber = await fetch(`${baseUrl}/v1/learners/${LEARNER}/academy/audio/git-c1-l1/0`, { headers: auth() });
      expect(byNumber.status).toBe(200);
      expect(byNumber.headers.get('content-type')).toBe('application/x-lpa-narration');
      expect(Buffer.from(await byNumber.arrayBuffer()).equals(wav)).toBe(true);
      expect(Buffer.from(await file.arrayBuffer()).equals(wav)).toBe(true);

      const text = await fetch(`${baseUrl}/v1/learners/${LEARNER}/academy/audio/git-c1-l2`, {
        method: 'PUT',
        headers: { ...auth(), 'content-type': 'audio/mpeg' },
        body: 'this is text, not a recording',
      });
      expect(text.status).toBe(400);
    } finally {
      if (previous === undefined) delete process.env['LPA_AUDIO_DIR'];
      else process.env['LPA_AUDIO_DIR'] = previous;
    }
  });
});

// Last on purpose: it exhausts the shared server's login budget for this address.
describe('credential throttling', () => {
  it('answers 429 once an address makes too many login attempts', async () => {
    let last = 0;
    for (let attempt = 0; attempt < 40; attempt += 1) {
      const response = await fetch(`${baseUrl}/v1/auth/login`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: 'nobody@example.com', password: 'x' }),
      });
      last = response.status;
    }
    expect(last).toBe(429);
  });
});
