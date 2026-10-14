import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { StudyTimer } from './StudyTimer.js';

describe('StudyTimer', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
  });
  afterEach(() => vi.useRealTimers());

  it('counts focused time and saves whole minutes', () => {
    const onSave = vi.fn();
    render(<StudyTimer onSave={onSave} saving={false} />);
    expect(screen.getByRole('button', { name: 'Save session' })).toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: 'Start focus' }));
    act(() => {
      vi.advanceTimersByTime(125_000);
    });
    expect(screen.getByText('02:05')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Save session' }));
    expect(onSave).toHaveBeenCalledWith(2);
    expect(screen.getByText('00:00')).toBeInTheDocument();
  });
});
