import { createElement, Fragment, type ReactNode } from 'react';
import { create } from 'zustand';

import { en, type MessageKey, type Messages } from './en.js';
import { fa } from './fa.js';
import { labelFor as labelForLanguage, type LabelGroup } from './labels.js';

/**
 * The interface language, and the only place it is stored, applied or translated through.
 *
 * Mirrors `lib/theme.ts`: one attribute on the document element (`lang` + `dir`), one storage
 * key, one fallback, kept together so a second writer cannot drift from the first. The store is
 * global rather than a React context so any component — and any test — can read it without a
 * provider.
 *
 * Only English and Persian exist. Persian is right-to-left; numerals stay Latin in both, by
 * owner decision. The signed-out pages are English-only and opt out locally (`dir`/`lang` on
 * their root element), not here.
 */

export type Language = 'en' | 'fa';

export const LANGUAGES: readonly Language[] = ['en', 'fa'];
export const DEFAULT_LANGUAGE: Language = 'fa';

/** Public so the Data & privacy panel can name the real key it writes. */
export const LANGUAGE_STORAGE_KEY = 'novalearn-language';

const CATALOGUES: Readonly<Record<Language, Messages>> = { en, fa };

export function directionOf(language: Language): 'ltr' | 'rtl' {
  return language === 'fa' ? 'rtl' : 'ltr';
}

/**
 * Locale for dates. Persian uses the Gregorian calendar with Latin digits: a bare `fa` locale
 * would switch to the Solar Hijri calendar and Persian numerals, which is not what was chosen.
 * English follows the browser (`undefined`), as before.
 */
export function dateLocaleOf(language: Language): string | undefined {
  return language === 'fa' ? 'fa-u-ca-gregory-nu-latn' : undefined;
}

function isLanguage(value: unknown): value is Language {
  return value === 'en' || value === 'fa';
}

/** The stored preference, or `undefined` for absent/garbage/storage-denied. */
export function readStoredLanguage(): Language | undefined {
  try {
    const raw = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return isLanguage(raw) ? raw : undefined;
  } catch {
    // Private browsing and blocked storage throw here: the language still works for this
    // page view, it just is not remembered.
    return undefined;
  }
}

/** Remembers the choice for the next visit. Never throws. */
export function storeLanguage(language: Language): void {
  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  } catch {
    // See `readStoredLanguage`.
  }
}

/** Stored choice, else the browser's language (Persian → `fa`), else English. */
export function detectLanguage(): Language {
  const stored = readStoredLanguage();
  if (stored !== undefined) return stored;
  const preferred = typeof navigator === 'undefined' ? undefined : navigator.language;
  return typeof preferred === 'string' && preferred.toLowerCase().startsWith('fa') ? 'fa' : DEFAULT_LANGUAGE;
}

/** Writes the two attributes the stylesheet and the browser's text layout key off. */
export function applyLanguage(language: Language): void {
  document.documentElement.lang = language;
  document.documentElement.dir = directionOf(language);
}

interface LanguageState {
  readonly language: Language;
  readonly setLanguage: (language: Language) => void;
}

export const useLanguageStore = create<LanguageState>()((set) => ({
  language: detectLanguage(),
  setLanguage: (language) => {
    applyLanguage(language);
    storeLanguage(language);
    set({ language });
  },
}));

/**
 * Applies the chosen language and reports which one won.
 *
 * Called from `main.tsx` before `createRoot`, like `initTheme`, so the first paint is already in
 * the right direction instead of flipping after mount.
 */
export function initLanguage(): Language {
  const { language } = useLanguageStore.getState();
  applyLanguage(language);
  return language;
}

const PLACEHOLDER = /\{(\w+)\}/g;

/** Looks up `key` and fills `{name}` placeholders. A missing parameter stays visible as `{name}`. */
export function translate(
  language: Language,
  key: MessageKey,
  params: Readonly<Record<string, string | number>> = {},
): string {
  return CATALOGUES[language][key].replace(PLACEHOLDER, (whole, name: string) => {
    const value = params[name];
    return value === undefined ? whole : String(value);
  });
}

/**
 * Like `translate`, but placeholders are filled with React nodes (a chip, a `<code>`, a bold
 * span). Keeping the whole sentence in one message lets each language order the pieces itself.
 */
export function translateRich(
  language: Language,
  key: MessageKey,
  nodes: Readonly<Record<string, ReactNode>>,
): ReactNode {
  const parts = CATALOGUES[language][key].split(/(\{\w+\})/).map((part) => {
    const name = /^\{(\w+)\}$/.exec(part)?.[1];
    return name !== undefined && name in nodes ? nodes[name] : part;
  });
  return createElement(Fragment, null, ...parts);
}

export interface I18n {
  readonly language: Language;
  readonly dir: 'ltr' | 'rtl';
  readonly setLanguage: (language: Language) => void;
  readonly t: (key: MessageKey, params?: Readonly<Record<string, string | number>>) => string;
  readonly rich: (key: MessageKey, nodes: Readonly<Record<string, ReactNode>>) => ReactNode;
  /** Display name of a server enumeration value (`label('domain', 'python')`). */
  readonly label: (group: LabelGroup, value: string) => string;
  /** The `locale` argument for `toLocaleDateString`. */
  readonly dateLocale: string | undefined;
}

/** The translation helpers for the current language; re-renders the caller when it changes. */
export function useI18n(): I18n {
  const language = useLanguageStore((state) => state.language);
  const setLanguage = useLanguageStore((state) => state.setLanguage);

  return {
    language,
    dir: directionOf(language),
    setLanguage,
    t: (key, params) => translate(language, key, params),
    rich: (key, nodes) => translateRich(language, key, nodes),
    label: (group, value) => labelForLanguage(language, group, value),
    dateLocale: dateLocaleOf(language),
  };
}

export { type MessageKey } from './en.js';
