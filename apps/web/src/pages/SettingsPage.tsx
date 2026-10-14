import { useState } from 'react';

import { Card } from '../components/Card.js';
import { Switch } from '../components/Switch.js';
import { useI18n } from '../lib/i18n/index.js';
import {
  DEFAULT_THEME,
  applyTheme,
  readStoredTheme,
  storeTheme,
  type Theme,
} from '../lib/theme.js';

/**
 * "Settings" for a single-user local install: appearance only. There is no
 * account, plan or sign-out because the platform runs locally for one person.
 * The theme is kept in `localStorage` alone — see `lib/theme.ts`.
 */
export function SettingsPage(): React.JSX.Element {
  const { t } = useI18n();
  const [theme, setTheme] = useState<Theme>(() => readStoredTheme() ?? DEFAULT_THEME);

  const handleThemeChange = (next: Theme): void => {
    setTheme(next);
    applyTheme(next);
    storeTheme(next);
  };

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <header>
        <h1 className="font-heading text-h1 text-foreground">{t('settings.title')}</h1>
        <p className="mt-1 text-muted-foreground">{t('settings.appearance.description')}</p>
      </header>
      <Card>
        <div className="flex items-start justify-between gap-4">
          <div>
            <span id="theme-label" className="font-body text-body font-medium text-foreground">
              {t('settings.theme.label')}
            </span>
            <p className="mt-1 text-small text-muted-foreground">
              {theme === 'light' ? t('settings.theme.on') : t('settings.theme.off')}
            </p>
          </div>
          <Switch
            checked={theme === 'light'}
            onCheckedChange={(checked) => handleThemeChange(checked ? 'light' : 'dark')}
            aria-labelledby="theme-label"
          />
        </div>
      </Card>
    </div>
  );
}
