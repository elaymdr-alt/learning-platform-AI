import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ExplanationView, WorkedExampleView } from './ExplanationView.js';

describe('ExplanationView', () => {
  it('renders the body text and every key point as a list', () => {
    render(
      <ExplanationView
        presentation={{
          kind: 'explanation',
          title: 'Variables',
          explanation: 'Variables hold values.',
          key_points: ['Names point at values', 'Assignment stores them'],
        }}
      />,
    );

    expect(screen.getByRole('heading', { level: 3, name: 'Variables' })).toBeInTheDocument();
    expect(screen.getByText('Variables hold values.')).toBeInTheDocument();
    expect(screen.getByText('Key points')).toBeInTheDocument();
    expect(screen.getByText('Names point at values')).toBeInTheDocument();
    expect(screen.getByText('Assignment stores them')).toBeInTheDocument();
  });
});

describe('WorkedExampleView', () => {
  it('renders the problem, every step, and the solution summary', () => {
    render(
      <WorkedExampleView
        presentation={{
          kind: 'worked_example',
          title: 'Adding numbers',
          worked_example: '2 + 3 = 5.',
          explanation: 'Addition combines two numbers.',
        }}
      />,
    );

    expect(screen.getByRole('heading', { level: 3, name: 'Adding numbers' })).toBeInTheDocument();
    expect(screen.getByText('2 + 3 = 5.')).toBeInTheDocument();
    expect(screen.getByText('Addition combines two numbers.')).toBeInTheDocument();
  });
});
