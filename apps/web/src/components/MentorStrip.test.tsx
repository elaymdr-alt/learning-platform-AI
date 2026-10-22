import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useAuthStore } from '../lib/auth-store.js';
import { useLanguageStore } from '../lib/i18n/index.js';
import { MentorStrip } from './MentorStrip.js';

const node = (over: object) => ({ skill_id: 's', course_id: 'git', course_title: 'Git', title: 'Chapter', minutes: 20, state: 'later', weak: false, lesson_id: 'git-c1-l1', ...over });

describe('MentorStrip', () => {
  beforeEach(() => {
    useLanguageStore.setState({ language: 'en' });
    useAuthStore.setState({ learnerProfiles: [{ learner_id: 'lrn_local-owner' }] } as never);
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: unknown) =>
        new Response(
          JSON.stringify(
            String(input).endsWith('/mentor/greeting')
              ? { text: 'Hello! Today: 1. Lesson' }
              : { nodes: [node({ state: 'done', title: 'First' }), node({ state: 'current', title: 'Second', lesson_id: 'git-c1-l2' })], done: 1, total: 2, current_index: 1 },
          ),
          { status: 200, headers: { 'content-type': 'application/json' } },
        ),
      ),
    );
  });
  afterEach(() => vi.unstubAllGlobals());

  it('greets, shows progress and offers one button that continues the current chapter', async () => {
    render(
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
        <MemoryRouter>
          <MentorStrip />
        </MemoryRouter>
      </QueryClientProvider>,
    );
    expect(await screen.findByText(/Hello! Today/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Continue: Second' })).toHaveAttribute('href', '/app/lesson/git-c1-l2');
    expect(screen.getByText('1 of 2 chapters done')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Full map' })).toHaveAttribute('href', '/app/roadmap');
  });
});
