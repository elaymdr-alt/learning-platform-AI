import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { LearnPage } from './LearnPage.js';
import { useAuthStore } from '../lib/auth-store.js';
import type { AuthUser, LearnerProfileSummary } from '../lib/auth-store.js';
import { useLanguageStore } from '../lib/i18n/index.js';

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
}

const question = {
  decision: {},
  activity: { activity_id: 'act_1', context: { unit_title: 'Basics' } },
  presentation: {
    kind: 'question',
    title: 'Q1',
    prompt: 'What is 2+2?',
    question_id: 'q1',
    version_id: 'v1',
    format: 'multiple_choice',
    capability_level: 'recall',
    options: ['3', '4'],
  },
};
const material = {
  decision: {},
  activity: { activity_id: 'act_0', context: { unit_title: 'Basics' } },
  presentation: { kind: 'explanation', title: 'Intro', explanation: 'Numbers add.', key_points: ['Add'] },
};
const answer = {
  feedback: { correctness: 'correct', score: 1, expected_answer: '4', matched_rubric: [], missed_rubric: [], hint: null, next_step: '' },
  movement: { skill_id: 's', label: 'Adding', previous_mastery: null, mastery: 0.6, confidence: 0.5, evidence_count: 1, trend: 'up' },
  evidence_id: 'e',
  snapshot_version: 2,
  unit_completed: false,
  state_signals: [],
};

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return render(
    <MemoryRouter initialEntries={['/app/learn/python']}>
      <QueryClientProvider client={client}>
        <Routes>
          <Route path="/app/learn/:domain" element={<LearnPage />} />
        </Routes>
      </QueryClientProvider>
    </MemoryRouter>,
  );
}

describe('LearnPage', () => {
  beforeEach(() => {
    useLanguageStore.setState({ language: 'en' });
    const user: AuthUser = { user_id: 'u', email: 'a@b.c', display_name: 'A' } as unknown as AuthUser;
    const profile = { learner_id: 'lrn_1' } as LearnerProfileSummary;
    useAuthStore.setState({ token: 't', user, learnerProfiles: [profile] } as never);
  });
  afterEach(() => vi.unstubAllGlobals());

  it('walks material -> question -> feedback', async () => {
    const steps = [material, question];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input) => {
        const url = String(input);
        if (url.includes('/answer')) return json(answer);
        return json(steps.shift() ?? question);
      }),
    );
    const user = userEvent.setup();
    renderPage();
    expect(await screen.findByText('Numbers add.')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    expect(await screen.findByText('What is 2+2?')).toBeTruthy();
    await user.click(screen.getByLabelText('4'));
    await user.click(screen.getByRole('button', { name: 'Check answer' }));
    await waitFor(() => expect(screen.getByRole('status').textContent).toContain('Correct'));
    expect(screen.getByRole('button', { name: 'Next' })).toBeTruthy();
  });

  it('shows the unavailable state', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json({ decision: {}, activity: null, presentation: { kind: 'unavailable', reason: 'No content yet', code: 'no_content' } })));
    renderPage();
    expect(await screen.findByText('No content yet')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Professional recap' }).getAttribute('href')).toContain('/app/tutor?mode=chat&prompt=');
  });

  it('shows the placement banner during an assessment decision only', async () => {
    const assess = { ...question, decision: { action_type: 'assessment' } };
    const explain = { ...material, decision: { action_type: 'explain' } };
    const steps = [assess, explain];
    vi.stubGlobal('fetch', vi.fn(async (input) => (String(input).includes('/answer') ? json(answer) : json(steps.shift() ?? explain))));
    const user = userEvent.setup();
    renderPage();
    expect(await screen.findByText('Finding your starting point')).toBeTruthy();
    await user.click(screen.getByLabelText('4'));
    await user.click(screen.getByRole('button', { name: 'Check answer' }));
    await user.click(await screen.findByRole('button', { name: 'Next' }));
    expect(await screen.findByText('Numbers add.')).toBeTruthy();
    expect(screen.queryByText('Finding your starting point')).toBeNull();
    expect(screen.getByText('Your starting point')).toBeTruthy();
  });

  it('offers an AI explanation after a wrong answer, with the standard fallback label', async () => {
    const wrong = { ...answer, feedback: { ...answer.feedback, correctness: 'incorrect' } };
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input) => {
        const url = String(input);
        if (url.includes('/explain')) return json({ text: 'Order matters.', source: 'deterministic', degraded: false });
        if (url.includes('/answer')) return json(wrong);
        return json(question);
      }),
    );
    const user = userEvent.setup();
    renderPage();
    await user.click(await screen.findByLabelText('3'));
    await user.click(screen.getByRole('button', { name: 'Check answer' }));
    await user.click(await screen.findByRole('button', { name: 'Explain with AI mentor' }));
    expect(await screen.findByText('Order matters.')).toBeTruthy();
    expect(screen.getByText('Standard explanation')).toBeTruthy();
  });
});
