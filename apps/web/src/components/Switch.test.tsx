import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Switch } from './Switch.js';

describe('Switch', () => {
  it('is off by default', () => {
    render(<Switch />);

    const control = screen.getByRole('switch');
    expect(control).toHaveAttribute('aria-checked', 'false');
    expect(control).not.toBeChecked();
  });

  it('reports the new value when clicked', async () => {
    const onCheckedChange = vi.fn();
    render(<Switch onCheckedChange={onCheckedChange} />);

    await userEvent.click(screen.getByRole('switch'));

    expect(onCheckedChange).toHaveBeenCalledExactlyOnceWith(true);
  });

  it('reports false when an on switch is clicked back off', async () => {
    // The reported value is the input's post-click state, not a blind toggle, so
    // an off-switch must announce `false` rather than repeating `true`.
    const onCheckedChange = vi.fn();
    render(<Switch checked onCheckedChange={onCheckedChange} />);

    await userEvent.click(screen.getByRole('switch'));

    expect(onCheckedChange).toHaveBeenCalledExactlyOnceWith(false);
  });

  it('exposes the checked state to assistive technology, not just visually', () => {
    // The thumb moves via a translated span that carries no semantics; `aria-checked`
    // is the only thing that tells a screen reader the switch is on.
    render(<Switch checked />);

    expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'true');
  });

  it('names the control from its label', () => {
    render(<Switch label="Light theme" />);

    // The whole thing is a `<label>`, so the text becomes the accessible name
    // without an explicit `htmlFor`/`id` pair that could drift apart.
    expect(screen.getByRole('switch', { name: 'Light theme' })).toBeInTheDocument();
  });

  it('stays put and reports nothing while disabled', async () => {
    const onCheckedChange = vi.fn();
    render(<Switch disabled onCheckedChange={onCheckedChange} />);

    const control = screen.getByRole('switch');
    expect(control).toBeDisabled();

    await userEvent.click(control);
    expect(onCheckedChange).not.toHaveBeenCalled();
  });

  it('keeps a caller className on the label wrapper', () => {
    const { container } = render(<Switch className="mt-4" />);

    // The class lands on the `<label>`, so the whole clickable row is styled —
    // asserting on the input would pass only if the component were wrong.
    const wrapper = container.querySelector('label');
    expect(wrapper).toHaveClass('mt-4');
    expect(wrapper).toHaveClass('cursor-pointer');
  });
});
