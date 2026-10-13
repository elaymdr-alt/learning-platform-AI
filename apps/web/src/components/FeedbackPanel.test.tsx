import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { FeedbackPanel } from './FeedbackPanel.js';

describe('FeedbackPanel', () => {
  it('shows correct state with green checkmark when answer is correct', () => {
    render(
      <FeedbackPanel
        answer="for (;;) {}"
        isCorrect={true}
        explanation="This is an infinite loop."
        keyPoints={["Loops forever", "No exit condition"]}
      />
    );

    expect(screen.getByRole('heading', { name: 'Correct' })).toBeInTheDocument();
    expect(screen.getByText('Your answer was correct!')).toBeInTheDocument();
    expect(screen.getByText('for (;;) {}')).toBeInTheDocument();
    expect(screen.getByText('This is an infinite loop.')).toBeInTheDocument();
    expect(screen.getByText('Loops forever')).toBeInTheDocument();
  });

  it('shows incorrect state with red X when answer is wrong and no explanation', () => {
    const onExplain = vi.fn();
    render(
      <FeedbackPanel
        answer="return 0;"
        isCorrect={false}
        onExplain={onExplain}
      />
    );

    expect(screen.getByRole('heading', { name: 'Not quite' })).toBeInTheDocument();
    expect(screen.getByText('Your answer was incorrect.')).toBeInTheDocument();
    expect(screen.getByText('return 0;')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Explain with AI mentor' })).toBeInTheDocument();
  });

  it('triggers explain callback when AI explain button is clicked', async () => {
    const onExplain = vi.fn();
    render(
      <FeedbackPanel
        answer="if (x) {}"
        isCorrect={false}
        onExplain={onExplain}
      />
    );

    const explainButton = screen.getByRole('button', { name: 'Explain with AI mentor' });
    await userEvent.click(explainButton);

    expect(onExplain).toHaveBeenCalledOnce();
  });

  it('hides explain button when explanation is already provided', () => {
    const onExplain = vi.fn();
    render(
      <FeedbackPanel
        answer="if (x) {}"
        isCorrect={false}
        explanation="This is not a loop."
        onExplain={onExplain}
      />
    );

    expect(screen.queryByRole('button', { name: 'Explain with AI mentor' })).not.toBeInTheDocument();
  });

  it('shows neutral waiting state when no answer provided', () => {
    render(<FeedbackPanel answer={null} isCorrect={false} />);

    expect(screen.getByRole('heading', { name: 'Waiting for answer' })).toBeInTheDocument();
    expect(screen.getByText('Answer to see feedback')).toBeInTheDocument();
    expect(screen.queryByText('Your answer')).not.toBeInTheDocument();
  });

  it('applies custom className when provided', () => {
    render(
      <FeedbackPanel
        answer="test"
        isCorrect={true}
        className="custom-class"
      />
    );

    const container = screen.getByRole('heading', { name: 'Correct' }).closest('.rounded-lg');
    expect(container).toHaveClass('custom-class');
  });
});