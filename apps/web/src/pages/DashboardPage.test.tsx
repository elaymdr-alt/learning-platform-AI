import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DashboardPage } from './DashboardPage.js';
import { useAuthStore } from '../lib/auth-store.js';

const STATE_WITH_DOMAINS = {
  state: {
    learner_id: 'lrn_1',
    snapshot_version: 7,
    domains: {
      'problem-solving': {
        domain_slug: 'problem-solving',
        mastery_projection: 0.55,
        confidence_projection: 0.3,
        skills: {},
      },
    },
  },
};

const DECISION = {
  decision: {
    decision_id: 'dec_1',
    target_domain: 'problem-solving',
    target_skill_id: null,
    action_type: 'worked-example',
    rationale: [{ code: 'low_confidence', contribution: 0.4, detail: 'Only 3 observations so far.' }],
    confidence: 0.5,
    status: 'active',
  },
};

/** What `getState` returns for a learner with no evidence: a 404, not an empty map. */
const NO_STATE = json({ error: { code: 'NOT_FOUND', message: 'learner state not found' } }, 404);

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
}

/**
 * A stub that answers every call with the same body.
 *
 * `mockResolvedValue(json(…))` looks equivalent but is not: it hands the *same*
 * `Response` object to every call, and a body can only be read once — the second
 * reader gets nothing back and the query fails with "data is undefined". Two
 * queries fire on this page, so any repeated answer needs a fresh `Response`.
 */
function respond(body: unknown, status = 200): () => Promise<Response> {
  return async () => json(body, status);
}

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter><DashboardPage /></MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('DashboardPage', () => {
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

  it('greets the signed-in learner by name', async () => {
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockImplementation(respond(STATE_WITH_DOMAINS)));
    renderPage();
    expect(screen.getByRole('heading', { name: 'My Learning' })).toBeInTheDocument();
    expect(await screen.findByText('Welcome back, Ada.')).toBeInTheDocument();
  });

  it('renders a mastery card per domain', async () => {
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockImplementation(respond(STATE_WITH_DOMAINS)));
    renderPage();
    expect(await screen.findByRole('heading', { name: 'Problem solving' })).toBeInTheDocument();
  });

  it('requests the next action on demand and shows its rationale', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(json(STATE_WITH_DOMAINS))
      .mockResolvedValueOnce(json({ evidence: [] }))
      .mockResolvedValueOnce(json(DECISION))
      .mockImplementation(respond(STATE_WITH_DOMAINS));
    vi.stubGlobal('fetch', fetchMock);

    renderPage();
    await screen.findByRole('heading', { name: 'Problem solving' });

    // Nothing is asked for on mount: `next-action` is a write.
    expect(fetchMock).not.toHaveBeenCalledWith(expect.stringContaining('/next-action'), expect.anything());

    await userEvent.setup().click(screen.getByRole('button', { name: /recommend something/i }));

    expect(await screen.findByText(/worked example/i)).toBeInTheDocument();
    expect(screen.getByText('low_confidence')).toBeInTheDocument();
    expect(screen.getByText(/Only 3 observations/)).toBeInTheDocument();
  });

  it('shows the zero-state copy when the learner has never submitted evidence', async () => {
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockResolvedValueOnce(NO_STATE).mockImplementation(respond({ evidence: [] })));
    renderPage();

    expect(await screen.findByRole('heading', { name: 'No domains yet' })).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('still shows recent activity when there is no mastery yet', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>().mockResolvedValueOnce(NO_STATE).mockImplementation(
        respond({
          evidence: [
            {
              evidence_id: 'evd_1',
              evidence_type: 'problem-attempt',
              target: { domain_slug: 'problem-solving' },
              observations: [],
              observed_at: '2026-02-01T10:30:00.000Z',
            },
          ],
        }),
      ),
    );
    renderPage();

    expect(await screen.findByRole('heading', { name: 'No domains yet' })).toBeInTheDocument();
    expect(screen.getByText(/Problem attempt/)).toBeInTheDocument();
  });

  it('degrades the activity feed without failing the page when evidence 500s', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn<typeof fetch>()
        .mockResolvedValueOnce(json(STATE_WITH_DOMAINS))
        .mockResolvedValueOnce(json({ error: { code: 'INTERNAL', message: 'evidence feed is down' } }, 500)),
    );
    renderPage();

    // Mastery still renders: the two requests fail independently.
    expect(await screen.findByRole('heading', { name: 'Problem solving' })).toBeInTheDocument();
    expect(await screen.findByRole('alert')).toHaveTextContent('evidence feed is down');
  });

  it('retries the state request from the error banner', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(json({ error: { code: 'INTERNAL', message: 'state store unavailable' } }, 500))
      .mockImplementation(respond(STATE_WITH_DOMAINS));
    vi.stubGlobal('fetch', fetchMock);

    renderPage();
    await screen.findByRole('alert');

    await userEvent.setup().click(screen.getByRole('button', { name: 'Try again' }));

    await waitFor(() => expect(screen.getByRole('heading', { name: 'Problem solving' })).toBeInTheDocument());
  });
});