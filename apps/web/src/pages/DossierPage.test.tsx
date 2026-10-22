import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { DossierPage } from './DossierPage.js';

const DOSSIER = {
  generated_at: '2026-10-21T10:00:00.000Z',
  learner: { goal: 'software-engineer', minutes_per_day: 120 },
  diagnostic: { session_id: 'diag-1', finished_at: '2026-10-21T09:00:00.000Z', level: 'intermediate', accuracy: 0.6, asked: 42, correct: 25, mean_p_known: 0.4, confidence: 1 },
  today: {
    planned_minutes: 20,
    actions: [{ kind: 'lesson', title: 'درس اول پایتون', course_title: 'پایتون', minutes: 20, href: '/app/lesson/python-c1-l1' }],
  },
  courses: [
    {
      course_id: 'python',
      title: 'پایتون',
      summary: 'زبان پایتون',
      done: 1,
      total: 2,
      chapters: [
        { skill_id: 'python-c1', title: 'فصل یک', status: 'mastered', done: true, blocked_by: [], lesson_id: 'python-c1-l2', lesson_title: 'درس دوم', minutes: 30 },
        {
          skill_id: 'python-c2',
          title: 'فصل دو',
          status: 'learning',
          done: false,
          blocked_by: [{ skill_id: 'python-c1', title: 'فصل یک' }],
          lesson_id: 'python-c2-l1',
          lesson_title: 'درس سوم',
          minutes: 30,
        },
      ],
    },
  ],
  memory: {
    due: 1,
    total: 3,
    at_risk: 0,
    items: [
      {
        skill_id: 'python-c1',
        course_id: 'python',
        course_title: 'پایتون',
        skill_title: 'فصل یک',
        item_id: 'python-c1-l1#0',
        prompt: 'حاصل ۲ + ۲ چند است؟',
        options: ['1', '2', '3', '4'],
        due_at: '2026-10-20T10:00:00.000Z',
        interval_days: 3,
        reps: 1,
        lapses: 0,
        retention: 0.8,
      },
    ],
  },
  report: {
    window: { from: '2026-10-07T10:00:00.000Z', to: '2026-10-21T10:00:00.000Z', days: 14 },
    metrics: { study_minutes: 120, active_days: 3, quizzes: 10, quiz_accuracy: 0.7, labs_passed: 1, labs_failed: 0, explains: 0, reviews: 2, reviews_correct: 1, courses_touched: 1 },
    advice: [{ code: 'spread_sessions', params: { active_days: 3, days: 14 } }],
    reviews_due: 1,
  },
  activity: { lessons_read: 4, quizzes: 10, labs_passed: 1, explains: 0, study_minutes: 120, diagnostic_sittings: 1 },
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
}

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <DossierPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('DossierPage', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('shows the diagnostic level, today, the roadmap and the report in one file', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json(DOSSIER)));
    renderPage();

    expect(await screen.findByRole('heading', { name: 'Educational file' })).toBeInTheDocument();
    expect(screen.getByText('Intermediate')).toBeInTheDocument();
    expect(screen.getByText('60% correct on 42 questions')).toBeInTheDocument();

    expect(screen.getByText('درس اول پایتون')).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'Open' })[0]).toHaveAttribute('href', '/app/lesson/python-c1-l1');

    expect(screen.getByText('پایتون')).toBeInTheDocument();
    expect(screen.getAllByText('فصل دو').length).toBeGreaterThan(0);
    // A blocked chapter says what blocks it instead of offering a dead link.
    expect(screen.getAllByText('Blocked by فصل یک').length).toBeGreaterThan(0);

    expect(screen.getByText('You studied on 3 of 14 days. Short sessions spread across the week retain more than one long sitting.')).toBeInTheDocument();
    expect(screen.getByText('1 of 2 chapters')).toBeInTheDocument();
  });

  it('lets the learner answer a due card and reports the next gap', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes('memory/review')) return json({ correct: true, answer_index: 3, why: 'چون ۲ + ۲ برابر ۴ است.', next_due_at: '2026-10-26T10:00:00.000Z', interval_days: 5 });
        return json(DOSSIER);
      }),
    );
    renderPage();

    expect(await screen.findByText('حاصل ۲ + ۲ چند است؟')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '4' }));
    fireEvent.click(screen.getByRole('button', { name: 'Check the answer' }));

    expect(await screen.findByText(/Correct\./)).toBeInTheDocument();
    expect(screen.getByText('چون ۲ + ۲ برابر ۴ است.')).toBeInTheDocument();
    expect(screen.getByText('Next review in 5 days.')).toBeInTheDocument();
  });

  it('offers "I don\'t know" on a memory card and says the subject is unknown', async () => {
    const bodies: unknown[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        if (url.includes('memory/review')) {
          bodies.push(JSON.parse(String(init?.body ?? '{}')));
          return json({
            correct: false,
            dont_know: true,
            answer_index: 3,
            why: 'چون ۲ + ۲ برابر ۴ است.',
            next_due_at: '2026-10-22T10:00:00.000Z',
            interval_days: 1,
          });
        }
        return json(DOSSIER);
      }),
    );
    renderPage();

    fireEvent.click(await screen.findByRole('button', { name: "I don't know" }));
    fireEvent.click(screen.getByRole('button', { name: 'Check the answer' }));

    expect(await screen.findByText(/this subject is not there yet/)).toBeInTheDocument();
    expect(bodies[0]).toMatchObject({ skill_id: 'python-c1', item_id: 'python-c1-l1#0', choice: 4 });
  });

  it('offers the diagnostic when the file has no result yet', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json({ ...DOSSIER, diagnostic: null })));
    renderPage();

    expect(await screen.findByText(/No diagnostic yet/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Take the diagnostic' })).toHaveAttribute('href', '/app/diagnostic');
  });
});
