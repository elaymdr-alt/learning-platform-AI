import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ProblemView } from './ProblemView.js';

const PROBLEM = {
  kind: 'problem',
  title: 'Find the loop',
  prompt: 'Which code snippet has an infinite loop?',
  problem_statement: 'Identify which JavaScript function will never exit.',
  hint: 'Look for conditions that never become false.',
  expected_answer_format: 'A single function name',
  question_id: 'p_1',
  version_id: 'v_1',
  capability_level: 'recall',
} as const;

describe('ProblemView', () => {
  it('renders problem statement, hint, and expected answer format', () => {
    render(
      <ProblemView
        presentation={{ ...PROBLEM }}
      />
    );

    expect(screen.getByRole('heading', { level: 3, name: 'Find the loop' })).toBeInTheDocument();
    expect(screen.getByText('Identify which JavaScript function will never exit.')).toBeInTheDocument();
    expect(screen.getByText('Look for conditions that never become false.')).toBeInTheDocument();
    expect(screen.getByText('A single function name')).toBeInTheDocument();
    expect(screen.getByText('Hint')).toBeInTheDocument();
    expect(screen.getByText('Expected answer format')).toBeInTheDocument();
  });

  it('hides hint section when no hint provided', () => {
    const noHintProblem = { ...PROBLEM, hint: undefined };
    render(
      <ProblemView
        presentation={{ ...noHintProblem }}
      />
    );

    expect(screen.queryByText('Hint')).not.toBeInTheDocument();
    expect(screen.queryByText('Look for conditions that never become false.')).not.toBeInTheDocument();
  });

  it('hides expected answer format section when not provided', () => {
    const noFormatProblem = { ...PROBLEM, expected_answer_format: undefined };
    render(
      <ProblemView
        presentation={{ ...noFormatProblem }}
      />
    );

    expect(screen.queryByText('Expected answer format')).not.toBeInTheDocument();
    expect(screen.queryByText('A single function name')).not.toBeInTheDocument();
  });
});