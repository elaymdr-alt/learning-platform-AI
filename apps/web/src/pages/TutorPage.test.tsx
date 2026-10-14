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
    if (url.endsWith('/tutor/chat')) return json({ text: 'چرا فکر می‌کنید؟', source: 'model' });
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

  it('holds a Socratic conversation', async () => {
    stub();
    renderAt('/app/tutor');
    fireEvent.change(screen.getByLabelText('Ask anything, or say where you are stuck'), { target: { value: 'What is a return?' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(screen.getByText('What is a return?')).toBeInTheDocument();
    expect(await screen.findByText('چرا فکر می‌کنید؟')).toBeInTheDocument();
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
