import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DEFAULT_THEME, THEME_STORAGE_KEY, applyTheme, initTheme, readStoredTheme, storeTheme } from './theme.js';

/**
 * The tests below drive the real jsdom `localStorage` rather than a mock, because
 * the failure this module is built to survive — a store that throws — only shows
 * up if the read and the write go through the same object the browser gives us.
 * `vi.spyOn(Storage.prototype, …)` is what makes the "denied" cases expressible.
 */

/** The attribute `tokens.css` keys the light palette off. */
function currentAttribute(): string | undefined {
  return document.documentElement.dataset.theme;
}

/** Puts it back, so one test's theme cannot decide the next one's. */
function resetDocumentTheme(): void {
  delete document.documentElement.dataset.theme;
}

describe('theme', () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetDocumentTheme();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
    resetDocumentTheme();
  });

  it('falls back to dark when nothing is stored', () => {
    expect(readStoredTheme()).toBeUndefined();
    expect(initTheme()).toBe(DEFAULT_THEME);
    expect(currentAttribute()).toBe('dark');
  });

  it('reads back a stored preference and applies it', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'light');

    expect(readStoredTheme()).toBe('light');
    expect(initTheme()).toBe('light');
    expect(currentAttribute()).toBe('light');
  });

  it('ignores a value that is not a theme, rather than writing it onto the document', () => {
    // A hand-edited or older-format key must not become `data-theme="sepia"`:
    // tokens.css only has rules for dark and light, so that would blank the page
    // back to the unstyled default.
    window.localStorage.setItem(THEME_STORAGE_KEY, 'sepia');

    expect(readStoredTheme()).toBeUndefined();
    expect(initTheme()).toBe('dark');
  });

  it('remembers the choice under the key the settings page names', () => {
    storeTheme('light');

    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
  });

  it('still applies the theme when the store is unreadable', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('storage is denied');
    });

    expect(readStoredTheme()).toBeUndefined();
    expect(initTheme()).toBe('dark');
  });

  it('does not throw when the store cannot be written to', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota exceeded');
    });

    // The page view must still be themed; it just is not remembered.
    expect(() => storeTheme('light')).not.toThrow();
    expect(() => applyTheme('light')).not.toThrow();
    expect(currentAttribute()).toBe('light');
  });
});