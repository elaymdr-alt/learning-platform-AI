import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { PlacementPage } from './PlacementPage.js';
import { useLanguageStore } from '../lib/i18n/index.js';

const item = (id: string, prompt: string) => ({ item_id: id, skill_id: 'python-c4', lesson_id: 'python-c4-l1', prompt, options: ['alpha', 'beta', 'gamma', 'delta'] });
const result = (over: Record<string, unknown> = {}) => ({
  skills: [
    { skill_id: 'python-c1', chapter_index: 1, verdict: 'inferred_known', p_known: 0.9, items: 0 },
    { skill_id: 'python-c2', chapter_index: 2, verdict: 'known', p_known: 0.95, items: 3 },
    { skill_id: 'python-c3', chapter_index: 3, verdict: 'unknown', p_known: 0.05, items: 2 },
  ],
  finished: false,
  items_asked: 0,
  start_chapter: 3,
  ...over,
});
const START = { session_id: 'placement-1', course_id: 'python', item: item('python-c4-l1#0', 'First question?'), result: result() };
const ANSWER = { correct: true, answer_index: 1, why: 'Because beta.', session_id: 'placement-1', course_id: 'python', item: item('python-c4-l1#1', 'Second question?'), result: result({ items_asked: 1 }) };
const LAST = { ...ANSWER, correct: false, item: null, result: result({ finished: true, items_asked: 7 }) };

const json = (body: unknown): Response => new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } });

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <MemoryRouter initialEntries={['/app/placement/python']}>
      <QueryClientProvider client={client}>
        <Routes>
          <Route path="/app/placement/:course" element={<PlacementPage />} />
        </Routes>
      </QueryClientProvider>
    </MemoryRouter>,
  );
}

describe('PlacementPage', () => {
  beforeEach(() => useLanguageStore.setState({ language: 'en' }));
  afterEach(() => vi.unstubAllGlobals());

  it('asks a question, sends the choice with the confidence tick, shows feedback and moves on', async () => {
    const bodies: unknown[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string, init?: RequestInit) => {
        if (String(url).endsWith('/placement/start')) return json(START);
        bodies.push(JSON.parse(String(init?.body)));
        return json(ANSWER);
      }),
    );
    renderPage();
    expect(await screen.findByText('First question?')).toBeInTheDocument();
    await userEvent.click(screen.getByLabelText("I'm not sure"));
    await userEvent.click(screen.getByRole('button', { name: 'gamma' }));
    expect(await screen.findByText(/Because beta\./)).toBeInTheDocument();
    expect(screen.getByText(/Not quite|Correct/)).toBeInTheDocument();
    expect(bodies).toEqual([{ session_id: 'placement-1', item_id: 'python-c4-l1#0', choice: 2, sure: false }]);
    await userEvent.click(screen.getByRole('button', { name: 'Next question' }));
    expect(await screen.findByText('Second question?')).toBeInTheDocument();
    // The tick resets for the new question.
    expect(screen.getByLabelText("I'm not sure")).not.toBeChecked();
  });

  it('shows the verdict of every chapter and where to start when the test ends', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) => json(String(url).endsWith('/placement/start') ? { ...START, item: item('python-c4-l1#0', 'Only question?') } : LAST)),
    );
    renderPage();
    await userEvent.click(await screen.findByRole('button', { name: 'alpha' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Next question' }));
    expect(await screen.findByRole('heading', { name: 'Your result' })).toBeInTheDocument();
    expect(screen.getByText('Start from chapter 3.')).toBeInTheDocument();
    expect(screen.getByText('You know it')).toBeInTheDocument();
    expect(screen.getByText('Probably known (not tested)')).toBeInTheDocument();
    expect(screen.getByText('To learn')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: "See today's plan" })).toHaveAttribute('href', '/app/today');
  });

  it('says the whole course is known when there is nothing to start', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) => json(String(url).endsWith('/placement/start') ? { ...START, item: null, result: result({ finished: true, start_chapter: null, items_asked: 9 }) } : LAST)),
    );
    renderPage();
    expect(await screen.findByText('You already know this whole course.')).toBeInTheDocument();
  });

  it('shows an error when the test cannot start', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ error: { code: 'X', message: 'x' } }), { status: 500, headers: { 'content-type': 'application/json' } })));
    renderPage();
    expect(await screen.findByText('The test could not continue. Try again.')).toBeInTheDocument();
  });

  it('renders in Persian', async () => {
    useLanguageStore.setState({ language: 'fa' });
    vi.stubGlobal('fetch', vi.fn(async () => json(START)));
    renderPage();
    expect(await screen.findByRole('heading', { name: 'آزمون تعیین سطح' })).toBeInTheDocument();
    expect(screen.getByLabelText('مطمئن نیستم')).toBeInTheDocument();
  });
});
