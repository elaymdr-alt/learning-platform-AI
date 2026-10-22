import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { CoachPage } from './CoachPage.js';
import { useLanguageStore } from '../lib/i18n/index.js';

const REPORT = {
  generated_at: '2026-10-15T10:00:00.000Z',
  study: {
    goal_minutes_week: 840,
    week_minutes: 300,
    week: Array.from({ length: 7 }, (_, i) => ({ date: `2026-10-0${i + 1}`, minutes: i * 10 })),
    streak_days: 2,
  },
  practice: { total: 16, solved: 4, first_try: 2, attempts: 9 },
  explain: { count: 3, recent_average: 0.62 },
  domains: [{ domain_slug: 'python', name: 'پایتون', mastery: 0.4, confidence: 0.3, level: 'پایه' }],
  weak_skills: [{ skill_id: 'skl_py-loops', label: 'Loops', domain_slug: 'python', mastery: 0.2 }],
  reviews_due: 3,
  recommendations: ['امروز اول مرور کنید.'],
  videos: [{ title: 'آموزش پایتون Loops', url: 'https://www.youtube.com/results?search_query=x', reason: 'برای تقویت' }],
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
}

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <CoachPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('CoachPage', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('lays out the assessor report', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json(REPORT)));
    renderPage();
    expect(await screen.findByText('امروز اول مرور کنید.')).toBeInTheDocument();
    expect(screen.getByText('4 of 16 solved, 2 on the first try')).toBeInTheDocument();
    expect(screen.getByText('3 done, recent average 62%')).toBeInTheDocument();
    expect(screen.getByRole('progressbar', { name: 'پایتون' })).toHaveAttribute('aria-valuenow', '40');
    expect(screen.getByRole('link', { name: 'آموزش پایتون Loops' })).toHaveAttribute('target', '_blank');
  });

  it('renders in Persian', async () => {
    useLanguageStore.setState({ language: 'fa' });
    vi.stubGlobal('fetch', vi.fn(async () => json(REPORT)));
    renderPage();
    expect(await screen.findByRole('heading', { name: 'ارزیاب' })).toBeInTheDocument();
    expect(screen.getByText('3 مرور سررسید')).toBeInTheDocument();
  });

  it('offers a retry on failure', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json({}, 500)));
    renderPage();
    expect(await screen.findByText('Could not load the report.')).toBeInTheDocument();
  });

  it('summarises the figures in one sentence instead of making the learner read them', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json(REPORT)));
    renderPage();
    const summary = await screen.findByText(/This week you studied 300 of 840 minutes/);
    expect(summary).toHaveTextContent('3 reviews are overdue');
    expect(summary).toHaveTextContent('Your weakest skill is «Loops» at 20%');
    expect(summary).toHaveTextContent('Do only the first recommendation below today');
  });

  it('turns a weak skill into the way into its lesson', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json(REPORT)));
    renderPage();
    // Anchored: the YouTube suggestion for the same skill also contains "Loops".
    const link = await screen.findByRole('link', { name: /^Loops/ });
    expect(link).toHaveAttribute('href', '/app/learn/python');
  });
});
