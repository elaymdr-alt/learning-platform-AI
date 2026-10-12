import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, GLASS_SURFACE_CLASSES } from './Card.js';

describe('Card', () => {
  it('composes the shared glass surface and resting padding', () => {
    render(<Card data-testid="card">body</Card>);

    const card = screen.getByTestId('card');
    for (const cls of GLASS_SURFACE_CLASSES.split(' ')) expect(card).toHaveClass(cls);
    expect(card).toHaveClass('p-6');
    expect(card).toHaveTextContent('body');
  });

  it.each([
    ['none', null],
    ['sm', 'p-4'],
    ['md', 'p-6'],
    ['lg', 'p-8'],
  ] as const)('maps padding=%s to its own utility', (padding, expected) => {
    render(<Card data-testid="card" padding={padding}>x</Card>);

    const card = screen.getByTestId('card');
    if (expected === null) expect(card.className).not.toMatch(/(^| )p-\d/);
    else expect(card).toHaveClass(expected);
  });

  it('applies the bordered variant and keeps caller classes and attributes', () => {
    render(
      <Card data-testid="card" variant="bordered" className="extra" aria-label="panel">
        x
      </Card>,
    );

    const card = screen.getByTestId('card');
    expect(card).toHaveClass('border-2', 'extra');
    expect(card).toHaveAttribute('aria-label', 'panel');
  });
});

describe('Card composition parts', () => {
  it('renders a heading, description, content and footer', () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>Title</CardTitle>
          <CardDescription>Description</CardDescription>
        </CardHeader>
        <CardContent>Content</CardContent>
        <CardFooter>Footer</CardFooter>
      </Card>,
    );

    expect(screen.getByRole('heading', { level: 3, name: 'Title' })).toBeInTheDocument();
    expect(screen.getByText('Description').tagName).toBe('P');
    expect(screen.getByText('Content')).toHaveClass('flex-1');
    expect(screen.getByText('Footer')).toHaveClass('border-t');
  });
});
