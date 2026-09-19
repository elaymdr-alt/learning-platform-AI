import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Button } from './Button.js';

/*
 * Explicit cleanup, not Testing Library's automatic one. RTL only self-registers
 * `afterEach(cleanup)` when `afterEach` exists as a global, and this repo's
 * `vitest.config.ts` runs without `globals: true` — so without this line the
 * first test's DOM survives into the second and `getByRole('button')` finds two.
 * See the task-5 report: the durable fix is one line in `apps/web/src/test-setup.ts`,
 * which is outside this task's file list.
 */
afterEach(cleanup);

describe('Button', () => {
  it('calls onClick when clicked', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save</Button>);
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('is disabled and unclickable while isLoading', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick} isLoading>Save</Button>);
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });
});
