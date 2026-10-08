/**
 * The light/dark preference, and the only place it is stored or applied.
 *
 * `tokens.css` declares the *dark* palette on `:root` and re-declares the light
 * one under `:root[data-theme='light']`, with `@custom-variant dark
 * (&:where([data-theme=dark], [data-theme=dark] *))` driving every `dark:`
 * utility. So flipping the theme is one attribute on the document element —
 * which is why this module exists: the attribute, the storage key and the
 * fallback belong together, or a second writer would drift from the first.
 *
 * There is deliberately no "system" option. `tokens.css` has no
 * `prefers-color-scheme` branch, so offering one would be a control that looks
 * like it works and then doesn't; dark is the design's native state (MASTER.md
 * is a "dark-inverted" system) and light is the deliberate opt-in.
 */

/** Dark is the default because it is what the stylesheet ships without an attribute. */
export const DEFAULT_THEME = 'dark';

export type Theme = typeof DEFAULT_THEME | 'light';

/** Kept public so the Data & privacy panel can name the real key it writes. */
export const THEME_STORAGE_KEY = 'novalearn-theme';

/** Reads the stored preference, or `undefined` for absent/garbage/storage-denied. */
export function readStoredTheme(): Theme | undefined {
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    return raw === 'light' || raw === 'dark' ? raw : undefined;
  } catch {
    // Private browsing and blocked third-party storage both throw here. The
    // theme still works for this page view; it just will not be remembered.
    return undefined;
  }
}

/** Writes the attribute `tokens.css` keys the light palette off. */
export function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
}

/** Remembers the choice for the next visit. Never throws. */
export function storeTheme(theme: Theme): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // See `readStoredTheme`: an unwritable store degrades to "not remembered".
  }
}

/**
 * Applies the stored theme and reports which one won.
 *
 * Called from `main.tsx` *before* `createRoot`, not from a component effect:
 * React commits the first paint after that call anyway, so doing it inside an
 * effect would show one dark frame to a light-theme user before the flip.
 */
export function initTheme(): Theme {
  const theme = readStoredTheme() ?? DEFAULT_THEME;
  applyTheme(theme);
  return theme;
}