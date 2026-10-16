import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { DeepPage } from './DeepPage.js';

const Q = { prompt: 'کدام بهتر است؟', options: ['الف', 'ب', 'ج', 'د'] };
const LESSON = {
  skill_id: 'skl_x',
  label: 'Prompt anatomy',
  available: true,
  pro: { hook: 'h', title: 'راز پرامپت حرفه‌ای', explanation: 'توضیح عمیق', techniques: ['تکنیک ۱'], example: 'مثال', pitfalls: ['اشتباه ۱'], questions: [Q] },
  master: { hook: 'قالب خودت را بساز؟', title: 'قالب شخصی', goal: 'هدف', steps: ['گام ۱'], template: 'TEMPLATE', questions: [Q] },
  next: { skill_id: 'skl_y', label: 'Clarity', domain_slug: 'prompt-engineering', hook: 'بعدی را ببین؟' },
};

function json(body: unknown): Response {
  return new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } });
}

function renderAt(path: string) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return render(
    <MemoryRouter initialEntries={[path]}>
      <QueryClientProvider client={client}>
        <Routes>
          <Route path="/app/deep/:skill" element={<DeepPage />} />
        </Routes>
      </QueryClientProvider>
    </MemoryRouter>,
  );
}

describe('DeepPage', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('teaches the professional layer, scores a choice on the server and hooks into mastery', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) =>
        String(input).endsWith('/answer') ? json({ correct: true, answer_index: 1, why: 'چون دقیق‌تر است' }) : json(LESSON),
      ),
    );
    renderAt('/app/deep/skl_x');
    expect(await screen.findByRole('heading', { name: 'راز پرامپت حرفه‌ای' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'ب' }));
    expect(await screen.findByText('چون دقیق‌تر است')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Build my own version' })).toHaveAttribute('href', '/app/deep/skl_x?layer=master');
  });

  it('shows the mastery template and hooks into the next lesson', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json(LESSON)));
    renderAt('/app/deep/skl_x?layer=master');
    expect(await screen.findByText('TEMPLATE')).toBeInTheDocument();
    expect(screen.getByText('بعدی را ببین؟')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go deeper: Clarity' })).toHaveAttribute('href', '/app/deep/skl_y');
  });
});
