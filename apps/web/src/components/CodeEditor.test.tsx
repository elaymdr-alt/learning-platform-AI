import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { CodeEditor } from './CodeEditor.js';

describe('CodeEditor', () => {
  it('inserts four spaces on Tab and stays left-to-right', () => {
    const onChange = vi.fn();
    render(<CodeEditor label="Your code" value="x" onChange={onChange} />);
    const field = screen.getByLabelText('Your code') as HTMLTextAreaElement;
    expect(field).toHaveAttribute('dir', 'ltr');
    field.setSelectionRange(1, 1);
    fireEvent.keyDown(field, { key: 'Tab' });
    expect(onChange).toHaveBeenCalledWith('x    ');
  });
});
