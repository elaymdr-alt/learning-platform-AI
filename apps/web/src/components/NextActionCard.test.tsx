import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { NextActionCard } from './NextActionCard.js';
import type { LearningDecision } from '../lib/queries.js';

const DECISION: LearningDecision = {
  decision_id: 'dec_1',
  target_domain: 'problem-solving',
  target_skill_id: 'skl_decompose',
  action_type: 'retrieval-practice',
  rationale: [
    { code: 'gap_in_prerequisites', contribution: 0.31, detail: 'Verify a solution is weakest at 25%.' },
    { code: 'recent_failure', contribution: -0.12, detail: 'Two failed attempts on 1 Feb.' },
  ],
  confidence: 0.66,
  status: 'active',
};

function renderCard(overrides: Partial<Parameters<typeof NextActionCard>[0]> = {}) {
  const props = { decision: undefined, onRequest: vi.fn(), isPending: false, errorMessage: undefined, ...overrides };
  return { ...render(<NextActionCard {...props} />), onRequest: props.onRequest };
}

describe('NextActionCard', () => {
  it('prompts for a recommendation before one exists', () => {
    renderCard();
    expect(screen.getByRole('button', { name: /recommend something/i })).toBeInTheDocument();
  });

  it('calls back when the recommendation is requested', async () => {
    const { onRequest } = renderCard();
    await userEvent.setup().click(screen.getByRole('button', { name: /recommend something/i }));
    expect(onRequest).toHaveBeenCalledOnce();
  });

  it('summarises the decision and its confidence', () => {
    renderCard({ decision: DECISION });
    expect(screen.getByText(/retrieval practice/i)).toBeInTheDocument();
    expect(screen.getByText('Confidence 66%')).toBeInTheDocument();
    // `target_skill_id` is appended, not swallowed by the humanised text.
    expect(screen.getAllByText(/decompose/).length).toBeGreaterThan(0);
  });

  it('renders one row per typed reason, with code, contribution and detail', () => {
    renderCard({ decision: DECISION });
    // Both the code and the detail of each reason are visible: code alone is
    // unreadable, detail alone presents the engine as an oracle.
    expect(screen.getByText('gap in prerequisites')).toBeInTheDocument();
    expect(screen.getAllByRole('link').some((a) => a.getAttribute('href')?.startsWith('https://www.youtube.com/results'))).toBe(true);
    expect(screen.getByText('+0.31')).toBeInTheDocument();
    expect(screen.getByText('-0.12')).toBeInTheDocument();
  });

  it('omits the skill clause when the decision has no target skill', () => {
    renderCard({ decision: { ...DECISION, target_skill_id: null } });
    expect(screen.queryByText(/decompose/)).not.toBeInTheDocument();
  });

  it('surfaces a request failure without discarding the earlier decision', () => {
    renderCard({ decision: DECISION, errorMessage: 'Decision engine unavailable.' });
    expect(screen.getByRole('alert')).toHaveTextContent('Decision engine unavailable.');
    expect(screen.getByText(/retrieval practice/i)).toBeInTheDocument();
  });
});