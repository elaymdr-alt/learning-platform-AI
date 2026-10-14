import { MemoryRouter } from 'react-router-dom';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { MasteryCard } from './MasteryCard.js';
import type { DomainState } from '../lib/queries.js';

const DOMAIN: DomainState = {
  domain_slug: 'problem-solving',
  mastery_projection: 0.7,
  confidence_projection: 0.42,
  skills: {
    skl_decompose: { label: 'Decompose a problem', mastery: 0.7, evidence_count: 4 },
    skl_verify: { label: 'Verify a solution', mastery: 0.25, evidence_count: 1 },
  },
};

describe('MasteryCard', () => {
  it('humanises the domain slug into a heading', () => {
    render(<MemoryRouter><MasteryCard domain={DOMAIN} /></MemoryRouter>);
    expect(screen.getByRole('heading', { name: 'Problem solving' })).toBeInTheDocument();
  });

  it('renders mastery and confidence as percentages of the unit interval', () => {
    render(<MemoryRouter><MasteryCard domain={DOMAIN} /></MemoryRouter>);
    expect(screen.getByRole('progressbar', { name: 'Mastery' })).toHaveAttribute('aria-valuenow', '70');
    expect(screen.getByRole('progressbar', { name: 'Confidence' })).toHaveAttribute('aria-valuenow', '42');
  });

  it('lists each skill with its observation count, pluralising correctly', () => {
    render(<MemoryRouter><MasteryCard domain={DOMAIN} /></MemoryRouter>);
    expect(screen.getByText('Decompose a problem')).toBeInTheDocument();
    expect(screen.getByText(/4 observations/)).toBeInTheDocument();
    expect(screen.getByText(/1 observation$/)).toBeInTheDocument();
  });

  it('clamps out-of-range projections instead of rendering a nonsense bar', () => {
    render(<MemoryRouter><MasteryCard domain={{ ...DOMAIN, mastery_projection: 1.4, confidence_projection: -0.2 }} /></MemoryRouter>);
    expect(screen.getByRole('progressbar', { name: 'Mastery' })).toHaveAttribute('aria-valuenow', '100');
    expect(screen.getByRole('progressbar', { name: 'Confidence' })).toHaveAttribute('aria-valuenow', '0');
  });

  it('says so when a domain tracks no skills', () => {
    render(<MemoryRouter><MasteryCard domain={{ ...DOMAIN, skills: {} }} /></MemoryRouter>);
    expect(screen.getByText(/no skills tracked/i)).toBeInTheDocument();
  });
});