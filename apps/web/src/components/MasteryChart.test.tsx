import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { DomainState } from '../lib/queries.js';
import { MasteryChart } from './MasteryChart.js';

function domain(slug: string, mastery: number, confidence: number): DomainState {
  return { domain_slug: slug, mastery_projection: mastery, confidence_projection: confidence, skills: {} };
}

describe('MasteryChart', () => {
  it('summarises every domain in the accessible name of the chart', () => {
    render(<MasteryChart domains={[domain('problem-solving', 0.55, 0.3), domain('communication', 0.72, 0.61)]} />);

    expect(screen.getByRole('img')).toHaveAttribute(
      'aria-label',
      'Problem solving: 55% mastery, 30% confidence; Communication: 72% mastery, 61% confidence',
    );
  });

  it('clamps projections into 0–100 in that summary', () => {
    render(<MasteryChart domains={[domain('over', 1.4, -0.2)]} />);

    expect(screen.getByRole('img')).toHaveAttribute('aria-label', 'Over: 100% mastery, 0% confidence');
  });

  it('titles the card and keys the legend to both series', () => {
    render(<MasteryChart domains={[domain('a', 0.5, 0.5)]} />);

    expect(screen.getByRole('heading', { level: 3, name: 'Mastery by domain' })).toBeInTheDocument();
    expect(screen.getAllByText('Mastery').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Confidence').length).toBeGreaterThan(0);
  });

  it('renders with no domains without throwing', () => {
    render(<MasteryChart domains={[]} />);

    expect(screen.getByRole('img')).toHaveAttribute('aria-label', '');
  });
});
