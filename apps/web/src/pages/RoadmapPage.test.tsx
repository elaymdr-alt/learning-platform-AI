import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { RoadmapPage } from './RoadmapPage.js';
import { useLanguageStore } from '../lib/i18n/index.js';

const PLAN = {
  profile: { goal: 'software-engineer', track_weights: { foundations: 1, frontend: 0, backend: 1, ai: 1, mobile: 0.8 }, minutes_per_day: 90 },
  plan: [],
  planned_minutes: 0,
  roadmap: {
    courses: [
      { course_id: 'programming-foundations', skills: 8, done: 8, remaining_minutes: 0, next_skill: null },
      { course_id: 'python', skills: 8, done: 2, remaining_minutes: 300, next_skill: 'python-c3' },
    ],
    order: ['programming-foundations', 'python'],
    remaining_minutes: 300,
    days_left: 4,
  },
};
const COURSES = {
  courses: [
    { id: 'programming-foundations', title: 'Programming foundations', summary: '', ready: true, chapters: 8, lessons: 24, completed: 24, labs: 5, labs_passed: 5 },
    { id: 'python', title: 'Python', summary: '', ready: true, chapters: 8, lessons: 24, completed: 6, labs: 5, labs_passed: 0 },
  ],
  resume: null,
};

const json = (body: unknown): Response => new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } });

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <MemoryRouter>
      <QueryClientProvider client={client}>
        <RoadmapPage />
      </QueryClientProvider>
    </MemoryRouter>,
  );
}

describe('RoadmapPage', () => {
  beforeEach(() => useLanguageStore.setState({ language: 'en' }));
  afterEach(() => vi.unstubAllGlobals());

  it('shows the courses in order with progress, the days left and a placement test link per course', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url: string) => json(String(url).endsWith('/plan') ? PLAN : COURSES)));
    renderPage();
    expect(await screen.findByText('1. Programming foundations')).toBeInTheDocument();
    expect(screen.getByText('2. Python')).toBeInTheDocument();
    expect(screen.getByText('About 4 study days left at 90 minutes a day.')).toBeInTheDocument();
    expect(screen.getByText('2 of 8 chapters')).toBeInTheDocument();
    const bars = screen.getAllByRole('progressbar').map((b) => b.getAttribute('aria-valuenow'));
    expect(bars).toEqual(['100', '25']);
    const placement = screen.getAllByRole('link', { name: 'Placement test' }).map((a) => a.getAttribute('href'));
    expect(placement).toEqual(['/app/placement/programming-foundations', '/app/placement/python']);
  });

  it('saves a track toggle and a pace through the profile endpoint', async () => {
    const calls: { url: string; init?: RequestInit }[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string, init?: RequestInit) => {
        calls.push({ url: String(url), init });
        return json(String(url).endsWith('/plan') ? PLAN : String(url).endsWith('/profile') ? PLAN.profile : COURSES);
      }),
    );
    renderPage();
    const frontend = await screen.findByRole('button', { name: 'Frontend' });
    expect(frontend).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(frontend);
    await userEvent.click(screen.getByRole('button', { name: '120' }));
    await waitFor(() => expect(calls.filter((c) => c.url.endsWith('/profile')).length).toBe(2));
    const bodies = calls.filter((c) => c.init?.method === 'PUT').map((c) => JSON.parse(String(c.init?.body)));
    expect(bodies).toEqual([{ track_weights: { frontend: 1 } }, { minutes_per_day: 120 }]);
  });

  it('says when the whole road is done, and renders in Persian', async () => {
    useLanguageStore.setState({ language: 'fa' });
    vi.stubGlobal('fetch', vi.fn(async (url: string) => json(String(url).endsWith('/plan') ? { ...PLAN, roadmap: { ...PLAN.roadmap, days_left: null } } : COURSES)));
    renderPage();
    expect(await screen.findByRole('heading', { name: 'مسیر تو' })).toBeInTheDocument();
    expect(screen.getByText('همه‌ی این مسیر را تمام کردی.')).toBeInTheDocument();
  });
});
