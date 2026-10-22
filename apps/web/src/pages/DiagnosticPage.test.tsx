import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { DiagnosticPage } from './DiagnosticPage.js';

const RESULT = {
  session_id: 'diag-1',
  finished_at: '2026-10-21T10:00:00.000Z',
  done: true,
  analysis: {
    overall: { asked: 42, correct: 30, dont_know: 0, accuracy: 0.714, mean_p_known: 0.42, level: 'intermediate', confidence: 1 },
    courses: [
      {
        course_id: 'python',
        title: 'پایتون',
        asked: 2,
        correct: 2,
        dont_know: 0,
        skills_asked: 2,
        skills_total: 8,
        mean_p_known: 0.6,
        score: 0.76,
        level: 'advanced',
        unfamiliar: false,
        confidence: 0.5,
      },
      {
        course_id: 'sql',
        title: 'SQL',
        asked: 0,
        correct: 0,
        dont_know: 0,
        skills_asked: 0,
        skills_total: 6,
        mean_p_known: null,
        score: null,
        level: null,
        unfamiliar: false,
        confidence: 0,
      },
    ],
    strongest: [],
    weakest: [],
    start_here: { course_id: 'python', skill_id: 'python-c1', lesson_id: 'python-c1-l1' },
  },
};

const SESSION = {
  session_id: 'diag-2',
  answered: 0,
  total: 1,
  done: false,
  questions: [
    {
      item_id: 'python-c1-l1#0',
      skill_id: 'python-c1',
      course_id: 'python',
      lesson_id: 'python-c1-l1',
      prompt: 'کدام گزینه درست است؟',
      options: ['الف', 'ب', 'ج', 'د'],
      difficulty: 0.2,
    },
  ],
};

const TWO_QUESTIONS = {
  session_id: 'diag-3',
  answered: 0,
  total: 2,
  done: false,
  questions: [
    SESSION.questions[0]!,
    {
      item_id: 'python-c1-l2#0',
      skill_id: 'python-c1',
      course_id: 'python',
      lesson_id: 'python-c1-l2',
      prompt: 'پرسش دوم چیست؟',
      options: ['یک', 'دو', 'سه', 'چهار'],
      difficulty: 0.4,
    },
  ],
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
}

const notFound = (): Response => json({ error: { code: 'NOT_FOUND', message: 'no result', retryable: false } }, 404);

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <DiagnosticPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('DiagnosticPage', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('explains the exam and serves the first four-option question', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes('diagnostic/result')) return notFound();
        if (url.includes('diagnostic/start')) return json(SESSION);
        return json({}, 500);
      }),
    );
    renderPage();

    expect(await screen.findByRole('heading', { name: 'Comprehensive diagnostic' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Start the exam' }));

    expect(await screen.findByText('کدام گزینه درست است؟')).toBeInTheDocument();
    for (const option of SESSION.questions[0]!.options) {
      expect(screen.getByRole('button', { name: option })).toBeInTheDocument();
    }
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '1');
  });

  it('shows the previous result without taking the exam again', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => (String(input).includes('diagnostic/result') ? json(RESULT) : json({}, 500))),
    );
    renderPage();

    expect(await screen.findByRole('heading', { name: 'Where you stand' })).toBeInTheDocument();
    expect(screen.getByText('Intermediate')).toBeInTheDocument();
    expect(screen.getByText('پایتون')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Open the lesson' })).toHaveAttribute('href', '/app/lesson/python-c1-l1');
    // Untouched courses are not dressed up as a level.
    expect(screen.queryByText('SQL')).not.toBeInTheDocument();
  });

  it('scores the sitting when the last answer is recorded', async () => {
    let resultCalls = 0;
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes('diagnostic/result')) {
          resultCalls += 1;
          return resultCalls === 1 ? notFound() : json(RESULT);
        }
        if (url.includes('diagnostic/start')) return json(SESSION);
        if (url.includes('diagnostic/answer')) return json({ ok: true, answered: 1, total: 1, done: true });
        return json({}, 500);
      }),
    );
    renderPage();
    fireEvent.click(await screen.findByRole('button', { name: 'Start the exam' }));
    fireEvent.click(await screen.findByRole('button', { name: 'الف' }));
    fireEvent.click(screen.getByRole('button', { name: 'Record and continue' }));

    expect(await screen.findByRole('heading', { name: 'Where you stand' })).toBeInTheDocument();
    expect(screen.getByText('30 of 42 correct (71%)')).toBeInTheDocument();
  });

  it('offers "I don\'t know" as the fifth option and sends it as the option count', async () => {
    const bodies: unknown[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        if (url.includes('diagnostic/result')) return notFound();
        if (url.includes('diagnostic/start')) return json(SESSION);
        if (url.includes('diagnostic/answer')) {
          bodies.push(JSON.parse(String(init?.body ?? '{}')));
          return json({ ok: true, answered: 1, total: 1, done: true });
        }
        return json({}, 500);
      }),
    );
    renderPage();
    fireEvent.click(await screen.findByRole('button', { name: 'Start the exam' }));
    fireEvent.click(await screen.findByRole('button', { name: "I don't know" }));

    // Confidence is meaningless for "I don't know", so the tick is replaced by what the answer costs.
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
    expect(screen.getByText('You said you could not place the topic. This is recorded as a gap, not as a guess.')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Record and continue' }));
    await waitFor(() => expect(bodies).toHaveLength(1));
    expect(bodies[0]).toMatchObject({ item_id: 'python-c1-l1#0', choice: 4 });
  });

  it('marks a course answered entirely with "I don\'t know" as an unknown subject', async () => {
    const blank = {
      ...RESULT,
      analysis: {
        ...RESULT.analysis,
        overall: { ...RESULT.analysis.overall, dont_know: 2 },
        courses: [
          { ...RESULT.analysis.courses[0]!, correct: 0, dont_know: 2, score: -0.18, level: 'beginner', unfamiliar: true },
        ],
      },
    };
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => (String(input).includes('diagnostic/result') ? json(blank) : json({}, 500))),
    );
    renderPage();

    expect(await screen.findByText('Unknown subject')).toBeInTheDocument();
    expect(screen.getByText(/2 "I don't know"/)).toBeInTheDocument();
    // The level badge is not shown for a course the learner declared unknown.
    expect(screen.queryByText('Advanced')).not.toBeInTheDocument();
  });

  it('lets the learner go back to an earlier question and shows the answer read-only', async () => {
    const bodies: unknown[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        if (url.includes('diagnostic/result')) return notFound();
        if (url.includes('diagnostic/start')) return json(TWO_QUESTIONS);
        if (url.includes('diagnostic/answer')) {
          bodies.push(JSON.parse(String(init?.body ?? '{}')));
          return json({ ok: true, answered: 1, total: 2, done: false });
        }
        return json({}, 500);
      }),
    );
    renderPage();
    fireEvent.click(await screen.findByRole('button', { name: 'Start the exam' }));
    fireEvent.click(await screen.findByRole('button', { name: 'الف' }));
    fireEvent.click(screen.getByRole('button', { name: 'Record and continue' }));

    // Second question, then back to the first.
    expect(await screen.findByText('پرسش دوم چیست؟')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Previous question' }));

    expect(await screen.findByText('کدام گزینه درست است؟')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'الف' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'الف' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/You already answered this one/)).toBeInTheDocument();
    // An answered question cannot be submitted again: only "next" is offered.
    expect(screen.queryByRole('button', { name: 'Record and continue' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Next question' }));
    expect(await screen.findByText('پرسش دوم چیست؟')).toBeInTheDocument();
    // Walking back and forth sends nothing to the server.
    expect(bodies).toHaveLength(1);
  });
});
