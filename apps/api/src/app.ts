import type { IncomingMessage, ServerResponse } from 'node:http';

import type { AuthService } from '@lpa/accounts';
import { DOMAIN_CATALOG, LearningEvidenceSchema, type DomainSlug, type LearningDecision } from '@lpa/contracts';
import type { ExperimentationService } from '@lpa/experimentation';
import { DEFAULT_DECISION_POLICY, DecisionEngine, type DecideInput, type DecideOutcome } from '@lpa/intelligence';
import { LearningFlowService } from '@lpa/learning-flow';
import { LearnerStateService } from '@lpa/learner-state';
import type { Logger } from '@lpa/observability';
import type { DataStore, UnitOfWork } from '@lpa/persistence';
import type { PlatformConfig } from '@lpa/platform';
import { isErr, newId, type Clock, type ErrorCode, type IdPrefix, type LpaError, type Result } from '@lpa/shared-kernel';

import type { CoachDeps } from './coach/context.js';
import { coachRoutes } from './coach/routes.js';
import { academyRoutes } from './academy/routes.js';
import { audioDir, lessonAudioManifest, MAX_UPLOAD_BYTES, parseBlocks, saveUploadedNarration, segmentPath, segmentPathByIndex, sendSegment } from './academy/audio.js';
import type { MentorService } from './mentor.js';
import { SessionRegistry, toSseFrame } from './streaming.js';

/**
 * Experience plane — HTTP surface.
 *
 * Thin by design: the API validates, authorizes, delegates and maps results. It
 * owns no business rule, no scoring and no state mutation of its own (phase 10
 * §16: implementation boundaries).
 *
 * Every learner-scoped route requires the caller to present the learner identity
 * it is acting for, and rejects any mismatch (master §17 least privilege).
 */

export interface AppDependencies {
  readonly config: PlatformConfig;
  readonly store: DataStore;
  readonly unitOfWork: UnitOfWork;
  readonly stateService: LearnerStateService;
  readonly decisionEngine: DecisionEngine;
  /** Optional: without it every decision runs on the baseline policy. */
  readonly experiments?: ExperimentationService;
  readonly flowService?: LearningFlowService;
  readonly mentor?: MentorService;
  /** Personal coach: practice, tutor, today plan and assessor report. */
  readonly coach?: CoachDeps;
  readonly clock: Clock;
  readonly idGenerator?: (prefix: IdPrefix) => string;
  readonly logger: Logger;
  readonly sessions: SessionRegistry;
  readonly policyVersion: string;
  /** Optional: without it, /v1/auth/* returns 501 and authorize() only accepts x-learner-id. */
  readonly auth?: AuthService;
}

const AUTH_WINDOW_MS = 60_000;
const AUTH_MAX_ATTEMPTS = 20;
const authAttempts = new WeakMap<AppDependencies, Map<string, number[]>>();

/**
 * In-process brake on credential endpoints: at most 20 login/signup attempts
 * per client address per minute. Per instance and reset on restart, so it
 * slows guessing without pretending to be a shared limiter.
 */
function authRateLimited(deps: AppDependencies, req: IncomingMessage): boolean {
  let buckets = authAttempts.get(deps);
  if (buckets === undefined) {
    buckets = new Map();
    authAttempts.set(deps, buckets);
  }
  const key = req.socket.remoteAddress ?? 'unknown';
  const now = deps.clock.now().getTime();
  const recent = (buckets.get(key) ?? []).filter((at) => now - at < AUTH_WINDOW_MS);
  if (recent.length >= AUTH_MAX_ATTEMPTS) {
    buckets.set(key, recent);
    return true;
  }
  buckets.set(key, [...recent, now]);
  return false;
}

const TOO_MANY_ATTEMPTS = {
  status: 429,
  body: { error: { code: 'RATE_LIMITED', message: 'too many attempts; wait a minute and try again', retryable: true } },
} as const;

/**
 * Runs a decision under the policy version the learner is routed to, then records a
 * shadow comparison when that experiment declares a candidate policy (phase 13 §16).
 *
 * The learner only ever sees the routed decision: the shadow result is an
 * observation, never a response, and a failure to record it never fails the request
 * (ADR-0010). With no experiment running — the default — the router returns the
 * baseline policy untouched, so behaviour is unchanged.
 */
function decideWithRouting(deps: AppDependencies, input: DecideInput): Result<DecideOutcome> {
  const experiments = deps.experiments;
  if (experiments === undefined) return deps.decisionEngine.decide(input);

  const routed = experiments.routePolicy(input.learnerId, input.policy ?? DEFAULT_DECISION_POLICY);
  const decided = deps.decisionEngine.decide({ ...input, policy: routed.policy });

  const assignment = routed.assignment;
  if (isErr(decided) || assignment === null) return decided;

  const experiment = experiments.router.get(assignment.experiment_id);
  if (experiment === undefined || experiment.shadow_policy_version === null) return decided;

  // A shadow run must see exactly what the live run saw, so the context is passed
  // through verbatim; only the policy version differs inside the evaluator.
  experiments.observe({
    experiment,
    learnerId: input.learnerId,
    primary: decided.value.decision,
    state: input.state,
    basePolicy: routed.policy,
    now: input.now,
    context: {
      ...(input.domainSlug === undefined ? {} : { domainSlug: input.domainSlug }),
      ...(input.recentEvidence === undefined ? {} : { recentEvidence: input.recentEvidence }),
      ...(input.aspectsBySkill === undefined ? {} : { aspectsBySkill: input.aspectsBySkill }),
      ...(input.repeatedFailures === undefined ? {} : { repeatedFailures: input.repeatedFailures }),
      ...(input.prerequisiteStatusBySkill === undefined
        ? {}
        : { prerequisiteStatusBySkill: input.prerequisiteStatusBySkill }),
      ...(input.remediationServed === undefined ? {} : { remediationServed: input.remediationServed }),
      ...(input.sessionMinutes === undefined ? {} : { sessionMinutes: input.sessionMinutes }),
    },
  });

  return decided;
}

export const API_VERSION = '0.1.0';

const MAX_BODY_BYTES = 256 * 1024;

/**
 * Cross-origin browser access (CORS).
 *
 * The web app is a different origin from this API (Vite on :5173, API on :8080),
 * and every request it makes carries `content-type: application/json`, which the
 * browser treats as non-simple and thus precedes with an `OPTIONS` preflight.
 * Without these headers the API is perfectly reachable from curl and from its own
 * tests while every real browser call — signup, login, dashboard queries — dies
 * as `TypeError: Failed to fetch` before a single byte is sent.
 *
 * Reflecting any origin is deliberate, not laziness: authentication here is a
 * bearer token held in JS-accessible storage, never ambient cookies, so a
 * permissive origin hands a foreign page nothing it could not already send from
 * its own server. If a cookie-based session is ever introduced, this must
 * become an explicit allowlist (and `credentials: 'include'` on the client).
 */
const CORS_ALLOW_HEADERS = 'content-type, authorization, x-learner-id';
const CORS_ALLOW_METHODS = 'GET, POST, PUT, PATCH, DELETE, OPTIONS';
const CORS_PREFLIGHT_MAX_AGE = '600';

/**
 * Grants the request's origin permission to read the response.
 *
 * Headers set here are merged into every response, because `writeHead`'s own
 * headers win only on key collisions and these keys are never among them —
 * including the 404/500 paths, whose bodies a browser must be able to read too.
 */
function applyCorsHeaders(req: IncomingMessage, res: ServerResponse): void {
  const origin = req.headers.origin;
  if (typeof origin !== 'string' || origin === '') return;
  res.setHeader('access-control-allow-origin', origin);
  // The response now varies by origin, so caches must not serve one to another.
  res.setHeader('vary', 'origin');
}

export function createApp(deps: AppDependencies): (req: IncomingMessage, res: ServerResponse) => Promise<void> {
  const generate = deps.idGenerator ?? newId;

  return async (req, res) => {
    const startedAt = Date.now();
    applyCorsHeaders(req, res);
    const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`);
    const route = `${req.method ?? 'GET'} ${url.pathname}`;

    try {
      const outcome = await routeRequest(deps, generate, req, res, url);

      if (outcome !== undefined) {
        if (outcome.streamed !== true) sendJson(res, outcome.status, outcome.body);
        deps.logger.info('request completed', {
          component: 'api',
          route,
          status: outcome.status,
          duration_ms: Date.now() - startedAt,
        });
        return;
      }

      sendJson(res, 404, { error: { code: 'NOT_FOUND', message: `no route for ${route}` } });
    } catch (cause) {
      const error =
        cause instanceof Error
          ? { code: 'PROVIDER_FAILURE' as ErrorCode, message: cause.message }
          : { code: 'PROVIDER_FAILURE' as ErrorCode, message: String(cause) };
      deps.logger.error('request failed', { component: 'api', route, error_code: error.code });
      sendJson(res, 500, { error });
    }
  };
}

interface RouteOutcome {
  readonly status: number;
  readonly body: unknown;
  readonly streamed?: boolean;
}

async function routeRequest(
  deps: AppDependencies,
  generate: (prefix: IdPrefix) => string,
  req: IncomingMessage,
  res: ServerResponse,
  url: URL,
): Promise<RouteOutcome | undefined> {
  const method = req.method ?? 'GET';

  // Preflights are answered before routing: a browser must be able to preflight
  // any path it is about to post to (including one that will 404) in order to
  // read the real response that follows. The `access-control-allow-origin` half
  // of the answer was already set by `applyCorsHeaders`.
  if (method === 'OPTIONS') {
    res.setHeader('access-control-allow-methods', CORS_ALLOW_METHODS);
    res.setHeader('access-control-allow-headers', CORS_ALLOW_HEADERS);
    res.setHeader('access-control-max-age', CORS_PREFLIGHT_MAX_AGE);
    return { status: 204, body: undefined };
  }

  if (method === 'GET' && url.pathname === '/health') {
    return { status: 200, body: { status: 'ok', env: deps.config.env, version: API_VERSION } };
  }

  if (method === 'GET' && url.pathname === '/version') {
    return {
      status: 200,
      body: {
        api: API_VERSION,
        policy_version: deps.policyVersion,
        persistence_adapter: deps.config.persistence_adapter,
        model_provider: deps.config.model_provider,
      },
    };
  }

  // The catalogue is architecture data, not learner data: no authorization needed.
  if (method === 'GET' && url.pathname === '/v1/domains') {
    return { status: 200, body: { domains: DOMAIN_CATALOG } };
  }

  if (method === 'POST' && url.pathname === '/v1/auth/signup') {
    if (authRateLimited(deps, req)) return TOO_MANY_ATTEMPTS;
    if (deps.auth === undefined) return { status: 501, body: { error: { code: 'NOT_IMPLEMENTED', message: 'auth is not configured' } } };
    const body = await readJson(req);
    if (isErr(body)) return { status: 400, body: { error: body.error } };
    const { email, password, display_name: displayName } = body.value as Record<string, unknown>;
    if (typeof email !== 'string' || typeof password !== 'string' || typeof displayName !== 'string') {
      return { status: 400, body: { error: { code: 'VALIDATION_FAILED', message: 'email, password and display_name are required strings', retryable: false } } };
    }
    const result = await deps.auth.signup({ email, password, displayName });
    return isErr(result)
      ? { status: statusFor(result.error), body: { error: result.error } }
      : { status: 201, body: { user: result.value.user, learner_profile: result.value.learnerProfile } };
  }

  if (method === 'POST' && url.pathname === '/v1/auth/login') {
    if (authRateLimited(deps, req)) return TOO_MANY_ATTEMPTS;
    if (deps.auth === undefined) return { status: 501, body: { error: { code: 'NOT_IMPLEMENTED', message: 'auth is not configured' } } };
    const body = await readJson(req);
    if (isErr(body)) return { status: 400, body: { error: body.error } };
    const { email, password } = body.value as Record<string, unknown>;
    if (typeof email !== 'string' || typeof password !== 'string') {
      return { status: 400, body: { error: { code: 'VALIDATION_FAILED', message: 'email and password are required strings', retryable: false } } };
    }
    const result = await deps.auth.login({ email, password });
    return isErr(result)
      ? { status: authStatusFor(result.error), body: { error: result.error } }
      : { status: 200, body: { user: result.value.user, session_token: result.value.session.session_id, expires_at: result.value.session.expires_at } };
  }

  if (method === 'POST' && url.pathname === '/v1/auth/logout') {
    if (deps.auth === undefined) return { status: 501, body: { error: { code: 'NOT_IMPLEMENTED', message: 'auth is not configured' } } };
    const token = bearerToken(req);
    if (token === undefined) return { status: 401, body: { error: { code: 'UNAUTHORIZED', message: 'missing bearer token', retryable: false } } };
    await deps.auth.logout(token);
    return { status: 204, body: undefined };
  }

  if (method === 'GET' && url.pathname === '/v1/auth/me') {
    if (deps.auth === undefined) return { status: 501, body: { error: { code: 'NOT_IMPLEMENTED', message: 'auth is not configured' } } };
    const token = bearerToken(req);
    if (token === undefined) return { status: 401, body: { error: { code: 'UNAUTHORIZED', message: 'missing bearer token', retryable: false } } };
    const result = await deps.auth.me(token);
    return isErr(result)
      ? { status: authStatusFor(result.error), body: { error: result.error } }
      : { status: 200, body: { user: result.value.user, learner_profiles: result.value.learnerProfiles } };
  }

  const learnerMatch = /^\/v1\/learners\/([^/]+)(\/.*)?$/.exec(url.pathname);
  if (learnerMatch === null) {
    return undefined;
  }

  const learnerId = decodeURIComponent(learnerMatch[1] as string);
  const suffix = learnerMatch[2] ?? '';

  const authorized = await authorize(deps, req, learnerId);
  if (isErr(authorized)) return { status: 401, body: { error: authorized.error } };

  const flow = await flowRoutes(deps, req, url, learnerId, suffix);
  if (flow !== undefined) return flow;

  const coached = await coachRoutes(deps.coach, req, learnerId, suffix, readJson, statusFor);
  if (coached !== undefined) return coached;

  // Recorded lesson narration (ADR-0015): static files on disk, no model involved.
  const audioMatch = /^\/academy\/audio\/([^/]+)(?:\/([^/]+))?$/.exec(suffix);
  if (audioMatch !== null && method === 'GET') {
    const lessonId = decodeURIComponent(audioMatch[1] as string);
    if (audioMatch[2] === undefined) {
      const manifest = lessonAudioManifest(audioDir(), lessonId);
      return manifest === undefined
        ? { status: 404, body: { error: { code: 'NOT_FOUND', message: 'no recorded narration for this lesson', retryable: false } } }
        : { status: 200, body: manifest };
    }
    const name = decodeURIComponent(audioMatch[2]);
    const byIndex = /^\d{1,3}$/.test(name);
    const file = byIndex ? segmentPathByIndex(audioDir(), lessonId, name) : segmentPath(audioDir(), lessonId, name);
    if (file === undefined) return { status: 404, body: { error: { code: 'NOT_FOUND', message: 'audio segment not found', retryable: false } } };
    sendSegment(res, file, req.headers.range, byIndex);
    return { status: 200, body: {}, streamed: true };
  }

  // A recording the owner made elsewhere (Google AI Studio) and uploads as the lesson's narration.
  if (audioMatch !== null && audioMatch[2] === undefined && method === 'PUT') {
    const bytes = await readBytes(req, MAX_UPLOAD_BYTES);
    if (bytes === undefined) return { status: 413, body: { error: { code: 'VALIDATION_FAILED', message: 'audio file is too large', retryable: false } } };
    const blocks = parseBlocks(url.searchParams.get('blocks'));
    if (blocks === undefined) return { status: 400, body: { error: { code: 'VALIDATION_FAILED', message: 'blocks must look like id:chars,id:chars', retryable: false } } };
    const saved = saveUploadedNarration(audioDir(), decodeURIComponent(audioMatch[1] as string), bytes, blocks);
    return saved.ok
      ? { status: 201, body: { file: saved.file } }
      : { status: 400, body: { error: { code: 'VALIDATION_FAILED', message: saved.message, retryable: false } } };
  }

  const academy = await academyRoutes(deps.coach, req, suffix, readJson);
  if (academy !== undefined) return academy;

  if (method === 'GET' && suffix === '/state') {
    const state = await deps.stateService.getState(learnerId);
    return isErr(state)
      ? { status: statusFor(state.error), body: { error: state.error } }
      : { status: 200, body: { state: state.value } };
  }

  if (method === 'GET' && suffix === '/evidence') {
    const limitParam = url.searchParams.get('limit');
    const limit = limitParam === null ? 20 : Math.min(Math.max(Number(limitParam) || 20, 1), 100);
    const evidence = await deps.store.evidence.listByLearner(learnerId, { limit });
    return { status: 200, body: { evidence } };
  }

  if (method === 'GET' && suffix === '/decisions') {
    const limitParam = url.searchParams.get('limit');
    const limit = limitParam === null ? 20 : Math.min(Math.max(Number(limitParam) || 20, 1), 100);
    const all = await deps.store.decisions.listByLearner(learnerId);
    return { status: 200, body: { decisions: all.slice(0, limit) } };
  }

  if (method === 'POST' && suffix === '/evidence') {
    const body = await readJson(req);
    if (isErr(body)) return { status: 400, body: { error: body.error } };

    const parsed = LearningEvidenceSchema.safeParse(body.value);
    if (!parsed.success) {
      return {
        status: 400,
        body: {
          error: {
            code: 'VALIDATION_FAILED',
            message: 'evidence payload failed schema validation',
            details: { issues: parsed.error.issues.map((issue) => issue.path.join('.')) },
          },
        },
      };
    }
    if (parsed.data.learner_id !== learnerId) {
      return { status: 403, body: { error: { code: 'UNAUTHORIZED', message: 'learner_id mismatch' } } };
    }

    const ingested = await deps.stateService.ingestEvidence(parsed.data);
    return isErr(ingested)
      ? { status: statusFor(ingested.error), body: { error: ingested.error } }
      : { status: 201, body: ingested.value };
  }

  if (method === 'POST' && (suffix === '/next-action' || suffix === '/next-action/stream')) {
    const state = await deps.stateService.getState(learnerId);
    if (isErr(state)) return { status: statusFor(state.error), body: { error: state.error } };

    const body = await readJson(req);
    const requestedDomain = isErr(body) ? undefined : (body.value.domain_slug as string | undefined);
    const traceId = generate('trc');

    const decided = decideWithRouting(deps, {
      learnerId,
      state: state.value,
      now: deps.clock.now(),
      traceId,
      ...(requestedDomain === undefined ? {} : { domainSlug: state.value.domains[requestedDomain] === undefined ? undefined : (requestedDomain as never) }),
    });

    if (isErr(decided)) return { status: statusFor(decided.error), body: { error: decided.error } };

    const decision = decided.value.decision;
    await deps.unitOfWork.run(async (tx) => {
      await tx.store.decisions.save(decision);
    });

    if (suffix === '/next-action') return { status: 200, body: { decision, considered: decided.value.considered.length } };

    await streamDecision(deps, req, res, learnerId, traceId, decision, decided.value.considered.length);
    return { status: 200, body: {}, streamed: true };
  }

  return undefined;
}

/**
 * Learning-flow routes — the executable teaching loop over HTTP (phase 03, phase 12).
 *
 * `POST /enroll` → `POST /activities/start` → `POST /activities/{id}/answer`
 *
 * Every route here delegates to `LearningFlowService`; the API layer adds
 * authorization and error mapping only.
 */
async function flowRoutes(
  deps: AppDependencies,
  req: IncomingMessage,
  url: URL,
  learnerId: string,
  suffix: string,
): Promise<RouteOutcome | undefined> {
  const flow = deps.flowService;
  if (flow === undefined) {
    return {
      status: 501,
      body: {
        error: {
          code: 'NOT_IMPLEMENTED' as ErrorCode,
          message: 'the learning flow service is not wired into this instance',
          retryable: false,
        },
      },
    };
  }

  const method = req.method ?? 'GET';

  if (method === 'POST' && suffix === '/enroll') {
    const body = await readJson(req);
    const domainSlug = isErr(body) ? undefined : (body.value.domain_slug as DomainSlug | undefined);
    if (domainSlug === undefined) {
      return {
        status: 400,
        body: {
          error: { code: 'VALIDATION_FAILED' as ErrorCode, message: 'domain_slug is required', retryable: false },
        },
      };
    }
    const enrolled = await flow.enroll({
      learner_id: learnerId,
      domain_slug: domainSlug,
      now: deps.clock.now(),
      ...(isErr(body) || typeof body.value.goal_statement !== 'string' ? {} : { goal_statement: body.value.goal_statement }),
      ...(isErr(body) || typeof body.value.session_minutes !== 'number' ? {} : { session_minutes: body.value.session_minutes }),
    });
    return isErr(enrolled)
      ? { status: statusFor(enrolled.error), body: { error: enrolled.error } }
      : {
          status: enrolled.value.created ? 201 : 200,
          body: {
            state: enrolled.value.state,
            plan: enrolled.value.plan,
            created: enrolled.value.created,
          },
        };
  }

  if (method === 'GET' && suffix === '/plan') {
    const domainSlug = url.searchParams.get('domain') as DomainSlug | null;
    if (domainSlug === null) {
      return {
        status: 400,
        body: {
          error: { code: 'VALIDATION_FAILED' as ErrorCode, message: '?domain= is required', retryable: false },
        },
      };
    }
    const planned = await flow.plan(learnerId, domainSlug);
    return isErr(planned)
      ? { status: statusFor(planned.error), body: { error: planned.error } }
      : { status: 200, body: { plan: planned.value } };
  }

  /**
   * The spaced-review queue (phase 02 §17) — executed from the unit review
   * policies and the learner's retention signals, not from a calendar.
   */
  if (method === 'GET' && suffix === '/reviews') {
    const domainSlug = url.searchParams.get('domain') as DomainSlug | null;
    if (domainSlug === null) {
      return {
        status: 400,
        body: { error: { code: 'VALIDATION_FAILED' as ErrorCode, message: '?domain= is required', retryable: false } },
      };
    }
    const schedule = await flow.reviewSchedule(learnerId, domainSlug);
    return isErr(schedule)
      ? { status: statusFor(schedule.error), body: { error: schedule.error } }
      : { status: 200, body: { review_schedule: schedule.value } };
  }

  /** The next session sized by the active plan's pacing (phase 02 §16). */
  if (method === 'GET' && suffix === '/session-plan') {
    const domainSlug = url.searchParams.get('domain') as DomainSlug | null;
    if (domainSlug === null) {
      return {
        status: 400,
        body: { error: { code: 'VALIDATION_FAILED' as ErrorCode, message: '?domain= is required', retryable: false } },
      };
    }
    const session = await flow.sessionPlan(learnerId, domainSlug);
    return isErr(session)
      ? { status: statusFor(session.error), body: { error: session.error } }
      : { status: 200, body: { session_plan: session.value } };
  }

  /** Decide + start in one call: the learner-facing "next step" endpoint. */
  if (method === 'POST' && suffix === '/next-step') {
    const body = await readJson(req);
    const domainSlug = isErr(body) ? undefined : (body.value.domain_slug as DomainSlug | undefined);

    const state = await deps.stateService.getState(learnerId);
    if (isErr(state)) return { status: statusFor(state.error), body: { error: state.error } };

    const context = await flow.decisionContext(learnerId, domainSlug ?? undefined);
    const decided = decideWithRouting(deps, {
      learnerId,
      state: state.value,
      now: deps.clock.now(),
      ...(domainSlug === undefined ? {} : { domainSlug }),
      recentEvidence: context.recentEvidence,
      aspectsBySkill: context.aspectsBySkill,
      repeatedFailures: context.repeatedFailures,
      prerequisiteStatusBySkill: context.prerequisiteStatusBySkill,
      remediationServed: context.remediationServed,
      traceId: newId('trc'),
    });
    if (isErr(decided)) return { status: statusFor(decided.error), body: { error: decided.error } };

    const decision = decided.value.decision;
    await deps.unitOfWork.run(async (tx) => {
      await tx.store.decisions.save(decision);
    });

    if (decision.action_type === 'hold') {
      return {
        status: 200,
        body: {
          decision,
          activity: null,
          presentation: {
            kind: 'unavailable',
            code: 'policy_hold',
            reason: decision.rationale[0]?.detail ?? 'the policy decided to hold',
          },
        },
      };
    }

    const started = await flow.startActivity({ learner_id: learnerId, decision_id: decision.decision_id, now: deps.clock.now() });
    if (isErr(started)) return { status: statusFor(started.error), body: { error: started.error } };

    if (started.value.kind === 'unavailable') {
      return {
        status: 200,
        body: { decision, activity: null, presentation: started.value.presentation, context: started.value.context },
      };
    }

    return {
      status: 200,
      body: { decision, activity: started.value.started, presentation: started.value.started.presentation },
    };
  }

  const explainMatch = /^\/activities\/([^/]+)\/explain$/.exec(suffix);
  if (method === 'POST' && explainMatch !== null) {
    const body = await readJson(req);
    if (isErr(body) || typeof body.value.response !== 'string') {
      return {
        status: 400,
        body: {
          error: { code: 'VALIDATION_FAILED' as ErrorCode, message: 'response (string) is required', retryable: false },
        },
      };
    }
    const context = await flow.explainContext(learnerId, decodeURIComponent(explainMatch[1] as string));
    if (isErr(context)) return { status: statusFor(context.error), body: { error: context.error } };
    if (deps.mentor === undefined) {
      return {
        status: 501,
        body: { error: { code: 'NOT_IMPLEMENTED' as ErrorCode, message: 'mentor is not wired', retryable: false } },
      };
    }
    const explained = await deps.mentor.explain({
      learnerId,
      prompt: context.value.prompt,
      expectedAnswer: context.value.expected_answer,
      response: body.value.response,
      material: context.value.material,
    });
    return isErr(explained)
      ? { status: statusFor(explained.error), body: { error: explained.error } }
      : { status: 200, body: explained.value };
  }

  const answerMatch = /^\/activities\/([^/]+)\/answer$/.exec(suffix);
  if (method === 'POST' && answerMatch !== null) {
    const body = await readJson(req);
    if (isErr(body) || typeof body.value.response !== 'string') {
      return {
        status: 400,
        body: {
          error: { code: 'VALIDATION_FAILED' as ErrorCode, message: 'response (string) is required', retryable: false },
        },
      };
    }
    const answered = await flow.submitAnswer({
      learner_id: learnerId,
      activity_id: decodeURIComponent(answerMatch[1] as string),
      response: body.value.response,
      now: deps.clock.now(),
      ...(isErr(body) || typeof body.value.duration_seconds !== 'number' ? {} : { duration_seconds: body.value.duration_seconds }),
    });
    return isErr(answered)
      ? { status: statusFor(answered.error), body: { error: answered.error } }
      : { status: 200, body: answered.value };
  }

  return undefined;
}

/**
 * Streams the decision as it is produced.
 *
 * Frame discipline: `session` identifies the interaction, `stage` reports
 * progress, `result` carries the validated decision, and `done` reports the
 * finalization status. A client abort cancels the session and discards its
 * partial output rather than persisting it (phase 12 §18).
 */
async function streamDecision(
  deps: AppDependencies,
  req: IncomingMessage,
  res: ServerResponse,
  learnerId: string,
  traceId: string,
  decision: LearningDecision,
  considered: number,
): Promise<void> {
  const session = deps.sessions.open({
    learner_id: learnerId,
    trace_id: traceId,
    request_id: decision.decision_id,
    workflow_ref: decision.workflow_ref ?? null,
  });

  res.writeHead(200, {
    'content-type': 'text/event-stream',
    'cache-control': 'no-cache',
    connection: 'keep-alive',
  });

  const write = (event: Parameters<typeof toSseFrame>[0]['event'], data: Record<string, unknown>): void => {
    res.write(toSseFrame({ event, data }));
  };

  write('session', { session_id: session.session_id, trace_id: traceId });
  write('stage', { stage: 'state_loaded', snapshot_version: decision.learner_state_ref.snapshot_version });
  write('stage', { stage: 'decision_ready', considered });

  const finished = new Promise<void>((resolve) => {
    req.on('close', () => {
      if (res.writableEnded) {
        resolve();
        return;
      }
      // Client disconnected mid-stream: cancel, never persist.
      deps.sessions.cancel(session.session_id, 'client_disconnected');
      resolve();
    });
  });

  write('result', { decision_id: decision.decision_id, action_type: decision.action_type });
  deps.sessions.finalize(session.session_id, 'validated');
  write('done', { finalization_status: deps.sessions.get(session.session_id)?.finalization_status ?? 'pending' });
  res.end();
  await finished;
}

/** Learner-scoped authorization: the caller must name the learner it acts for. */
async function authorize(
  deps: AppDependencies,
  req: IncomingMessage,
  learnerId: string,
): Promise<Result<undefined>> {
  const token = bearerToken(req);
  if (token !== undefined && deps.auth !== undefined) {
    const session = await deps.auth.resolveSession(token);
    if (!session.ok) return { ok: false, error: session.error };
    const profiles = await deps.auth.listLearnerProfiles(session.value.user_id);
    if (!profiles.some((profile) => profile.learner_id === learnerId)) {
      return {
        ok: false,
        error: { code: 'UNAUTHORIZED' as ErrorCode, message: 'session does not own this learner', retryable: false },
      };
    }
    return { ok: true, value: undefined };
  }

  // Legacy header fallback: only allowed when config explicitly permits it (default false in production).
  // When disabled, return 401 without checking the header to close the unauthenticated bypass.
  if (!deps.config.allow_legacy_header) {
    return {
      ok: false,
      error: { code: 'UNAUTHORIZED' as ErrorCode, message: 'legacy x-learner-id header not allowed; use Authorization: Bearer <token>', retryable: false },
    };
  }

  // Fallback: the original header-based check, unchanged (existing tests rely on it).
  const header = req.headers['x-learner-id'];
  const presented = Array.isArray(header) ? header[0] : header;
  if (presented === undefined || presented === '') {
    return {
      ok: false,
      error: { code: 'UNAUTHORIZED' as ErrorCode, message: 'missing x-learner-id header', retryable: false },
    };
  }
  if (presented !== learnerId) {
    return {
      ok: false,
      error: { code: 'UNAUTHORIZED' as ErrorCode, message: 'x-learner-id does not match the requested learner', retryable: false },
    };
  }
  return { ok: true, value: undefined };
}

function bearerToken(req: IncomingMessage): string | undefined {
  const header = req.headers['authorization'];
  const presented = Array.isArray(header) ? header[0] : header;
  if (presented === undefined || !presented.startsWith('Bearer ')) return undefined;
  const token = presented.slice('Bearer '.length).trim();
  return token === '' ? undefined : token;
}

/**
 * Status mapping for `/v1/auth/*` failures: unlike `statusFor`, where
 * `UNAUTHORIZED` means "authenticated but not permitted" (403), an
 * `UNAUTHORIZED` error from `AuthService` (bad credentials, or an invalid,
 * expired or revoked session) means "not authenticated" — the standard 401.
 */
function authStatusFor(error: LpaError): number {
  return error.code === 'UNAUTHORIZED' ? 401 : statusFor(error);
}

function statusFor(error: LpaError): number {
  switch (error.code) {
    case 'VALIDATION_FAILED':
      return 400;
    case 'UNAUTHORIZED':
      return 403;
    case 'NOT_FOUND':
      return 404;
    case 'CONFLICT':
      return 409;
    case 'POLICY_VIOLATION':
      return 409;
    case 'NOT_IMPLEMENTED':
      return 501;
    case 'TIMEOUT':
      return 504;
    case 'RATE_LIMITED':
      return 429;
    case 'DEAD_LETTERED':
      return 503;
    default:
      return 500;
  }
}

async function readJson(req: IncomingMessage): Promise<{ ok: true; value: Record<string, unknown> } | { ok: false; error: LpaError }> {
  const chunks: Buffer[] = [];
  let size = 0;

  for await (const chunk of req) {
    const buffer = chunk as Buffer;
    size += buffer.length;
    if (size > MAX_BODY_BYTES) {
      return {
        ok: false,
        error: { code: 'VALIDATION_FAILED', message: 'request body too large', retryable: false },
      };
    }
    chunks.push(buffer);
  }

  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (raw === '') return { ok: true, value: {} };

  try {
    return { ok: true, value: JSON.parse(raw) as Record<string, unknown> };
  } catch {
    return { ok: false, error: { code: 'VALIDATION_FAILED', message: 'body is not valid JSON', retryable: false } };
  }
}

/** The raw request body, or undefined when it is larger than `max` bytes. */
async function readBytes(req: IncomingMessage, max: number): Promise<Buffer | undefined> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    const buffer = chunk as Buffer;
    size += buffer.length;
    if (size > max) return undefined;
    chunks.push(buffer);
  }
  return Buffer.concat(chunks);
}

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  if (res.writableEnded) return;
  if (body === undefined) {
    // No response body (e.g. 204 No Content): JSON.stringify(undefined) is not a
    // string, so it must never reach Buffer.byteLength.
    res.writeHead(status);
    res.end();
    return;
  }
  const payload = JSON.stringify(body);
  res.writeHead(status, { 'content-type': 'application/json', 'content-length': Buffer.byteLength(payload) });
  res.end(payload);
}
