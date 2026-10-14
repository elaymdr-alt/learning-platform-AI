import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ProgressPanel } from './ProgressPanel.js';

const DOMAIN_STATE = {
  domain_slug: 'javascript',
  skills: {
    'loop-fundamentals': {
      label: 'Loop Fundamentals',
      mastery: 85,
      evidence_count: 12,
    },
    'control-flow': {
      label: 'Control Flow',
      mastery: 70,
      evidence_count: 8,
    },
  },
  mastery_projection: 77,
  confidence_projection: 82,
} as const;

describe('ProgressPanel', () => {
  it('renders domain name and statistics', () => {
    render(
      <ProgressPanel
        domainState={DOMAIN_STATE}
        domainSlug="JavaScript"
      />
    );

    expect(screen.getByRole('heading', { name: 'JavaScript' })).toBeInTheDocument();
    expect(screen.getByText('Average mastery')).toBeInTheDocument();
    expect(screen.getByText('Across every enrolled domain')).toBeInTheDocument();
    expect(screen.getByText('Average confidence')).toBeInTheDocument();
    expect(screen.getByText('How much evidence stands behind it')).toBeInTheDocument();
    expect(screen.getByText('Evidence submitted')).toBeInTheDocument();
    expect(screen.getByText('Records in your recent feed')).toBeInTheDocument();
  });

  it('shows progress bars with correct aria attributes', () => {
    render(
      <ProgressPanel
        domainState={DOMAIN_STATE}
        domainSlug="JavaScript"
      />
    );

    const masteryProgress = screen.getByRole('progressbar', { name: 'Average mastery 77%' });
    expect(masteryProgress).toHaveAttribute('aria-valuenow', '77');
    expect(masteryProgress).toHaveAttribute('aria-valuemin', '0');
    expect(masteryProgress).toHaveAttribute('aria-valuemax', '100');

    const confidenceProgress = screen.getByRole('progressbar', { name: 'Average confidence 82%' });
    expect(confidenceProgress).toHaveAttribute('aria-valuenow', '82');
    expect(confidenceProgress).toHaveAttribute('aria-valuemin', '0');
    expect(confidenceProgress).toHaveAttribute('aria-valuemax', '100');
  });

  it('renders skills list when skills exist', () => {
    render(
      <ProgressPanel
        domainState={DOMAIN_STATE}
        domainSlug="JavaScript"
      />
    );

    expect(screen.getByText('Loop Fundamentals')).toBeInTheDocument();
    expect(screen.getByText('Control Flow')).toBeInTheDocument();
  });

  it('hides skills list when no skills exist', () => {
    const emptyDomainState = {
      ...DOMAIN_STATE,
      skills: {},
    };
    render(
      <ProgressPanel
        domainState={emptyDomainState}
        domainSlug="JavaScript"
      />
    );

    expect(screen.queryByText('Loop Fundamentals')).not.toBeInTheDocument();
    expect(screen.queryByText('Control Flow')).not.toBeInTheDocument();
  });

  it('applies custom className when provided', () => {
    render(
      <ProgressPanel
        domainState={DOMAIN_STATE}
        domainSlug="JavaScript"
        className="custom-progress-panel"
      />
    );

    const card = screen.getByRole('heading', { level: 3, name: 'JavaScript' }).closest('.rounded-lg');
    expect(card).toHaveClass('custom-progress-panel');
  });
});