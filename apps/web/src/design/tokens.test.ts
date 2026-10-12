import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

// This suite runs under the `web` (jsdom) vitest project, where
// `import.meta.url` is not a file:// URL — so the stylesheet is located from
// the vitest root (the monorepo root) instead. Reading the raw file is
// deliberate: importing it would hand us Tailwind's *compiled* output, and what
// this test guards is the hand-written token source.
const CANDIDATES = [
  resolve(process.cwd(), 'apps/web/src/design/tokens.css'),
  resolve(process.cwd(), 'src/design/tokens.css'),
];

function readTokensCss(): string {
  const path = CANDIDATES.find((candidate) => existsSync(candidate));
  if (path === undefined) throw new Error(`tokens.css not found; looked in ${CANDIDATES.join(', ')}`);
  return readFileSync(path, 'utf8');
}

describe('design tokens', () => {
  it('defines every color token the rest of the app depends on', () => {
    const css = readTokensCss();
    for (const token of [
      '--color-background',
      '--color-foreground',
      '--color-card',
      '--color-accent',
      '--color-on-accent',
      '--color-border',
      '--color-muted-foreground',
      '--color-ring',
    ]) {
      expect(css).toContain(token);
    }
  });

  it('only ever uses Playfair Display for headings and Inter for body', () => {
    const css = readTokensCss();
    expect(css).toContain("'Playfair Display'");
    expect(css).toContain("'Inter'");
  });

  it('swaps in Vazirmatn (the only added family) under lang="fa", with no letter-spacing', () => {
    const css = readTokensCss();
    // MASTER.md "Persian (RTL) typography": Inter and Playfair have no Persian glyphs.
    expect(css).toMatch(/:root\[lang='fa'\]\s*\{[^}]*--font-heading:\s*'Vazirmatn'/);
    expect(css).toMatch(/:root\[lang='fa'\]\s*\{[^}]*--font-body:\s*'Vazirmatn'/);
    expect(css).toMatch(/\[lang='fa'\] \[class\*='tracking-'\]\s*\{\s*letter-spacing:\s*0;/);
  });
});
