import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { LearningPathPage } from './LearningPathPage.js';
import { useLanguageStore } from '../lib/i18n/index.js';

const PATH = {
  stages: [
    {
      id: 'start',
      title: 'Start',
      goal: 'You write a small program and keep it in Git.',
      courses: [
        { id: 'programming-foundations', role: 'core', why: 'Logic first.' },
        { id: 'git', role: 'core', why: 'Versioning.' },
      ],
    },
    {
      id: 'python',
      title: 'Python',
      goal: 'You know the main language of the path.',
      skip_if: 'you already know Python.',
      courses: [{ id: 'python', role: 'core', why: 'Backend and AI.' }],
    },
    {
      id: 'depth',
      title: 'Depth',
      goal: 'Only optional courses here.',
      courses: [{ id: 'deep-rl', role: 'optional', why: 'Reinforcement learning.' }],
    },
  ],
};
const course = (id: string, title: string, lessons: number, completed: number, ready = true) => ({ id, title, summary: '', ready, chapters: 1, lessons, completed, labs: 0, labs_solved: 0, minutes: 60 });
const COURSES = {
  courses: [course('programming-foundations', 'Programming foundations', 24, 24), course('git', 'Git', 10, 4), course('python', 'Python', 20, 0), course('deep-rl', 'Deep RL', 33, 0, false)],
  resume: null,
};
const json = (body: unknown): Response => new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } });

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <MemoryRouter>
      <QueryClientProvider client={client}>
        <LearningPathPage />
      </QueryClientProvider>
    </MemoryRouter>,
  );
}

describe('LearningPathPage', () => {
  beforeEach(() => useLanguageStore.setState({ language: 'en' }));
  afterEach(() => vi.unstubAllGlobals());

  it('lists the stages in order, marks the one to work on, and shows progress per course', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url: string) => json(String(url).endsWith('/path') ? PATH : COURSES)));
    renderPage();
    expect(await screen.findByRole('heading', { name: 'Start' })).toBeInTheDocument();
    const stages = screen.getAllByRole('listitem').filter((li) => li.querySelector('h2') !== null);
    expect(stages.map((li) => li.querySelector('h2')?.textContent)).toEqual(['Start', 'Python', 'Depth']);
    // Git is not finished, so stage 1 is "here" and stage 2 is not.
    expect(within(stages[0] as HTMLElement).getByText('You are here')).toBeInTheDocument();
    expect(within(stages[1] as HTMLElement).queryByText('You are here')).toBeNull();
    expect(screen.getByText('4 of 10 lessons')).toBeInTheDocument();
    expect(screen.getByText('Skip: you already know Python.')).toBeInTheDocument();
    const bars = screen.getAllByRole('progressbar').map((b) => b.getAttribute('aria-valuenow'));
    expect(bars).toEqual(['100', '40', '0']);
  });

  it('links a ready course to its syllabus and marks a course that is not built yet', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url: string) => json(String(url).endsWith('/path') ? PATH : COURSES)));
    renderPage();
    const link = await screen.findByRole('link', { name: 'Open the course: Git' });
    expect(link).toHaveAttribute('href', '/app/courses/git');
    expect(screen.queryByRole('link', { name: /Deep RL/ })).toBeNull();
    expect(screen.getByText('Soon')).toBeInTheDocument();
  });

  it('marks a finished stage and moves "here" to the next one', async () => {
    const done = { ...COURSES, courses: COURSES.courses.map((c) => (c.id === 'git' ? { ...c, completed: 10 } : c)) };
    vi.stubGlobal('fetch', vi.fn(async (url: string) => json(String(url).endsWith('/path') ? PATH : done)));
    renderPage();
    await screen.findByRole('heading', { name: 'Start' });
    const stages = screen.getAllByRole('listitem').filter((li) => li.querySelector('h2') !== null);
    expect(within(stages[0] as HTMLElement).getByText('Done')).toBeInTheDocument();
    expect(within(stages[1] as HTMLElement).getByText('You are here')).toBeInTheDocument();
  });
});
