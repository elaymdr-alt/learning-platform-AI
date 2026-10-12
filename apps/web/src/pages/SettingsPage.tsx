import { CrownIcon } from '@phosphor-icons/react/Crown';
import { LockIcon } from '@phosphor-icons/react/Lock';
import { SignOutIcon } from '@phosphor-icons/react/SignOut';
import { SparkleIcon } from '@phosphor-icons/react/Sparkle';
import { useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { Button, buttonClasses } from '../components/Button.js';
import { Card } from '../components/Card.js';
import { Badge } from '../components/Badge.js';
import { Separator } from '../components/Separator.js';
import { Switch } from '../components/Switch.js';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/Tabs.js';
import { useAuthStore } from '../lib/auth-store.js';
import { formatDateLong } from '../lib/format.js';
import { LANGUAGE_STORAGE_KEY, useI18n } from '../lib/i18n/index.js';
import {
  DEFAULT_THEME,
  THEME_STORAGE_KEY,
  applyTheme,
  readStoredTheme,
  storeTheme,
  type Theme,
} from '../lib/theme.js';

/**
 * "Settings" — the three things a user can actually change or inspect.
 *
 * Appearance, Account and Data & privacy are tabs rather than one long column
 * because they have genuinely different weights: one is a preference, one is a
 * read-only record, one is a statement about storage. Base UI's `Tabs` gives
 * the arrow-key roving focus and the `tab`/`tabpanel` relationship for free,
 * which three stacked sections would have to fake.
 *
 * The theme toggle is the only control on this page that writes anything, and
 * it writes to `localStorage` alone — see `lib/theme.ts`. There is deliberately
 * no "system" option and no notifications panel: neither has anything behind
 * it today, and MASTER.md's accessibility bar is also a truthfulness bar.
 */

/** A panel's heading and its cards, so all three tabs share one shape. */
function Panel({
  title,
  description,
  children,
}: {
  readonly title: string;
  readonly description: string;
  readonly children: ReactNode;
}): React.JSX.Element {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="font-heading text-h2 text-foreground">{title}</h2>
        {/* `max-w-prose` keeps the measure readable on a wide screen. */}
        <p className="max-w-prose font-body text-body text-muted-foreground">{description}</p>
      </div>
      {children}
    </section>
  );
}

/** A localStorage key, rendered as a chip rather than a `<code>` block. */
function StorageKey({ name }: { readonly name: string }): React.JSX.Element {
  return (
    <span className="rounded bg-muted px-1.5 py-0.5 font-body text-small text-foreground">{name}</span>
  );
}
export function SettingsPage(): React.JSX.Element {
  const user = useAuthStore((state) => state.user);
  const learnerProfiles = useAuthStore((state) => state.learnerProfiles);
  const navigate = useNavigate();
  const { t, rich, label, dateLocale } = useI18n();

  // Seeded from storage so the switch starts where the document already is,
  // then owned here so it stays a controlled input across tab switches.
  const [theme, setTheme] = useState<Theme>(() => readStoredTheme() ?? DEFAULT_THEME);

  const handleThemeChange = (next: Theme): void => {
    setTheme(next);
    applyTheme(next);
    storeTheme(next);
  };

  const handleSignOut = (): void => {
    // `clearSession` goes through the store's persist middleware, so the
    // `novalearn-auth` key is rewritten out of localStorage with it.
    useAuthStore.getState().clearSession();
    // `replace` so Back does not land on the settings page the user just left,
    // which `ProtectedRoute` would bounce straight back here.
    navigate('/login', { replace: true });
  };

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-2">
        <p className="font-body text-small uppercase tracking-[0.18em] text-muted-foreground">{t('settings.eyebrow')}</p>
        <h1 className="font-heading text-h1 text-foreground">{t('settings.title')}</h1>
        <p className="max-w-prose font-body text-body text-muted-foreground">
          {t('settings.intro')}
        </p>
      </header>

      <Tabs defaultValue="appearance">
        <TabsList aria-label={t('settings.tabs.aria')}>
          <TabsTrigger value="appearance">{t('settings.tabs.appearance')}</TabsTrigger>
          <TabsTrigger value="account">{t('settings.tabs.account')}</TabsTrigger>
          <TabsTrigger value="data">{t('settings.tabs.data')}</TabsTrigger>
        </TabsList>

        <TabsContent value="appearance">
          <Panel
            title={t('settings.appearance.title')}
            description={t('settings.appearance.description')}
          >
            <Card>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex min-w-0 max-w-prose flex-col gap-1">
                  {/* `aria-labelledby` rather than wrapping the text in the
                      label: a switch is one control, not a two-part form row. */}
                  <span id="theme-label" className="font-body text-body font-medium text-foreground">
                    {t('settings.theme.label')}
                  </span>
                  <span className="font-body text-small text-muted-foreground">
                    {theme === 'light' ? t('settings.theme.on') : t('settings.theme.off')}
                  </span>
                </div>
                <Switch
                  checked={theme === 'light'}
                  onCheckedChange={(checked) => handleThemeChange(checked ? 'light' : 'dark')}
                  aria-labelledby="theme-label"
                />
              </div>
            </Card>

            <Card padding="sm">
              <p className="flex items-start gap-3 font-body text-small text-muted-foreground">
                <SparkleIcon size={16} weight="regular" className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
                <span>
                  {rich('settings.theme.note', {
                    key: <StorageKey name={THEME_STORAGE_KEY} />,
                    code: <code className="font-body">prefers-color-scheme</code>,
                  })}
                </span>
              </p>
            </Card>
          </Panel>
        </TabsContent>
<TabsContent value="account">
          <Panel
            title={t('settings.account.title')}
            description={t('settings.account.description')}
          >
            <Card>
              {user === undefined ? (
                <p className="font-body text-body text-muted-foreground">
                  {t('settings.account.noSession')}
                </p>
              ) : (
                <dl className="grid gap-4 sm:grid-cols-2">
                  <div className="flex min-w-0 flex-col gap-1">
                    <dt className="font-body text-small text-muted-foreground">{t('settings.account.displayName')}</dt>
                    <dd className="min-w-0 break-words font-body text-body text-foreground">
                      {user.display_name}
                    </dd>
                  </div>
                  <div className="flex min-w-0 flex-col gap-1">
                    <dt className="font-body text-small text-muted-foreground">{t('settings.account.email')}</dt>
                    <dd className="min-w-0 break-words font-body text-body text-foreground">
                      {user.email}
                    </dd>
                  </div>
                  <div className="flex min-w-0 flex-col gap-1">
                    <dt className="font-body text-small text-muted-foreground">{t('settings.account.memberSince')}</dt>
                    <dd className="min-w-0 font-body text-body text-foreground">
                      {formatDateLong(user.created_at, dateLocale)}
                    </dd>
                  </div>
                  <div className="flex min-w-0 flex-col gap-1">
                    <dt className="font-body text-small text-muted-foreground">{t('settings.account.status')}</dt>
                    <dd className="min-w-0">
                      <Badge variant="outline">
                        {label('status', user.status)}
                      </Badge>
                    </dd>
                  </div>
                </dl>
              )}
            </Card>

            <Card>
              <h3 className="font-heading text-h3 text-foreground">{t('settings.profiles.title')}</h3>
              <p className="mt-1 font-body text-small text-muted-foreground">
                {learnerProfiles.length === 0
                  ? t('settings.profiles.none')
                  : t('settings.profiles.count', { count: learnerProfiles.length })}
              </p>
              <ul className="mt-4 flex flex-col gap-2">
                {learnerProfiles.map((profile, index) => (
                  <li
                    key={profile.learner_id}
                    className="flex flex-wrap items-baseline justify-between gap-2 border-t border-border pt-2"
                  >
                    <span className="font-body text-body text-foreground">{t('settings.profiles.item', { index: index + 1 })}</span>
                    <span className="min-w-0 break-all font-body text-small text-muted-foreground">
                      {profile.learner_id} · {profile.timezone}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>

            <Card padding="sm">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="max-w-prose font-body text-small text-muted-foreground">
                  {t('settings.signOut.note')}
                </p>
                <Button variant="secondary" onClick={handleSignOut}>
                  <SignOutIcon size={16} weight="regular" aria-hidden="true" />
                  {t('settings.signOut.button')}
                </Button>
              </div>
            </Card>
          </Panel>
        </TabsContent>
<TabsContent value="data">
          <Panel
            title={t('settings.data.title')}
            description={t('settings.data.description')}
          >
            <Card>
              <h3 className="font-heading text-h3 text-foreground">
                <span className="flex items-center gap-2">
                  <LockIcon size={18} weight="regular" className="text-accent" aria-hidden="true" />
                  {t('settings.data.browser')}
                </span>
              </h3>
              <Separator className="my-4" />
              <dl className="flex flex-col gap-4">
                <div className="flex flex-col gap-1">
                  <dt className="flex flex-wrap items-center gap-2 font-body text-body font-medium text-foreground">
                    <StorageKey name="novalearn-auth" />
                    {t('settings.data.session.title')}
                  </dt>
                  <dd className="font-body text-small text-muted-foreground">
                    {t('settings.data.session.body')}
                  </dd>
                </div>
                <div className="flex flex-col gap-1">
                  <dt className="flex flex-wrap items-center gap-2 font-body text-body font-medium text-foreground">
                    <StorageKey name={THEME_STORAGE_KEY} />
                    {t('settings.data.display.title')}
                  </dt>
                  <dd className="font-body text-small text-muted-foreground">
                    {rich('settings.data.display.body', {
                      light: <code className="font-body">light</code>,
                      dark: <code className="font-body">dark</code>,
                    })}
                  </dd>
                </div>
                <div className="flex flex-col gap-1">
                  <dt className="flex flex-wrap items-center gap-2 font-body text-body font-medium text-foreground">
                    <StorageKey name={LANGUAGE_STORAGE_KEY} />
                    {t('settings.data.language.title')}
                  </dt>
                  <dd className="font-body text-small text-muted-foreground">
                    {rich('settings.data.language.body', {
                      en: <code className="font-body">en</code>,
                      fa: <code className="font-body">fa</code>,
                    })}
                  </dd>
                </div>
              </dl>
            </Card>

            <Card>
              <h3 className="font-heading text-h3 text-foreground">{t('settings.data.api.title')}</h3>
              <Separator className="my-4" />
              <p className="font-body text-small text-muted-foreground">
                {t('settings.data.api.body')}
              </p>
              <Link to="/app/pricing" className={`${buttonClasses('ghost')} mt-4`}>
                <CrownIcon size={16} weight="regular" aria-hidden="true" />
                {t('settings.data.plans')}
              </Link>
            </Card>
          </Panel>
        </TabsContent>
      </Tabs>
    </div>
  );
}