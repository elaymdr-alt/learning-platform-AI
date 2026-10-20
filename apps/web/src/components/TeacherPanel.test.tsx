import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useTeacherStore } from '../lib/teacher.js';
import { TeacherPanel } from './TeacherPanel.js';

function json(body: unknown): Response {
  return new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } });
}

function renderPanel() {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('/academy/teacher?page=')) return json({ page: 'page:/app/today', turns: [] });
      return json({ text: 'پاسخ', source: 'model', citations: [], course: null, lesson: null, persian: true, turns: [] });
    }),
  );
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <TeacherPanel />
    </QueryClientProvider>,
  );
}

describe('TeacherPanel', () => {
  beforeEach(() => {
    useTeacherStore.setState({ open: false, base: { route: '/app/today' }, detail: {} });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('exposes a labelled, keyboard-reachable button that reports its state', () => {
    renderPanel();
    const button = screen.getByRole('button', { name: 'Ask the teacher' });
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(button).toHaveAttribute('aria-controls', 'teacher-panel');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('opens the panel on click and focuses its heading', async () => {
    renderPanel();
    fireEvent.click(screen.getByRole('button', { name: 'Ask the teacher' }));

    const dialog = screen.getByRole('dialog', { name: 'The teacher' });
    expect(dialog).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('heading', { name: 'The teacher' })).toHaveFocus());
  });

  it('closes on Escape', () => {
    renderPanel();
    fireEvent.click(screen.getByRole('button', { name: 'Ask the teacher' }));
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ask the teacher' })).toHaveAttribute('aria-expanded', 'false');
  });

  it('names the lesson when a page has published one', () => {
    useTeacherStore.setState({ open: true, base: { route: '/app/lesson/ai-agents-c1-l1', lesson_id: 'ai-agents-c1-l1' }, detail: { lesson_title: 'عامل چیست' } });
    renderPanel();
    expect(screen.getByText('About: عامل چیست')).toBeInTheDocument();
  });
});
