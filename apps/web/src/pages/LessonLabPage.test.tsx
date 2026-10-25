import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { LessonLabPage } from './LessonLabPage.js';

const VIEW = {
  lesson_id: 'l1',
  status: 'active',
  intro: 'امروز یک تگ می‌نویسیم.',
  worked_example: { title: 'پاراگراف', body: 'تگ p یک بند می‌سازد.', code: { language: 'html', code: '<p>سلام</p>' } },
  task: { id: 'main', kind: 'short-answer', prompt: 'تگ بند را بنویس.', language: null, starter: null, items: null, hints: ['با p شروع می‌شود'] },
  attempt: 0,
  max_attempts: 2,
  failed_tasks: 0,
  last_verdict: null,
  solution: null,
  review_hint: null,
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
}

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return render(
    <MemoryRouter initialEntries={['/app/practice/lesson/l1']}>
      <QueryClientProvider client={client}>
        <Routes>
          <Route path="/app/practice/lesson/:lessonId" element={<LessonLabPage />} />
        </Routes>
      </QueryClientProvider>
    </MemoryRouter>,
  );
}

describe('LessonLabPage', () => {
  beforeEach(() => {
    localStorage.clear();
  });
  afterEach(() => vi.restoreAllMocks());

  it('shows the intro, the worked example and the task', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(json(VIEW));
    renderPage();
    expect(await screen.findByText('امروز یک تگ می‌نویسیم.')).toBeTruthy();
    expect(screen.getByText('تگ p یک بند می‌سازد.')).toBeTruthy();
    expect(screen.getByText('تگ بند را بنویس.')).toBeTruthy();
  });

  it('submits the answer and shows the judge notice when the model is unavailable', async () => {
    const verdict = { understood: false, score: 0, strengths: [], gaps: [], feedback: 'ناموفق', hint: '', source: 'deterministic', notice: 'داور هوشمند الان در دسترس نیست' };
    const spy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) =>
      String(input).endsWith('/submit') ? json({ ...VIEW, attempt: 1, last_verdict: verdict }) : json(VIEW),
    );
    renderPage();
    const box = await screen.findByLabelText('Your answer');
    fireEvent.change(box, { target: { value: 'div' } });
    fireEvent.click(screen.getByRole('button', { name: 'Check my answer' }));
    expect(await screen.findByText('داور هوشمند الان در دسترس نیست')).toBeTruthy();
    await waitFor(() => expect(spy.mock.calls.some(([url]) => String(url).endsWith('/submit'))).toBe(true));
  });

  it('shows the solution and a restart button when the lab asks for a review', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(json({ ...VIEW, status: 'review_lesson', solution: '<p>', review_hint: 'درس را دوباره بخوان' }));
    renderPage();
    expect(await screen.findByText('درس را دوباره بخوان')).toBeTruthy();
    expect(screen.getByText('<p>')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Start again' })).toBeTruthy();
  });

  it('says there is no lab when the server answers 404', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(json({ error: { code: 'NOT_FOUND', message: 'x', retryable: false } }, 404));
    renderPage();
    expect(await screen.findByText('This lesson has no lab yet.')).toBeTruthy();
  });
});
