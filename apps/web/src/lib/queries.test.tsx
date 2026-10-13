import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from './api-client.js';
import { useDomainsQuery } from './queries.js';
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
