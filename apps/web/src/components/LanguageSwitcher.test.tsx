import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { LANGUAGE_STORAGE_KEY, useLanguageStore } from '../lib/i18n/index.js';
import { LanguageSwitcher } from './LanguageSwitcher.js';

describe('LanguageSwitcher', () => {
  it('names each language in itself and marks the active one', () => {
    render(<LanguageSwitcher />);

    expect(screen.getByRole('button', { name: 'English' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'فارسی' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('is a labelled group whose name follows the active language', async () => {
    const user = userEvent.setup();
    render(<LanguageSwitcher />);
    expect(screen.getByRole('group', { name: 'Language' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'فارسی' }));

    expect(screen.getByRole('group', { name: 'زبان' })).toBeInTheDocument();
  });

  it('switches to Persian: right-to-left document, remembered choice, Persian button active', async () => {
    const user = userEvent.setup();
    render(<LanguageSwitcher />);

    await user.click(screen.getByRole('button', { name: 'فارسی' }));

    expect(useLanguageStore.getState().language).toBe('fa');
    expect(document.documentElement.lang).toBe('fa');
    expect(document.documentElement.dir).toBe('rtl');
    expect(window.localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('fa');
    expect(screen.getByRole('button', { name: 'فارسی' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('switches back to English', async () => {
    const user = userEvent.setup();
    useLanguageStore.getState().setLanguage('fa');
    render(<LanguageSwitcher />);

    await user.click(screen.getByRole('button', { name: 'English' }));

    expect(document.documentElement.dir).toBe('ltr');
    expect(screen.getByRole('button', { name: 'English' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('lets a screen reader pronounce each name in its own language', () => {
    render(<LanguageSwitcher />);

    expect(screen.getByRole('button', { name: 'فارسی' })).toHaveAttribute('lang', 'fa');
    expect(screen.getByRole('button', { name: 'English' })).toHaveAttribute('lang', 'en');
  });
});
