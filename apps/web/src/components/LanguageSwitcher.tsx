import { LANGUAGES, useI18n, type Language } from '../lib/i18n/index.js';

/** Each language is named in itself, so a reader can find theirs whichever one is active. */
const NATIVE_NAMES: Readonly<Record<Language, string>> = {
  en: 'English',
  fa: 'فارسی',
};

/**
 * The language switch: one button per language, the active one marked with `aria-pressed`.
 *
 * Two buttons rather than a dropdown because there are only two choices and both should be one
 * click away. Each button carries its own `lang`/`dir` so a screen reader pronounces "فارسی" in
 * Persian even while the page is English. The group's name follows the active language.
 */
export function LanguageSwitcher(): React.JSX.Element {
  const { language, setLanguage, t } = useI18n();

  return (
    <div role="group" aria-label={t('common.language')} className="flex items-center gap-1">
      {LANGUAGES.map((code) => {
        const active = code === language;
        return (
          <button
            key={code}
            type="button"
            lang={code}
            dir={code === 'fa' ? 'rtl' : 'ltr'}
            aria-pressed={active}
            onClick={() => setLanguage(code)}
            className={`flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-md px-3 font-body text-small transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
              active ? 'bg-muted text-foreground' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {NATIVE_NAMES[code]}
          </button>
        );
      })}
    </div>
  );
}
