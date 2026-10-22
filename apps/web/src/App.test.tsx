import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { App } from './App.js';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

/**
 * A brand-new learner: enrolled in nothing, with no evidence. Every dashboard
 * request answers 200 with an empty shape rather than failing, so the routing
 * assertions below are about routing and never about data.
 *
 * `mockImplementation` rather than `mockResolvedValue` on purpose: the dashboard
 * fires more than one request, and a single `Response` object shared across them
 * can only be read once — the second request would come back with no body.
 */
function stubEmptyLearner(): void {
  const fetchMock = vi
    .fn<typeof fetch>()
    .mockImplementation(async (input) =>
      String(input).endsWith('/academy/courses')
        ? jsonResponse({ courses: [], resume: null })
        : String(input).endsWith('/today')
        ? jsonResponse({ date: '2026-10-15', goal_minutes: 120, minutes_today: 0, streak_days: 0, enrolled: [], blocks: [] })
        : jsonResponse({ state: { domains: {} }, evidence: [] }),
    );
  vi.stubGlobal('fetch', fetchMock);
}

function renderApp(path: string) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  window.history.pushState({}, '', path);
  return render(
    <QueryClientProvider client={client}>
      <App />
    </QueryClientProvider>,
  );
}

describe('App routing (local single-user mode)', () => {
  // Pages are lazy-loaded; transform them once up front so a cold import under a loaded
  // machine cannot make a routing assertion time out.
  beforeAll(async () => {
    await Promise.all([import('./pages/DashboardPage.js'), import('./pages/ExplorePage.js'), import('./pages/TodayPage.js'), import('./pages/CoursesPage.js')]);
  }, 120_000);

  beforeEach(() => {
    stubEmptyLearner();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('lands the root visitor on Today (the mentor home) inside the app shell, with no sign-in', async () => {
    renderApp('/');
    expect(await screen.findByRole('heading', { level: 1, name: 'Today' }, { timeout: 10000 })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Primary' })).toBeInTheDocument();
  }, 30000);

  it('redirects /app/learning to the dashboard, since My Learning is the dashboard', async () => {
    renderApp('/app/learning');
    expect(await screen.findByRole('heading', { name: /my learning/i }, { timeout: 10000 })).toBeInTheDocument();
  });

  it('shows the Explore catalogue for the explore route', async () => {
    renderApp('/app/explore');
    expect(await screen.findByRole('heading', { level: 1, name: 'Explore' }, { timeout: 10000 })).toBeInTheDocument();
  });

  it('no longer has a login page: /login falls back to Today', async () => {
    renderApp('/login');
    expect(await screen.findByRole('heading', { level: 1, name: 'Today' }, { timeout: 10000 })).toBeInTheDocument();
  });
});
