import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { DomainCard } from './DomainCard.js';
import { useLanguageStore } from '../lib/i18n/index.js';

/** A fresh client for every render, so a mutation never shares state with the next. */
const client = new QueryClient({
  defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
});

interface DomainCardTestProps extends Omit<Parameters<typeof DomainCard>[0], 'slug'> {
  readonly slug: string;
}

/**
 * Every DomainCard rendering is placed under a router so that the "Continue"
 * link has somewhere to live, and under a fresh query client.
 */
function renderCard(overrides: Partial<DomainCardTestProps> = {}): ReturnType<typeof render> {
  return render(
    <MemoryRouter>
      <QueryClientProvider client={client}>
        <DomainCard
          slug={overrides.slug ?? 'python'}
          enrolled={overrides.enrolled ?? false}
          isPending={overrides.isPending ?? false}
          onEnroll={overrides.onEnroll ?? vi.fn()}
          learnHref={overrides.learnHref ?? '/app/learn/python'}
        />
      </QueryClientProvider>
    </MemoryRouter>,
  );
}

/** The domain shown by the lot of these tests. */
const PYTHON = 'python';

describe('DomainCard', () => {
  it('shows the translated English domain name', () => {
    renderCard({ slug: PYTHON, enrolled: false, isPending: false, onEnroll: vi.fn(), learnHref: '/app/learn/python' });
    expect(screen.getByRole('heading', { name: 'Python' })).toBeInTheDocument();
  });

  it('shows the translated Persian domain name', () => {
    useLanguageStore.getState().setLanguage('fa');
    renderCard({ slug: PYTHON, enrolled: false, isPending: false, onEnroll: vi.fn(), learnHref: '/app/learn/python' });
    expect(screen.getByRole('heading', { name: 'پایتون' })).toBeInTheDocument();
  });

  it('shows the Enrolled badge and a Continue link when the learner is enrolled', () => {
    renderCard({ slug: PYTHON, enrolled: true, isPending: false, onEnroll: vi.fn(), learnHref: '/app/learn/python' });
    expect(screen.getByRole('heading', { name: 'Python' })).toBeInTheDocument();
    expect(screen.getByText('Enrolled')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Continue' })).toHaveAttribute('href', '/app/learn/python');
  });

  it('shows a Start learning button when not enrolled, and calls onEnroll on click', async () => {
    const onEnroll = vi.fn();
    renderCard({ slug: PYTHON, enrolled: false, isPending: false, onEnroll, learnHref: '/app/learn/python' });
    const button = screen.getByRole('button', { name: 'Start learning' });
    expect(button).toBeInTheDocument();

    await userEvent.setup().click(button);
    expect(onEnroll).toHaveBeenCalledTimes(1);
  });

  it('shows the button as loading (and disabled) while enrolling', () => {
    renderCard({ slug: PYTHON, enrolled: false, isPending: true, onEnroll: vi.fn(), learnHref: '/app/learn/python' });
    const button = screen.getByRole('button', { name: 'Loading…' });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
  });
});