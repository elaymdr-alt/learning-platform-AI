import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useTeacherStore } from '../lib/teacher.js';
import { TeacherChat } from './TeacherChat.js';

function json(body: unknown): Response {
  return new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } });
}

const ANSWER = {
  text: 'حافظه بافت را نگه می‌دارد.',
  source: 'model',
  citations: [{ n: 1, title: 'Memory', url: 'https://example.test/memory' }],
  course: 'ai-agents',
  lesson: 'ai-agents-c1-l1',
  persian: true,
  turns: [],
};

function stub(answer: Record<string, unknown> = {}): ReturnType<typeof vi.fn> {
  const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input);
    if (url.includes('/academy/teacher?page=')) return json({ page: 'lesson:ai-agents-c1-l1', turns: [] });
    if (url.endsWith('/academy/teacher/reset')) return json({ page: 'lesson:ai-agents-c1-l1', turns: [] });
    return json({ ...ANSWER, ...answer });
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

function renderChat(initialQuestion: string | null = null) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <TeacherChat
        context={{ route: '/app/lesson/ai-agents-c1-l1', lesson_id: 'ai-agents-c1-l1', lesson_title: 'عامل چیست', course_id: 'ai-agents' }}
        initialQuestion={initialQuestion}
      />
    </QueryClientProvider>,
  );
}

describe('TeacherChat', () => {
  beforeEach(() => {
    useTeacherStore.setState({ open: false, base: { route: '/' }, detail: {} });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('sends the question together with the page context', async () => {
    const fetchMock = stub();
    renderChat();

    fireEvent.change(screen.getByLabelText('Type your question…'), { target: { value: 'اینو ساده‌تر بگو' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));

    expect(await screen.findByText('حافظه بافت را نگه می‌دارد.')).toBeInTheDocument();
    const call = fetchMock.mock.calls.find(([u]) => String(u).endsWith('/academy/teacher'));
    const body = JSON.parse(String(call?.[1]?.body)) as { question: string; context: { lesson_id?: string; lesson_title?: string }; page: string };
    expect(body.question).toBe('اینو ساده‌تر بگو');
    expect(body.context).toMatchObject({ lesson_id: 'ai-agents-c1-l1', lesson_title: 'عامل چیست' });
    expect(body.page).toBe('lesson:ai-agents-c1-l1');
  });

  it('renders citations as links to the source urls', async () => {
    stub();
    renderChat();
    fireEvent.change(screen.getByLabelText('Type your question…'), { target: { value: 'حافظه چیست؟' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));

    const link = await screen.findByRole('link', { name: /Memory/ });
    expect(link).toHaveAttribute('href', 'https://example.test/memory');
  });

  it('labels a deterministic answer as standard instead of pretending it came from the model', async () => {
    stub({ source: 'deterministic' });
    renderChat();
    fireEvent.change(screen.getByLabelText('Type your question…'), { target: { value: 'حافظه چیست؟' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));

    expect(await screen.findByText(/Answered from the lesson/)).toBeInTheDocument();
  });

  it('says no Persian answer was produced instead of showing English', async () => {
    stub({ persian: false, text: 'پاسخ فارسی آماده نشد. یک بار دیگر بپرسید.' });
    renderChat();
    fireEvent.change(screen.getByLabelText('Type your question…'), { target: { value: 'حافظه چیست؟' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));

    expect(await screen.findByText('No Persian answer was produced — ask again.')).toBeInTheDocument();
  });

  it('sends the ready-made question once, and a quick chip carries the lesson name', async () => {
    const fetchMock = stub();
    renderChat('این درس را توضیح بده');

    await waitFor(() => expect(fetchMock.mock.calls.some(([u]) => String(u).endsWith('/academy/teacher'))).toBe(true));

    fireEvent.click(screen.getByRole('button', { name: 'Explain “عامل چیست” more simply' }));
    await waitFor(() => {
      const bodies = fetchMock.mock.calls.filter(([u]) => String(u).endsWith('/academy/teacher')).map(([, init]) => JSON.parse(String(init?.body)) as { question: string });
      expect(bodies.at(-1)?.question).toBe('Explain “عامل چیست” more simply');
    });
  });

  it('starts a new conversation by clearing it on the server', async () => {
    const fetchMock = stub();
    renderChat();
    fireEvent.change(screen.getByLabelText('Type your question…'), { target: { value: 'حافظه چیست؟' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));
    await screen.findByText('حافظه بافت را نگه می‌دارد.');

    fireEvent.click(screen.getByRole('button', { name: 'New conversation' }));

    await waitFor(() => expect(fetchMock.mock.calls.some(([u]) => String(u).endsWith('/academy/teacher/reset'))).toBe(true));
    expect(screen.queryByText('حافظه بافت را نگه می‌دارد.')).not.toBeInTheDocument();
  });
});
