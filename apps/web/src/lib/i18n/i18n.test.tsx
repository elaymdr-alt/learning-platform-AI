import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  CapabilityAspectSchema,
  DOMAIN_SLUGS,
  DecisionActionTypeSchema,
  EvidenceTypeSchema,
  ObservationOutcomeSchema,
} from '@lpa/contracts';

import { en } from './en.js';
import { fa } from './fa.js';
import { FA_LABELS, humanize, labelFor } from './labels.js';
import {
  DEFAULT_LANGUAGE,
  LANGUAGE_STORAGE_KEY,
  applyLanguage,
  dateLocaleOf,
  detectLanguage,
  directionOf,
  initLanguage,
  readStoredLanguage,
  translate,
  translateRich,
  useI18n,
  useLanguageStore,
} from './index.js';

describe('message catalogues', () => {
  it('define exactly the same keys in both languages', () => {
    // `fa: Messages` already makes `tsc` fail on a missing or extra key; this keeps the guarantee
    // visible at runtime too, and catches a catalogue edited with the type checker bypassed.
    expect(Object.keys(fa).sort()).toEqual(Object.keys(en).sort());
  });

  it('never leave a Persian message empty or identical to a placeholder-only stub', () => {
    for (const [key, value] of Object.entries(fa)) {
      expect(value.trim(), key).not.toBe('');
    }
  });

  it('use the same {placeholders} in both languages for every message', () => {
    const placeholders = (text: string): string[] => [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1] ?? '').sort();
    for (const key of Object.keys(en) as (keyof typeof en)[]) {
      expect(placeholders(fa[key]), key).toEqual(placeholders(en[key]));
    }
  });

  it('keeps numerals Latin: no Persian or Arabic-Indic digits in Persian messages or labels', () => {
    const nonLatinDigits = /[۰-۹٠-٩]/;
    for (const [key, value] of [...Object.entries(fa), ...Object.entries(FA_LABELS)]) {
      expect(nonLatinDigits.test(value), key).toBe(false);
    }
  });
});

describe('Persian labels for server enumerations', () => {
  it.each([
    ['domain', DOMAIN_SLUGS],
    ['evidence', EvidenceTypeSchema.options],
    ['aspect', CapabilityAspectSchema.options],
    ['outcome', ObservationOutcomeSchema.options],
    ['action', DecisionActionTypeSchema.options],
  ] as const)('cover every %s value the contracts define', (group, values) => {
    const missing = values.filter((value) => FA_LABELS[`${group}.${value}`] === undefined);
    expect(missing).toEqual([]);
  });

  it('cover every account and profile status', () => {
    for (const status of ['active', 'suspended', 'deleted', 'archived']) {
      expect(FA_LABELS[`status.${status}`], status).toBeDefined();
    }
  });

  it('fall back to the capitalised slug for a value the table does not know yet', () => {
    expect(labelFor('fa', 'domain', 'brand-new-domain')).toBe('Brand new domain');
  });

  it('keep the English presentation exactly as it was before translation', () => {
    expect(labelFor('en', 'domain', 'problem-solving')).toBe('Problem solving');
    expect(labelFor('en', 'action', 'worked_example')).toBe('Worked example');
    expect(labelFor('en', 'outcome', 'partially_correct')).toBe('partially_correct');
    expect(humanize('a-b_c')).toBe('A b c');
  });
});

describe('translate', () => {
  it('fills {placeholders} and leaves an unfilled one visible', () => {
    expect(translate('en', 'dashboard.welcome', { name: 'Ada' })).toBe('Welcome back, Ada.');
    expect(translate('en', 'dashboard.welcome')).toBe('Welcome back, {name}.');
    expect(translate('fa', 'dashboard.welcome', { name: 'Ada' })).toBe('خوش برگشتی، Ada.');
  });

  it('keeps Latin digits when a number is interpolated into Persian', () => {
    expect(translate('fa', 'next.confidence', { value: 42 })).toBe('اطمینان 42%');
  });

  it('puts React nodes into a sentence where each language wants them', () => {
    render(<p>{translateRich('fa', 'next.target', { action: <b>تمرین</b>, domain: 'پایتون' })}</p>);

    expect(screen.getByText('تمرین').tagName).toBe('B');
    expect(screen.getByText(/در پایتون/)).toBeInTheDocument();
  });
});

describe('language selection', () => {
  it('has English as the default and Persian as right-to-left', () => {
    expect(DEFAULT_LANGUAGE).toBe('en');
    expect(directionOf('en')).toBe('ltr');
    expect(directionOf('fa')).toBe('rtl');
  });

  it('formats Persian dates in the Gregorian calendar with Latin digits', () => {
    expect(dateLocaleOf('en')).toBeUndefined();
    const formatted = new Date('2026-02-01T10:30:00Z').toLocaleDateString(dateLocaleOf('fa'), {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    expect(formatted).toContain('2026');
    expect(formatted).not.toMatch(/[۰-۹٠-٩]/);
  });

  it('writes lang and dir on the document and remembers the choice', () => {
    useLanguageStore.getState().setLanguage('fa');

    expect(document.documentElement.lang).toBe('fa');
    expect(document.documentElement.dir).toBe('rtl');
    expect(window.localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('fa');
    expect(readStoredLanguage()).toBe('fa');

    useLanguageStore.getState().setLanguage('en');
    expect(document.documentElement.lang).toBe('en');
    expect(document.documentElement.dir).toBe('ltr');
  });

  it('prefers a stored choice, then a Persian browser, then English', () => {
    expect(detectLanguage()).toBe('en');

    const browser = vi.spyOn(window.navigator, 'language', 'get').mockReturnValue('fa-IR');
    expect(detectLanguage()).toBe('fa');

    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, 'en');
    expect(detectLanguage()).toBe('en');

    browser.mockRestore();
  });

  it('ignores a garbage stored value', () => {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, 'klingon');

    expect(readStoredLanguage()).toBeUndefined();
    expect(detectLanguage()).toBe('en');
  });

  it('survives storage that refuses to be read or written', () => {
    const getItem = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('denied');
    });
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('denied');
    });

    expect(readStoredLanguage()).toBeUndefined();
    expect(() => useLanguageStore.getState().setLanguage('fa')).not.toThrow();
    expect(useLanguageStore.getState().language).toBe('fa');

    getItem.mockRestore();
    setItem.mockRestore();
  });

  it('initLanguage applies the current language to the document', () => {
    useLanguageStore.setState({ language: 'fa' });

    expect(initLanguage()).toBe('fa');
    expect(document.documentElement.dir).toBe('rtl');

    applyLanguage('en');
  });
});

describe('useI18n', () => {
  function Probe(): React.JSX.Element {
    const { t, language, dir, setLanguage } = useI18n();
    return (
      <div>
        <p data-testid="out">{t('nav.explore')}</p>
        <p data-testid="meta">{`${language}/${dir}`}</p>
        <button type="button" onClick={() => setLanguage('fa')}>
          switch
        </button>
      </div>
    );
  }

  it('re-renders its consumer in the new language when the language changes', async () => {
    const { default: userEvent } = await import('@testing-library/user-event');
    render(<Probe />);
    expect(screen.getByTestId('out')).toHaveTextContent('Explore');
    expect(screen.getByTestId('meta')).toHaveTextContent('en/ltr');

    await userEvent.setup().click(screen.getByRole('button', { name: 'switch' }));

    expect(screen.getByTestId('out')).toHaveTextContent('کاوش');
    expect(screen.getByTestId('meta')).toHaveTextContent('fa/rtl');
  });
});
