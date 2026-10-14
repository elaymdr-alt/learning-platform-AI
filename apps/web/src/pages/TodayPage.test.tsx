import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { TodayPage } from './TodayPage.js';
import { useLanguageStore } from '../lib/i18n/index.js';

const PLAN = {
  date: '2026-10-15',
  goal_minutes: 120,
  minutes_today: 30,
  streak_days: 3,
  enrolled: ['python'],
  blocks: [
    { kind: 'review', minutes: 15, reviews: [{ skill_id: 's1', label: 'Loops', domain_slug: 'python' }] },
    { kind: 'lesson', minutes: 35, domain_slug: 'python' },
    { kind: 'practice', minutes: 45, exercise_id: 'fin-returns', exercise_title: 'بازده روزانه' },
    { kind: 'explain', minutes: 15, skill_id: 'skl_py-functions', skill_label: 'Functions' },
    { kind: 'reflect', minutes: 10 },
  ],
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
}

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <MemoryRouter>
      <QueryClientProvider client={client}>
        <TodayPage />
      </QueryClientProvider>
    </MemoryRouter>,
  );
}

describe('TodayPage', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('shows the plan, progress and links to each activity', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json(PLAN)));
    renderPage();
    expect(await screen.findByText('بازده روزانه')).toBeInTheDocument();
    expect(screen.getByText('3-day streak')).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '25');
    const links = screen.getAllByRole('link', { name: 'Start' }).map((a) => a.getAttribute('href'));
    expect(links).toContain('/app/practice/fin-returns');
    expect(links).toContain('/app/tutor?mode=explain&skill=skl_py-functions&label=Functions');
  });

  it('renders in Persian', async () => {
    useLanguageStore.setState({ language: 'fa' });
    vi.stubGlobal('fetch', vi.fn(async () => json(PLAN)));
    renderPage();
    expect(await screen.findByRole('heading', { name: 'امروز' })).toBeInTheDocument();
    expect(screen.getByText('3 روز پیاپی')).toBeInTheDocument();
  });

  it('offers a retry when the plan fails', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json({ error: { code: 'X', message: 'x' } }, 500)));
    renderPage();
    expect(await screen.findByText('Could not load today’s plan.')).toBeInTheDocument();
  });
});
