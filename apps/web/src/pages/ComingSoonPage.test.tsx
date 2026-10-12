import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ComingSoonPage } from './ComingSoonPage.js';

describe('ComingSoonPage', () => {
  it('names the deferred section in the heading', () => {
    render(<ComingSoonPage title="AI Tutor" />);

    expect(screen.getByRole('heading', { name: 'AI Tutor is coming soon' })).toBeInTheDocument();
  });

  it('tells the learner what is live today', () => {
    render(<ComingSoonPage title="Community" />);

    expect(screen.getByText(/progress and dashboard are live today/i)).toBeInTheDocument();
  });
});
