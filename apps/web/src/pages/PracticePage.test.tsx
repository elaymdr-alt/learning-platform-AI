import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ExercisePage } from './ExercisePage.js';
import { PracticePage } from './PracticePage.js';

const EXERCISE = {
  id: 'fin-returns',
  track: 'finance',
  level: 1,
  skill_id: 'skl_py-loops',
  domain_slug: 'python',
  title: 'بازده روزانه',
  description: 'یک تابع بنویسید.',
  concept: 'بازده واحد تحلیل است.',
  starter: 'def daily_returns(prices):\n    pass\n',
  tests: [{ name: 'محاسبه', code: 'assert True' }],
  hints: ['راهنمای اول'],
  solved: false,
  attempted: false,
  solution: null,
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
}

function renderAt(path: string) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return render(
    <MemoryRouter initialEntries={[path]}>
      <QueryClientProvider client={client}>
        <Routes>
          <Route path="/app/practice" element={<PracticePage />} />
          <Route path="/app/practice/:id" element={<ExercisePage />} />
        </Routes>
      </QueryClientProvider>
    </MemoryRouter>,
  );
}

describe('PracticePage and ExercisePage', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.unstubAllGlobals());

  it('lists exercises by track', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json({ exercises: [EXERCISE] })));
    renderAt('/app/practice');
    expect(await screen.findByRole('link', { name: /بازده روزانه/ })).toHaveAttribute('href', '/app/practice/fin-returns');
    expect(screen.getByRole('heading', { name: 'Python for finance and trading' })).toBeInTheDocument();
  });

  it('runs the code, shows results, reveals hints and then the solution', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      if (String(input).endsWith('/run')) {
        return json({
          passed: false,
          results: [{ name: 'محاسبه', passed: false, error: 'AssertionError' }],
          compile_error: null,
          stdout: '',
          timed_out: false,
          solution: 'def daily_returns(prices):\n    return []\n',
          evidence_recorded: true,
        });
      }
      return json({ exercises: [EXERCISE] });
    });
    vi.stubGlobal('fetch', fetchMock);
    renderAt('/app/practice/fin-returns');

    expect(await screen.findByLabelText('Your code')).toHaveValue(EXERCISE.starter);
    fireEvent.click(screen.getByRole('button', { name: 'Show a hint' }));
    expect(screen.getByText('راهنمای اول')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Run tests' }));
    expect(await screen.findByText('0 of 1 tests passed.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Reference solution' }));
    expect(screen.getByText(/return \[\]/)).toBeInTheDocument();
  });

  it('says so for an unknown exercise', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json({ exercises: [EXERCISE] })));
    renderAt('/app/practice/nope');
    expect(await screen.findByText('Exercise not found.')).toBeInTheDocument();
  });
});
