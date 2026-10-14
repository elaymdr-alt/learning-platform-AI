import '@testing-library/jest-dom/vitest';

import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';

import { LANGUAGE_STORAGE_KEY, applyLanguage, useLanguageStore } from './lib/i18n/index.js';

/*
 * React Testing Library normally registers this itself, but only when
 * `afterEach` exists as a global — and `vitest.config.ts` runs without
 * `globals: true`. Without this, every test after the first in a given file
 * inherits the previous test's DOM, and queries fail with a misleading
 * "Found multiple elements with the role ..." that points nowhere near the
 * real cause.
 *
 * This is the single place cleanup is registered. Test files must not repeat
 * it. If `globals: true` is ever turned on in `vitest.config.ts`, RTL's own
 * auto-cleanup takes over and this block becomes redundant (harmless, but
 * delete it then).
 */
/**
 * The product defaults to Persian (the owner's language), but the suites assert English
 * unless they opt in, so every test starts in English — before as well as after.
 */
function resetLanguage(): void {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(LANGUAGE_STORAGE_KEY);
    useLanguageStore.setState({ language: 'en' });
    applyLanguage('en');
  }
}

beforeEach(resetLanguage);

afterEach(() => {
  cleanup();
  // The interface language is global state (store + <html lang/dir> + localStorage); put it
  // back to English so a test that switched to Persian cannot leak into the next one.
  // This file is also the setup for the backend (`node`) project, which has no `window`.
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(LANGUAGE_STORAGE_KEY);
    useLanguageStore.setState({ language: 'en' });
    applyLanguage('en');
  }
});

/**
 * jsdom implements neither `ResizeObserver` nor `matchMedia`, but recharts'
 * `ResponsiveContainer` (behind shadcn's `ChartContainer`) constructs a
 * `ResizeObserver` on mount, and Base UI probes `matchMedia` for
 * `prefers-reduced-motion`. Without these stubs, any test that renders the
 * dashboard chart — or any dropdown — dies with a `ReferenceError` before the
 * component's own logic ever runs. Minimal observation-free stand-ins are
 * enough: charts lay out from their `initialDimension`, and no component here
 * re-reads motion preference mid-test.
 */
if (!('ResizeObserver' in globalThis)) {
  globalThis.ResizeObserver = class {
    observe(): void {}
    unobserve(): void {}
    disconnect(): void {}
  } as unknown as typeof ResizeObserver;
}

if (typeof window !== 'undefined' && typeof window.matchMedia !== 'function') {
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })) as typeof window.matchMedia;
}

