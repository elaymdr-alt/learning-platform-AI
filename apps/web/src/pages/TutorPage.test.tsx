import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { TutorPage } from './TutorPage.js';

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
}

function renderAt(path: string) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return render(
    <MemoryRouter initialEntries={[path]}>
      <QueryClientProvider client={client}>
        <TutorPage />
      </QueryClientProvider>
    </MemoryRouter>,
  );
}

function stub(): ReturnType<typeof vi.fn> {
  const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    if (url.includes('/academy/teacher?page=')) return json({ page: 'page:/app/tutor', turns: [] });
    if (url.endsWith('/academy/teacher')) return json({ text: 'چرا فکر می‌کنید؟', source: 'model', citations: [], course: null, lesson: null, persian: true, turns: [] });
    if (url.endsWith('/tutor/explain-back')) {
      void init;
      return json({ score: 0.7, strengths: ['تعریف درست'], gaps: ['مثال ندارد'], feedback: 'خوب است.', source: 'deterministic' });
    }
    return json({ state: { learner_id: 'lrn_1', snapshot_version: 1, domains: {} } });
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

describe('TutorPage', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('holds a Socratic conversation through the shared teacher endpoint', async () => {
    const fetchMock = stub();
    renderAt('/app/tutor');
    fireEvent.change(screen.getByLabelText('Type your question…'), { target: { value: 'What is a return?' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));

    expect(screen.getByText('What is a return?')).toBeInTheDocument();
    expect(await screen.findByText('چرا فکر می‌کنید؟')).toBeInTheDocument();
    // One endpoint for every surface: the tutor page is not a second implementation.
    expect(fetchMock.mock.calls.some(([u]) => String(u).endsWith('/academy/teacher'))).toBe(true);
    expect(fetchMock.mock.calls.some(([u]) => String(u).endsWith('/tutor/chat'))).toBe(false);
  });

  it('grades an explanation for the linked skill and labels an approximate grade', async () => {
    const fetchMock = stub();
    renderAt('/app/tutor?mode=explain&skill=skl_py-functions&label=Functions');
    expect(screen.getByLabelText('Topic')).toHaveValue('skl_py-functions');
    fireEvent.change(screen.getByLabelText(/Explain this topic/), {
      target: { value: 'A function takes inputs, does one job and returns a result.' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Grade my explanation' }));
    expect(await screen.findByText('Understanding: 70%')).toBeInTheDocument();
    expect(screen.getByText('Approximate grade (model offline)')).toBeInTheDocument();
    expect(screen.getByText('مثال ندارد')).toBeInTheDocument();
    const call = fetchMock.mock.calls.find(([u]) => String(u).endsWith('/explain-back'));
    expect(JSON.parse(String(call?.[1]?.body))).toMatchObject({ skill_id: 'skl_py-functions' });
  });
});
