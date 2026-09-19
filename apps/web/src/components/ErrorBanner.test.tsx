import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ErrorBanner } from './ErrorBanner.js';

/* See Button.test.tsx — RTL's automatic cleanup does not register without
   `globals: true`, so each test must tear its own render down. */
afterEach(cleanup);

/*
 * The brief does not require tests for the Step-5 components. These two exist
 * because `canRetry` is a genuine three-input rule (`onRetry` present,
 * `retryable` absent/true/false) that no later page test would pin down — a
 * page renders one of those combinations, not all of them — and a silently
 * missing "Try again" button is the kind of regression nothing else catches.
 */
describe('ErrorBanner', () => {
  it('announces the message as an alert and offers retry when a handler is given', async () => {
    const onRetry = vi.fn();
    render(<ErrorBanner message="Could not load your dashboard." onRetry={onRetry} />);

    expect(screen.getByRole('alert')).toHaveTextContent('Could not load your dashboard.');
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it('hides retry when the failure is not retryable or no handler exists', () => {
    const { unmount } = render(<ErrorBanner message="That email is already registered." onRetry={vi.fn()} retryable={false} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    unmount();

    render(<ErrorBanner message="Something went wrong." retryable />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
