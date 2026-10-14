import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { QuestionView } from './QuestionView.js';

const CHOICE = {
  kind: 'question',
  title: 'Pick the loop',
  prompt: 'Which snippet loops forever?',
  question_id: 'q_1',
  version_id: 'v_1',
  format: 'multiple_choice',
  capability_level: 'recall',
  options: ['for (;;) {}', 'if (x) {}', 'return 0;'],
} as const;

const TEXT = {
  kind: 'question',
  title: 'Explain recursion',
  prompt: 'What is recursion?',
  question_id: 'q_2',
  version_id: 'v_1',
  format: 'free_text',
  capability_level: 'explain',
  options: [],
} as const;

describe('QuestionView', () => {
  it('renders one radio per choice and submits only after a pick', async () => {
    const onSubmit = vi.fn();
    render(<QuestionView presentation={{ ...CHOICE, options: [...CHOICE.options] }} onSubmit={onSubmit} />);
    const user = userEvent.setup();

    expect(screen.getByRole('heading', { level: 3, name: 'Pick the loop' })).toBeInTheDocument();
    expect(screen.getAllByRole('radio').length).toBe(3);
    expect(screen.getByRole('button', { name: 'Check answer' })).toBeDisabled();

    await user.click(screen.getByRole('radio', { name: 'if (x) {}' }));
    await user.click(screen.getByRole('button', { name: 'Check answer' }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith('if (x) {}');
  });

  it('renders a text field for free text and trims before submitting', async () => {
    const onSubmit = vi.fn();
    render(<QuestionView presentation={{ ...TEXT, options: [] }} onSubmit={onSubmit} />);
    const user = userEvent.setup();

    const field = screen.getByRole('textbox', { name: 'Your answer' });
    expect(screen.getByRole('button', { name: 'Check answer' })).toBeDisabled();

    await user.type(field, '   a function that calls itself   ');
    await user.click(screen.getByRole('button', { name: 'Check answer' }));

    expect(onSubmit).toHaveBeenCalledWith('a function that calls itself');
  });
});
