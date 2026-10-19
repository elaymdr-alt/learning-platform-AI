import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { AcademyLessonPage } from './AcademyLessonPage.js';
import { CoursesPage } from './CoursesPage.js';
import { SyllabusPage } from './SyllabusPage.js';

const LESSON = {
  id: 'ai-agents-c1-l1',
  course: 'ai-agents',
  title: 'عامل هوشمند چیست',
  objective: 'تعریف عامل',
  minutes: 12,
  completed: false,
  sections: [{ heading: 'مقدمه', paragraphs: ['عامل یک مدل زبانی است که ابزار دارد.'], code: { language: 'python', code: 'agent.run()' } }],
  key_points: ['عامل ابزار دارد'],
  pitfalls: ['حلقه‌ی بی‌پایان'],
  pro_tip: 'همیشه سقف تکرار بگذار',
  sources: [{ title: 'Intro', url: 'https://github.com/x/y' }],
  quiz: [{ prompt: 'کدام درست است؟', options: ['الف', 'ب', 'ج', 'د'] }],
  labs: [{ id: 'lab-ai-agents-2', title: 'آزمایشگاه: حلقه‌ی عامل', solved: false }],
  next: { id: 'ai-agents-c1-l2', title: 'ابزارها' },
  prev: null,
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
          <Route path="/app/courses" element={<CoursesPage />} />
          <Route path="/app/courses/:id" element={<SyllabusPage />} />
          <Route path="/app/lesson/:id" element={<AcademyLessonPage />} />
        </Routes>
      </QueryClientProvider>
    </MemoryRouter>,
  );
}

describe('academy pages', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('lists ready and upcoming courses', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        json({
          resume: null,
          courses: [
            { id: 'ai-agents', title: 'AI Agent', summary: 's', ready: true, chapters: 9, lessons: 40, completed: 10, labs: 4, labs_solved: 1, minutes: 600 },
            { id: 'python', title: 'Python', summary: 's', ready: false, chapters: 0, lessons: 0, completed: 0, labs: 0, labs_solved: 0, minutes: 0 },
          ],
        }),
      ),
    );
    renderAt('/app/courses');
    expect(await screen.findByRole('link', { name: /AI Agent/ })).toHaveAttribute('href', '/app/courses/ai-agents');
    expect(screen.getByText('Coming soon')).toBeInTheDocument();
    expect(screen.getByRole('progressbar', { name: 'AI Agent' })).toHaveAttribute('aria-valuenow', '25');
    expect(screen.getByText(/1 of 4 labs passed/)).toBeInTheDocument();
  });

  it('shows a full syllabus with chapters and lessons', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        json({
          id: 'ai-agents',
          title: 'AI Agent',
          summary: 's',
          chapters: [{ id: 'c1', title: 'مبانی', summary: 'x', lessons: [{ id: 'l1', title: 'عامل چیست', objective: 'o', minutes: 12, completed: true }, { id: 'l2', title: 'ابزارها', objective: 'o', minutes: 10, completed: false }] }],
        }),
      ),
    );
    renderAt('/app/courses/ai-agents');
    expect(await screen.findByText('Chapter 1: مبانی')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Continue' })).toHaveAttribute('href', '/app/lesson/l2');
  });

  it('teaches first, then quizzes, scored on the server', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => (String(input).endsWith('/quiz') ? json({ correct: false, answer_index: 2, why: 'چون ج درست است' }) : json(LESSON))),
    );
    renderAt('/app/lesson/ai-agents-c1-l1');
    expect(await screen.findByText('عامل یک مدل زبانی است که ابزار دارد.')).toBeInTheDocument();
    expect(screen.getByText('agent.run()')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'الف' }));
    expect(await screen.findByText('چون ج درست است')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Next: ابزارها' })).toHaveAttribute('href', '/app/lesson/ai-agents-c1-l2');
    // The lesson points at its own labs and at the teacher, instead of owning a second chat box.
    expect(screen.getByRole('link', { name: /آزمایشگاه: حلقه‌ی عامل/ })).toHaveAttribute('href', '/app/practice/lab-ai-agents-2');
    expect(screen.getByRole('button', { name: 'Ask the teacher about this lesson' })).toBeInTheDocument();
  });
});
