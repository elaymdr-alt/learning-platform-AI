import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, renderHook, screen, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from './api-client.js';
import {
  useEnrollMutation,
  useDomainsQuery,
  useNextStepMutation,
  usePlanQuery,
  useSubmitAnswerMutation,
} from './queries.js';
import { useAuthStore } from './auth-store.js';

const THREE_DOMAINS = {
  domains: [
    { id: 'dom_001Python', slug: 'python', label: 'Python', teacher_agent_id: 'agn_teacher-python' },
    { id: 'dom_002DataScience', slug: 'data-science', label: 'Data science', teacher_agent_id: 'agn_teacher-data-science' },
    { id: 'dom_003Git', slug: 'git-and-github', label: 'Git and GitHub', teacher_agent_id: 'agn_teacher-git-and-github' },
  ],
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
}

/**
 * Renders the hook and reports exactly what the query decided: which is what a
 * page would do, and what lets the assertions read the DOM instead of poking at
 * a `result.current` that may be a render behind.
 */
function DomainsProbe() {
  const query = useDomainsQuery();
  if (query.isPending) return <p>loading</p>;
  if (query.isError) return <p role="alert">{query.error instanceof ApiError ? query.error.message : 'unknown error'}</p>;
  return (
    <ul>
      {query.data.domains.map((domain) => (
        <li key={domain.id}>{domain.label}</li>
      ))}
    </ul>
  );
}

function renderProbe() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <DomainsProbe />
    </QueryClientProvider>,
  );
}

describe('useDomainsQuery', () => {
  beforeEach(() => {
    useAuthStore.getState().setSession({
      token: 'ath_1',
      user: {
        user_id: 'usr_1',
        email: 'a@b.c',
        display_name: 'Ada',
        status: 'active',
        created_at: '2026-01-01T00:00:00.000Z',
      },
      learnerProfiles: [{ learner_id: 'lrn_1', timezone: 'UTC', status: 'active' }],
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    useAuthStore.getState().clearSession();
  });

  it('returns every domain the catalogue serves', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockImplementation(async () => json(THREE_DOMAINS));
    vi.stubGlobal('fetch', fetchMock);

    renderProbe();

    expect(await screen.findByText('Python')).toBeInTheDocument();
    expect(screen.getByText('Data science')).toBeInTheDocument();
    expect(screen.getByText('Git and GitHub')).toBeInTheDocument();

    // The catalogue route is the only thing this hook may ask for.
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    const [requestUrl] = fetchMock.mock.calls[0] as [string];
    expect(requestUrl.endsWith('/v1/domains')).toBe(true);
  });

  it('surfaces a 500 as an error', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>().mockImplementation(
        async () => json({ error: { code: 'INTERNAL', message: 'catalogue unavailable' } }, 500),
      ),
    );

    renderProbe();

    expect(await screen.findByRole('alert')).toHaveTextContent('catalogue unavailable');
  });
});

describe('useEnrollMutation', () => {
  beforeEach(() => {
    useAuthStore.getState().setSession({
      token: 'ath_1',
      user: {
        user_id: 'usr_1',
        email: 'a@b.c',
        display_name: 'Ada',
        status: 'active',
        created_at: '2026-01-01T00:00:00.000Z',
      },
      learnerProfiles: [{ learner_id: 'lrn_1', timezone: 'UTC', status: 'active' }],
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    useAuthStore.getState().clearSession();
  });

  it('posts the enrolment and invalidates learner state and the plan', async () => {
    const ENROLMENT = {
      state: { learner_id: 'lrn_1', snapshot_version: 2, domains: {} },
      plan: {
        domain_slug: 'python',
        units: [],
        current_unit_id: null,
        completed_unit_ids: [],
        prerequisite_status_by_skill: {},
      },
      created: true,
    };
    const fetchMock = vi.fn<typeof fetch>().mockImplementation(async () => json(ENROLMENT, 201));
    vi.stubGlobal('fetch', fetchMock);

    const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
    const invalidateSpy = vi.spyOn(client, 'invalidateQueries');
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );

    const { result } = renderHook(() => useEnrollMutation(), { wrapper });
    await result.current.mutateAsync({ domain_slug: 'python', session_minutes: 20 });

    const [requestUrl, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(requestUrl.endsWith('/v1/learners/lrn_1/enroll')).toBe(true);
    expect(init.method).toBe('POST');
    expect(JSON.parse(String(init.body))).toEqual({ domain_slug: 'python', session_minutes: 20 });

    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ['learner-state', 'lrn_1'] });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ['plan', 'lrn_1'] });
  });

  it('round-trips the plan the server returns', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>().mockImplementation(
        async () =>
          json({
            state: { learner_id: 'lrn_1', snapshot_version: 1, domains: {} },
            plan: {
              domain_slug: 'python',
              units: [
                {
                  unit_id: 'unt_basics',
                  title: 'Python basics',
                  objective: 'write and run a script',
                  skill_ids: ['skl_variables'],
                  prerequisite_unit_ids: [],
                  blocked_by: [],
                  available: true,
                  gate: { passed: false },
                },
              ],
              current_unit_id: 'unt_basics',
              completed_unit_ids: [],
              prerequisite_status_by_skill: { skl_variables: 'not_applicable' },
            },
            created: true,
          }),
      ),
    );

    const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );

    const { result } = renderHook(() => useEnrollMutation(), { wrapper });
    const enrolment = await result.current.mutateAsync({ domain_slug: 'python' });

    expect(enrolment.created).toBe(true);
    expect(enrolment.plan.current_unit_id).toBe('unt_basics');
    expect(enrolment.plan.units[0]?.title).toBe('Python basics');
    expect(enrolment.plan.units[0]?.gate.passed).toBe(false);
    expect(enrolment.plan.prerequisite_status_by_skill['skl_variables']).toBe('not_applicable');
  });
});

describe('usePlanQuery', () => {
  const PLAN = {
    plan: {
      domain_slug: 'python',
      units: [
        {
          unit_id: 'unt_basics',
          title: 'Python basics',
          objective: 'write and run a script',
          skill_ids: ['skl_variables'],
          prerequisite_unit_ids: [],
          blocked_by: [],
          available: true,
          gate: { passed: false },
        },
      ],
      current_unit_id: 'unt_basics',
      completed_unit_ids: [],
      prerequisite_status_by_skill: { skl_variables: 'not_applicable' },
    },
  };

  beforeEach(() => {
    useAuthStore.getState().setSession({
      token: 'ath_1',
      user: {
        user_id: 'usr_1',
        email: 'a@b.c',
        display_name: 'Ada',
        status: 'active',
        created_at: '2026-01-01T00:00:00.000Z',
      },
      learnerProfiles: [{ learner_id: 'lrn_1', timezone: 'UTC', status: 'active' }],
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    useAuthStore.getState().clearSession();
  });

  function renderPlan(slug: string | undefined) {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    return renderHook(() => usePlanQuery(slug), {
      wrapper: ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
      ),
    });
  }

  it('does not fetch until a domain slug is known', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockImplementation(async () => json(PLAN));
    vi.stubGlobal('fetch', fetchMock);

    renderPlan(undefined);

    // Give React Query a chance to fire; it must not.
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('returns the plan for the domain', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockImplementation(async () => json(PLAN));
    vi.stubGlobal('fetch', fetchMock);

    const { result } = renderPlan('python');

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.plan?.current_unit_id).toBe('unt_basics');

    const [requestUrl] = fetchMock.mock.calls[0] as [string];
    expect(requestUrl.endsWith('/v1/learners/lrn_1/plan?domain=python')).toBe(true);
  });

  it('treats a 404 as "not enrolled" rather than an error', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn<typeof fetch>()
        .mockImplementation(async () => json({ error: { code: 'NOT_FOUND', message: 'no plan' } }, 404)),
    );

    const { result } = renderPlan('python');

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.plan).toBeNull();
  });

  it('rethrows failures that are not a 404', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn<typeof fetch>()
        .mockImplementation(async () => json({ error: { code: 'INTERNAL', message: 'plan store down' } }, 500)),
    );

    const { result } = renderPlan('python');

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBeInstanceOf(ApiError);
    expect((result.current.error as ApiError).message).toBe('plan store down');
  });
});

describe('useNextStepMutation', () => {
  const DECISION = {
    decision_id: 'dec_1',
    target_domain: 'python',
    target_skill_id: 'skl_variables',
    action_type: 'practice',
    rationale: [{ code: 'low_confidence', contribution: 0.5, detail: 'new skill' }],
    confidence: 0.5,
    status: 'active',
  };

  const CONTEXT = {
    skill_id: 'skl_variables',
    skill_label: 'Variables',
    unit_id: 'unt_basics',
    unit_title: 'Python basics',
    activity_type: 'guided_practice',
    aspect: 'recall',
    difficulty: 0.4,
    target_rule: 'lowest_mastery',
  };

  const QUESTION_BODY = {
    decision: DECISION,
    activity: {
      activity_id: 'act_1',
      context: CONTEXT,
      presentation: {
        kind: 'question',
        title: 'Variables',
        prompt: 'What is 2 + 2?',
        question_id: 'qst_1',
        version_id: 'ver_1',
        format: 'short_answer',
        capability_level: 'basic',
        options: [],
      },
      teaches_skill_id: 'skl_variables',
      remediation: null,
    },
    presentation: {
      kind: 'question',
      title: 'Variables',
      prompt: 'What is 2 + 2?',
      question_id: 'qst_1',
      version_id: 'ver_1',
      format: 'short_answer',
      capability_level: 'basic',
      options: [],
    },
  };

  const UNAVAILABLE_BODY = {
    decision: DECISION,
    activity: null,
    presentation: { kind: 'unavailable', code: 'policy_hold', reason: 'the policy decided to hold' },
  };

  beforeEach(() => {
    useAuthStore.getState().setSession({
      token: 'ath_1',
      user: {
        user_id: 'usr_1',
        email: 'a@b.c',
        display_name: 'Ada',
        status: 'active',
        created_at: '2026-01-01T00:00:00.000Z',
      },
      learnerProfiles: [{ learner_id: 'lrn_1', timezone: 'UTC', status: 'active' }],
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    useAuthStore.getState().clearSession();
  });

  function renderNextStep() {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
    const invalidateSpy = vi.spyOn(client, 'invalidateQueries');
    const { result } = renderHook(() => useNextStepMutation(), {
      wrapper: ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
      ),
    });
    return { result, invalidateSpy, client };
  }

  it('round-trips a question presentation and invalidates learner state', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockImplementation(async () => json(QUESTION_BODY));
    vi.stubGlobal('fetch', fetchMock);

    const { result, invalidateSpy } = renderNextStep();
    const step = await result.current.mutateAsync('python');

    const [requestUrl, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(requestUrl.endsWith('/v1/learners/lrn_1/next-step')).toBe(true);
    expect(init.method).toBe('POST');
    expect(JSON.parse(String(init.body))).toEqual({ domain_slug: 'python' });

    expect(step.presentation.kind).toBe('question');
    if (step.presentation.kind === 'question') {
      expect(step.presentation.prompt).toBe('What is 2 + 2?');
      expect(step.activity?.activity_id).toBe('act_1');
      expect(step.activity?.teaches_skill_id).toBe('skl_variables');
    }
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ['learner-state', 'lrn_1'] });
  });

  it('round-trips an unavailable (policy_hold) step', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockImplementation(async () => json(UNAVAILABLE_BODY));
    vi.stubGlobal('fetch', fetchMock);

    const { result } = renderNextStep();
    const step = await result.current.mutateAsync();

    // No slug: the body must be `{}`, not `{ domain_slug: undefined }`.
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(JSON.parse(String(init.body))).toEqual({});

    expect(step.activity).toBeNull();
    expect(step.presentation.kind).toBe('unavailable');
    if (step.presentation.kind === 'unavailable') {
      expect(step.presentation.code).toBe('policy_hold');
      expect(step.presentation.reason).toBe('the policy decided to hold');
    }
  });
});

describe('useSubmitAnswerMutation', () => {
  const ANSWER = {
    feedback: {
      correctness: 'correct',
      score: 1,
      expected_answer: 'four',
      matched_rubric: ['four'],
      missed_rubric: [],
      hint: null,
      next_step: 'Move on to the next unit.',
    },
    movement: {
      skill_id: 'skl_variables',
      label: 'Variables',
      previous_mastery: 0.4,
      mastery: 0.6,
      confidence: 0.5,
      evidence_count: 3,
      trend: 'improving',
    },
    evidence_id: 'evd_1',
    snapshot_version: 5,
    unit_completed: true,
    state_signals: ['mastery_increased'],
  };

  beforeEach(() => {
    useAuthStore.getState().setSession({
      token: 'ath_1',
      user: {
        user_id: 'usr_1',
        email: 'a@b.c',
        display_name: 'Ada',
        status: 'active',
        created_at: '2026-01-01T00:00:00.000Z',
      },
      learnerProfiles: [{ learner_id: 'lrn_1', timezone: 'UTC', status: 'active' }],
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    useAuthStore.getState().clearSession();
  });

  function renderSubmit() {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
    const invalidateSpy = vi.spyOn(client, 'invalidateQueries');
    const { result } = renderHook(() => useSubmitAnswerMutation(), {
      wrapper: ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
      ),
    });
    return { result, invalidateSpy };
  }

  it('posts the answer with an encoded activity id and invalidates the three caches', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockImplementation(async () => json(ANSWER));
    vi.stubGlobal('fetch', fetchMock);

    const { result, invalidateSpy } = renderSubmit();
    const answered = await result.current.mutateAsync({
      activityId: 'act/with space',
      response: 'four',
      durationSeconds: 42,
    });

    const [requestUrl, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    // `%2F` and `%20`: the id must never be spliced into the path raw.
    expect(requestUrl.endsWith('/v1/learners/lrn_1/activities/act%2Fwith%20space/answer')).toBe(true);
    expect(init.method).toBe('POST');
    expect(JSON.parse(String(init.body))).toEqual({ response: 'four', duration_seconds: 42 });

    expect(answered.feedback.correctness).toBe('correct');
    expect(answered.unit_completed).toBe(true);
    expect(answered.movement.mastery).toBe(0.6);

    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ['learner-state', 'lrn_1'] });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ['recent-evidence', 'lrn_1'] });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ['plan', 'lrn_1'] });
  });

  it('omits duration_seconds when it was not supplied', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockImplementation(async () => json(ANSWER));
    vi.stubGlobal('fetch', fetchMock);

    const { result } = renderSubmit();
    await result.current.mutateAsync({ activityId: 'act_1', response: 'four' });

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(JSON.parse(String(init.body))).toEqual({ response: 'four' });
  });

  it('surfaces a 400 as an ApiError', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn<typeof fetch>()
        .mockImplementation(async () => json({ error: { code: 'VALIDATION_FAILED', message: 'response (string) is required' } }, 400)),
    );

    const { result } = renderSubmit();

    await expect(
      result.current.mutateAsync({ activityId: 'act_1', response: '' }),
    ).rejects.toBeInstanceOf(ApiError);
  });
});
