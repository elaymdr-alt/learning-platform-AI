import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { render, screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ExplorePage } from './ExplorePage.js';
import { useAuthStore } from '../lib/auth-store.js';
import type { AuthUser, LearnerProfileSummary } from '../lib/auth-store.js';
import { useLanguageStore } from '../lib/i18n/index.js';

/** A fresh client for every test, so no query cache leaks between tests. */
function renderPage() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <MemoryRouter>
      <QueryClientProvider client={client}>
        <ExplorePage />
      </QueryClientProvider>
    </MemoryRouter>,
  );
}

interface DomainSummary {
  readonly id: string;
  readonly slug: string;
  readonly teacher_agent_id: string;
}

/** The 34 domains the catalogue serves, identities kept intentionally light. */
const DOMAINS = [
  'ai',
  'llm',
  'prompt-engineering',
  'ai-agents',
  'rag-and-embedding',
  'machine-learning',
  'deep-learning',
  'python',
  'programming-and-algorithms',
  'web-development',
  'backend-and-api',
  'frontend',
  'databases',
  'linux',
  'networking',
  'cybersecurity',
  'devops',
  'docker-and-kubernetes',
  'cloud-computing',
  'git-and-github',
  'software-architecture',
  'system-design',
  'data-science',
  'data-engineering',
  'mathematics-and-statistics',
  'technical-english',
  'problem-solving',
  'research-and-learning-skills',
  'productivity-and-time-management',
  'business-and-entrepreneurship',
  'financial-literacy',
  'communication-skills',
  'critical-thinking',
  'research-and-paper-reading',
];

function domainFixtures(): readonly DomainSummary[] {
  return DOMAINS.map((slug) => ({
    id: `dom_${slug}`,
    slug,
    teacher_agent_id: `agn_teacher-${slug}`,
  }));
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
}

/** A stub that answers every request with the same shaped body. */
function stubFetch(
  domainsStatus = 200,
  domains = domainFixtures(),
  enrollResponse: unknown =
    {
      state: { learner_id: 'lrn_1', snapshot_version: 1, domains: {} },
      plan: { units: [] },
      created: true,
    },
): void {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input) => {
      const url = String(input);
      if (url.includes('/v1/domains')) return json({ domains }, domainsStatus);
      if (url.includes('/enroll')) return json(enrollResponse, 200);
      if (url.includes('/v1/learners/lrn_1/state')) {
        return json({ state: { learner_id: 'lrn_1', snapshot_version: 1, domains: {} } }, 200);
      }
      return json({ error: { code: 'INTERNAL', message: 'something blew up' } }, 500);
    }),
  );
}

const USER = {
  token: 'ath_1',
  user: {
    user_id: 'usr_1',
    email: 'ada@novalearn.test',
    display_name: 'Ada Lovelace',
    status: 'active' as const,
    created_at: '2026-01-01T00:00:00.000Z',
  } as AuthUser,
  learnerProfiles: [{ learner_id: 'lrn_1', timezone: 'UTC', status: 'active' as const }] as readonly LearnerProfileSummary[],
};

beforeEach(() => {
  useAuthStore.getState().setSession(USER);
});

afterEach(() => {
  vi.unstubAllGlobals();
  useAuthStore.getState().clearSession();
});

describe('ExplorePage', () => {
  it('lists all 34 domains with their translated names and a 34-of-34 count', async () => {
    stubFetch(200);
    renderPage();

    await screen.findByText('34 of 34 domains');
    expect(screen.getAllByRole('heading', { level: 3 }).length).toBe(34);
    expect(screen.getByRole('heading', { level: 3, name: 'Ai' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Problem solving' })).toBeInTheDocument();
  });

  it('narrows the list by the translated name, case-insensitively and after trimming', async () => {
    stubFetch(200);
    renderPage();

    await screen.findByText('34 of 34 domains');
    const input = screen.getByRole('textbox', { name: 'Search domains' });

    await userEvent.setup().type(input, '  Problem ');
    expect(await screen.findByText('1 of 34 domains')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Problem solving' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 3, name: 'Ai' })).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 3, name: 'Programming and algorithms' })).not.toBeInTheDocument();
  });

  it('narrows the list in Persian as well', async () => {
    useLanguageStore.getState().setLanguage('fa');
    stubFetch(200);
    renderPage();

    await screen.findByText('34 از 34 حوزه');
    const input = screen.getByRole('textbox', { name: 'جست‌وجوی حوزه‌ها' });

    await userEvent.setup().type(input, 'علم داده');
    expect(await screen.findByText('1 از 34 حوزه')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'علم داده' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 3, name: 'مهندسی داده' })).not.toBeInTheDocument();
  });

  it('enrols through the card, POSTs the domain, and flips the card to Continue', async () => {
    const enrolledState = {
      state: {
        learner_id: 'lrn_1',
        snapshot_version: 2,
        domains: {
          python: {
            domain_slug: 'python',
            mastery_projection: 0.1,
            confidence_projection: 0.1,
            skills: {},
          },
        },
      },
    };
    let enrolled = false;
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: unknown, init?: RequestInit) => {
        const url = String(input);
        if (url.includes('/v1/domains')) return json({ domains: domainFixtures() }, 200);
        if (url.includes('/enroll')) {
          expect(init?.method).toBe('POST');
          expect(String(init?.body)).toContain('python');
          enrolled = true;
          return json(
            {
              state: enrolledState.state,
              plan: { units: [] },
              created: true,
            },
            200,
          );
        }
        if (url.includes('/v1/learners/lrn_1/state')) {
          return json(enrolled ? enrolledState : { state: { learner_id: 'lrn_1', snapshot_version: 1, domains: {} } }, 200);
        }
        return json({ error: { code: 'INTERNAL', message: 'something blew up' } }, 500);
      }),
    );
    renderPage();

    await screen.findByText('34 of 34 domains');
    const heading = screen.getByRole('heading', { level: 3, name: 'Python' });
    const card = heading.closest('div[class*="rounded-2xl"]') ?? heading.parentElement!;
    const enrolButton = within(card as HTMLElement).getByRole('button', { name: 'Start learning' });
    expect(enrolButton).toBeInTheDocument();

    await userEvent.setup().click(enrolButton);
    await waitFor(() =>
      expect(vi.mocked(fetch)).toHaveBeenCalledWith(
        expect.stringContaining('/enroll'),
        expect.objectContaining({ method: 'POST' }),
      ),
    );

    await waitFor(() => {
      expect(within(card as HTMLElement).getByRole('link', { name: 'Continue' })).toBeInTheDocument();
    });
    expect(within(card as HTMLElement).queryByRole('button', { name: 'Start learning' })).not.toBeInTheDocument();
  });

  it('shows an error banner with a retry when the catalogue request fails', async () => {
    stubFetch(500);
    renderPage();

    await screen.findByRole('alert');
    expect(screen.getByText('Could not load domains.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });
});