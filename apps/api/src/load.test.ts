import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { isErr } from '@lpa/shared-kernel';
import { FIXTURE_IDS, makeEvidence } from '@lpa/test-support';

import { startServer, type RunningServer } from './server.js';
import { compose, type Composition } from './wiring.js';

/**
 * Concurrency and load tests — phase 12 §16/§18.
 *
 * The in-memory adapter is what the whole platform runs on until the PostgreSQL
 * adapter is approved, so its behaviour under concurrent requests *is*
 * production behaviour today. These tests exercise the properties that matter
 * under load and are easy to lose:
 *
 *  - requests for different learners never interfere (isolation);
 *  - authorization holds when many requests arrive at once;
 *  - an append-only log stays append-only — a concurrent duplicate is rejected
 *    and never double-counted;
 *  - nothing returns a 5xx: failures are classified, not crashes.
 *
 * They are also the platform's load baseline: the assertions bound wall time
 * loosely (an order of magnitude above expected) so they fail on a real
 * regression rather than on a slow machine.
 */

let composition: Composition;
let running: RunningServer;
let baseUrl: string;

const LEARNER = FIXTURE_IDS.learner;

/** Learners are addressed by header, so each concurrent request is isolated. */
function auth(learnerId: string): Record<string, string> {
  return { 'x-learner-id': learnerId };
}

async function postJson(path: string, learnerId: string, body: unknown): Promise<Response> {
  return fetch(`${baseUrl}${path}`, {
    method: 'POST',
    headers: { ...auth(learnerId), 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
}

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

describe('read-path concurrency (phase 12 §16)', () => {
  it('serves a burst of unauthenticated operational requests without erroring', async () => {
    const paths = ['/health', '/version', '/v1/domains'];
    const started = performance.now();

    const responses = await Promise.all(
      Array.from({ length: 150 }, (_, index) => fetch(`${baseUrl}${paths[index % paths.length]}`)),
    );

    const elapsed = performance.now() - started;
    expect(responses.every((response) => response.status === 200)).toBe(true);
    // Loose ceiling: a serialised implementation of the same work would be far
    // slower, while a normal run is a couple of hundred milliseconds.
    expect(elapsed).toBeLessThan(10_000);
  });

  it('still rejectss unauthorized learners when many arrive at once', async () => {
    const responses = await Promise.all(
      Array.from({ length: 60 }, (_, index) =>
        fetch(`${baseUrl}/v1/learners/${LEARNER}/state`, {
          headers: index % 2 === 0 ? {} : auth(FIXTURE_IDS.otherLearner),
        }),
      ),
    );
    expect(responses.every((response) => response.status === 401)).toBe(true);
  });
});

describe('write-path concurrency (phase 07 §18)', () => {
  it('keeps learner state isolated when many learners enrol concurrently', async () => {
    const learners = Array.from({ length: 40 }, (_, index) => `lrn_concurrent${index.toString().padStart(6, '0')}`);

    const responses = await Promise.all(
      learners.map((learnerId) => postJson(`/v1/learners/${learnerId}/enroll`, learnerId, { domain_slug: 'python' })),
    );
    expect(responses.every((response) => response.status === 201)).toBe(true);

    // Each learner has exactly one domain and its own state version: no writes
    // leaked between concurrent requests.
    for (const learnerId of learners) {
      const state = await composition.deps.store.learnerStates.getCurrent(learnerId);
      expect(state?.learner_id).toBe(learnerId);
      expect(Object.keys(state?.domains ?? {})).toEqual(['python']);
      // Enrolment writes the initial domain state as version 2: version 1 is the
      // bootstrap state every learner starts from (phase 04 §17).
      expect(state?.snapshot_version).toBe(2);
    }
    // Exactly the learners we enrolled — no duplicates, no cross-learner rows.
    expect(await composition.deps.store.learnerStates.listLearnerIds()).toEqual([...learners].sort());
  });

  it('never double-counts a duplicate evidence append under concurrency', async () => {
    const learnerId = 'lrn_duplicateload00001';
    await postJson(`/v1/learners/${learnerId}/enroll`, learnerId, { domain_slug: 'python' });

    const evidence = makeEvidence({ learner_id: learnerId, evidence_id: 'evd_duplicate0000001' });
    const responses = await Promise.all(
      Array.from({ length: 10 }, () => postJson(`/v1/learners/${learnerId}/evidence`, learnerId, evidence)),
    );

    const created = responses.filter((response) => response.status === 201);
    const rejected = responses.filter((response) => response.status === 409 || response.status === 400);
    expect(created).toHaveLength(1);
    expect(rejected).toHaveLength(9);
    expect(responses.every((response) => response.status < 500)).toBe(true);

    // The append-only rule holds in the store as well as at the boundary.
    expect(await composition.deps.store.evidence.listByLearner(learnerId)).toHaveLength(1);
    const state = await composition.deps.store.learnerStates.getCurrent(learnerId);
    expect(state?.domains.python?.skills[FIXTURE_IDS.skill]?.evidence_count).toBe(1);
  });

  it('keeps one learner’s sequential evidence consistent and decisions persisted under load', async () => {
    const learnerId = 'lrn_sequentialload0001';
    await postJson(`/v1/learners/${learnerId}/enroll`, learnerId, { domain_slug: 'python' });

    for (let index = 0; index < 3; index += 1) {
      const response = await postJson(`/v1/learners/${learnerId}/evidence`, learnerId, {
        ...makeEvidence({ learner_id: learnerId }),
        evidence_id: `evd_sequential00000${index}`,
        observed_at: new Date(Date.now() + index * 1000).toISOString(),
      });
      expect(response.status).toBe(201);
    }

    const state = await composition.deps.store.learnerStates.getCurrent(learnerId);
    // version 2 from enrolment, then one version per ingested evidence record.
    expect(state?.snapshot_version).toBe(5);
    expect(state?.domains.python?.skills[FIXTURE_IDS.skill]?.evidence_count).toBe(3);

    const decisions = await Promise.all(
      Array.from({ length: 12 }, () =>
        postJson(`/v1/learners/${learnerId}/next-action`, learnerId, { domain_slug: 'python' }),
      ),
    );
    const decisionBodies = await Promise.all(
      decisions.map(async (response) => {
        expect(response.status).toBe(200);
        return (await response.json()) as { decision: { decision_id: string } };
      }),
    );

    // Every decision is distinct and persisted: a concurrent burst must not
    // collapse onto one record or drop writes.
    const ids = new Set(decisionBodies.map((body) => body.decision.decision_id));
    expect(ids.size).toBe(12);
    const stored = await composition.deps.store.decisions.listByLearner(learnerId);
    expect(stored).toHaveLength(12);
    expect(stored.every((decision) => decision.target_domain === 'python')).toBe(true);
  });

  it('serves the teaching loop end to end for several learners at once', async () => {
    const learners = Array.from({ length: 8 }, (_, index) => `lrn_loopload${index.toString().padStart(9, '0')}`);

    const started = performance.now();
    const results = await Promise.all(
      learners.map(async (learnerId) => {
        await postJson(`/v1/learners/${learnerId}/enroll`, learnerId, { domain_slug: 'python' });
        const evidence = await postJson(
          `/v1/learners/${learnerId}/evidence`,
          learnerId,
          makeEvidence({
            learner_id: learnerId,
            evidence_id: `evd_loopload${learnerId.slice(-9)}`,
          }),
        );
        const reviews = await fetch(`${baseUrl}/v1/learners/${learnerId}/reviews?domain=python`, {
          headers: auth(learnerId),
        });
        const session = await fetch(`${baseUrl}/v1/learners/${learnerId}/session-plan?domain=python`, {
          headers: auth(learnerId),
        });
        const nextStep = await postJson(`/v1/learners/${learnerId}/next-step`, learnerId, {
          domain_slug: 'python',
        });
        return { evidence: evidence.status, reviews: reviews.status, session: session.status, nextStep: nextStep.status };
      }),
    );
    const elapsed = performance.now() - started;

    for (const result of results) {
      expect(result).toEqual({ evidence: 201, reviews: 200, session: 200, nextStep: 200 });
    }
    expect(elapsed).toBeLessThan(15_000);
  });
});
