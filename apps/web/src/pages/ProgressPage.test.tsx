import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ProgressPage } from './ProgressPage.js';
import { useAuthStore } from '../lib/auth-store.js';
import { useLanguageStore } from '../lib/i18n/index.js';

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
}

const decision = {
  decision_id: 'dec_1',
  target_domain: 'python',
  target_skill_id: null,
  action_type: 'explain',
  rationale: [{ code: 'low_mastery', contribution: 1, detail: 'Mastery is low' }],
  confidence: 0.7,
  status: 'accepted',
  created_at: '2026-10-01T10:00:00.000Z',
};

function setup(language: 'en' | 'fa', journalStatus = 200): void {
  useLanguageStore.setState({ language });
  useAuthStore.setState({ token: 't', user: undefined, learnerProfiles: [{ learner_id: 'lrn_1' }] } as never);
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input) => {
      const url = String(input);
      if (url.includes('/decisions')) return json({ decisions: [decision] }, journalStatus);
      if (url.includes('/state')) return json({ state: { learner_id: 'lrn_1', snapshot_version: 1, domains: {} } });
      return json({}, 404);
    }),
  );
}

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <MemoryRouter>
      <QueryClientProvider client={client}>
        <ProgressPage />
      </QueryClientProvider>
    </MemoryRouter>,
  );
}

describe('ProgressPage', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('shows the journal entry with its reason', async () => {
    setup('en');
    renderPage();
    expect(await screen.findByText('Mastery is low')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Learning journal' })).toBeInTheDocument();
  });

  it('renders in Persian', async () => {
    setup('fa');
    renderPage();
    expect(await screen.findByRole('heading', { name: 'دفترچه یادگیری' })).toBeInTheDocument();
  });

  it('shows an error banner when the journal fails', async () => {
    setup('en', 500);
    renderPage();
    expect(await screen.findByText('Could not load your progress.')).toBeInTheDocument();
  });
});
