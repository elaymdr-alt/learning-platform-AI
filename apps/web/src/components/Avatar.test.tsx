import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Avatar, AvatarFallback, AvatarImage } from './Avatar.js';

describe('Avatar', () => {
  it('shows the initials a profile picture would otherwise replace', () => {
    render(
      <Avatar>
        <AvatarFallback>AL</AvatarFallback>
      </Avatar>,
    );

    expect(screen.getByText('AL')).toBeInTheDocument();
  });

  it('emits no img at all while there is no source to load', () => {
    // An `<img>` without a src 404s and logs a broken-image error; the app has
    // no avatar URLs, so the element must not exist in the first place.
    render(
      <Avatar>
        <AvatarImage alt="Ada Lovelace" />
        <AvatarFallback>AL</AvatarFallback>
      </Avatar>,
    );

    expect(document.querySelector('img')).toBeNull();
    expect(screen.getByText('AL')).toBeInTheDocument();
  });

  it('renders a real image with its alt text once a source exists', () => {
    render(<AvatarImage src="https://example.test/ada.png" alt="Ada Lovelace" />);

    const image = screen.getByRole('img', { name: 'Ada Lovelace' });
    expect(image).toHaveAttribute('src', 'https://example.test/ada.png');
  });

  it('sizes the frame from the size prop', () => {
    const { rerender } = render(
      <Avatar size="sm">
        <AvatarFallback>AL</AvatarFallback>
      </Avatar>,
    );
    const frame = screen.getByLabelText('Avatar');
    expect(frame).toHaveClass('size-6');

    rerender(
      <Avatar size="lg">
        <AvatarFallback>AL</AvatarFallback>
      </Avatar>,
    );
    expect(frame).toHaveClass('size-10');
  });

  it('hides an empty fallback from assistive technology', () => {
    // No initials means no content; announcing an empty circle is noise, so the
    // wrapper is aria-hidden and the frame's own label carries the meaning.
    render(
      <Avatar>
        <AvatarFallback>{undefined}</AvatarFallback>
      </Avatar>,
    );

    expect(screen.getByLabelText('Avatar')).toBeInTheDocument();
    expect(document.querySelector('[aria-hidden="true"]')).not.toBeNull();
  });
});
