import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { DomainState } from '../lib/queries.js';
import { StatsRow } from './StatsRow.js';

function domain(slug: string, mastery: number, confidence: number): DomainState {
  return { domain_slug: slug, mastery_projection: mastery, confidence_projection: confidence, skills: {} };
}

describe('StatsRow', () => {
  it('derives the four tiles from the domains and the evidence count', () => {
    render(<StatsRow domains={[domain('a', 0.5, 0.2), domain('b', 0.7, 0.4)]} evidenceCount={9} />);

    expect(screen.getByRole('group', { name: 'Domains in progress: 2' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Average mastery: 60%' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Average confidence: 30%' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Evidence submitted: 9' })).toBeInTheDocument();
  });

  it('shows zeros, not NaN, when no domain is enrolled', () => {
    render(<StatsRow domains={[]} evidenceCount={0} />);

    expect(screen.getByRole('group', { name: 'Average mastery: 0%' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Average confidence: 0%' })).toBeInTheDocument();
  });

  it('shows a dash while the evidence feed is not loaded', () => {
    render(<StatsRow domains={[]} evidenceCount={undefined} />);

    expect(screen.getByRole('group', { name: 'Evidence submitted: —' })).toBeInTheDocument();
  });

  it('clamps out-of-range projections the way MasteryCard does', () => {
    render(<StatsRow domains={[domain('a', 1.8, -0.5)]} evidenceCount={1} />);

    expect(screen.getByRole('group', { name: 'Average mastery: 100%' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Average confidence: 0%' })).toBeInTheDocument();
  });

  it('uses the singular caption for one domain', () => {
    render(<StatsRow domains={[domain('a', 0.1, 0.1)]} evidenceCount={1} />);

    expect(screen.getByText('One active track')).toBeInTheDocument();
  });
});
