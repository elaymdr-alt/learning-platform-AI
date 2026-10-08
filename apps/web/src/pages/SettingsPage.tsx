import { CrownIcon } from '@phosphor-icons/react/Crown';
import { LockIcon } from '@phosphor-icons/react/Lock';
import { SignOutIcon } from '@phosphor-icons/react/SignOut';
import { SparkleIcon } from '@phosphor-icons/react/Sparkle';
import { useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { Button, buttonClasses } from '../components/Button.js';
import { Card } from '../components/Card.js';
import { Badge } from '../components/ui/badge.js';
import { Separator } from '../components/ui/separator.js';
import { Switch } from '../components/ui/switch.js';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs.js';
import { useAuthStore } from '../lib/auth-store.js';
import { formatDateLong } from '../lib/format.js';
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
        <p className="font-body text-small uppercase tracking-[0.18em] text-muted-foreground">Settings</p>
        <h1 className="font-heading text-h1 text-foreground">Your account, your call</h1>
        <p className="max-w-prose font-body text-body text-muted-foreground">
          Appearance is the only preference you can change here, and it is remembered on this
          device. Everything else is shown as your account record holds it.
        </p>
      </header>

      <Tabs defaultValue="appearance">
        <TabsList aria-label="Settings sections">
          <TabsTrigger value="appearance">Appearance</TabsTrigger>
          <TabsTrigger value="account">Account</TabsTrigger>
          <TabsTrigger value="data">Data &amp; privacy</TabsTrigger>
        </TabsList>

        <TabsContent value="appearance">
          <Panel
            title="Appearance"
            description="NovaLearn is dark by design — MASTER.md treats the palette as dark-inverted, so the warm greys and single gold accent are tuned for it. Light inverts the same tokens and keeps every other rule intact."
          >
            <Card>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex min-w-0 max-w-prose flex-col gap-1">
                  {/* `aria-labelledby` rather than wrapping the text in the
                      label: a switch is one control, not a two-part form row. */}
                  <span id="theme-label" className="font-body text-body font-medium text-foreground">
                    Light theme
                  </span>
                  <span className="font-body text-small text-muted-foreground">
                    {theme === 'light'
                      ? 'Light is on. Turning this off returns the page to the dark palette.'
                      : 'Off. Turning this on applies the light palette immediately.'}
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
                  The choice is written to the <StorageKey name={THEME_STORAGE_KEY} /> key in this
                  browser and read back before the first render, so it survives a reload without a
                  dark flash. There is no system option, because the stylesheet has no{' '}
                  <code className="font-body">prefers-color-scheme</code> branch to follow.
                </span>
              </p>
            </Card>
          </Panel>
        </TabsContent>
<TabsContent value="account">
          <Panel
            title="Account"
            description="The identity NovaLearn has on file for you. These come from the auth record and are not editable here — the API has no update route to send an edit to."
          >
            <Card>
              {user === undefined ? (
                <p className="font-body text-body text-muted-foreground">
                  No session is stored in this browser, so there is no account record to show.
                </p>
              ) : (
                <dl className="grid gap-4 sm:grid-cols-2">
                  <div className="flex min-w-0 flex-col gap-1">
                    <dt className="font-body text-small text-muted-foreground">Display name</dt>
                    <dd className="min-w-0 break-words font-body text-body text-foreground">
                      {user.display_name}
                    </dd>
                  </div>
                  <div className="flex min-w-0 flex-col gap-1">
                    <dt className="font-body text-small text-muted-foreground">Email address</dt>
                    <dd className="min-w-0 break-words font-body text-body text-foreground">
                      {user.email}
                    </dd>
                  </div>
                  <div className="flex min-w-0 flex-col gap-1">
                    <dt className="font-body text-small text-muted-foreground">Member since</dt>
                    <dd className="min-w-0 font-body text-body text-foreground">
                      {formatDateLong(user.created_at)}
                    </dd>
                  </div>
                  <div className="flex min-w-0 flex-col gap-1">
                    <dt className="font-body text-small text-muted-foreground">Status</dt>
                    <dd className="min-w-0">
                      <Badge variant="outline">
                        {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
                      </Badge>
                    </dd>
                  </div>
                </dl>
              )}
            </Card>

            <Card>
              <h3 className="font-heading text-h3 text-foreground">Learner profiles</h3>
              <p className="mt-1 font-body text-small text-muted-foreground">
                {learnerProfiles.length === 0
                  ? 'No learner profile has been issued for this account.'
                  : `${learnerProfiles.length} on this account. Each scopes its own mastery and evidence.`}
              </p>
              <ul className="mt-4 flex flex-col gap-2">
                {learnerProfiles.map((profile, index) => (
                  <li
                    key={profile.learner_id}
                    className="flex flex-wrap items-baseline justify-between gap-2 border-t border-border pt-2"
                  >
                    <span className="font-body text-body text-foreground">Profile {index + 1}</span>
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
                  Signing out clears this browser's session and sends you to the sign-in page. The
                  theme choice is kept — it is a display preference, not part of your identity.
                </p>
                <Button variant="secondary" onClick={handleSignOut}>
                  <SignOutIcon size={16} weight="regular" aria-hidden="true" />
                  Sign out
                </Button>
              </div>
            </Card>
          </Panel>
        </TabsContent>
<TabsContent value="data">
          <Panel
            title="Data & privacy"
            description="Where your data lives at rest. This build keeps your session in the browser and reads everything else from the NovaLearn API over TLS — there is no analytics script, no third-party tracker and no advertising identifier anywhere in the app."
          >
            <Card>
              <h3 className="font-heading text-h3 text-foreground">
                <span className="flex items-center gap-2">
                  <LockIcon size={18} weight="regular" className="text-accent" aria-hidden="true" />
                  Kept in this browser
                </span>
              </h3>
              <Separator className="my-4" />
              <dl className="flex flex-col gap-4">
                <div className="flex flex-col gap-1">
                  <dt className="flex flex-wrap items-center gap-2 font-body text-body font-medium text-foreground">
                    <StorageKey name="novalearn-auth" />
                    Session and account
                  </dt>
                  <dd className="font-body text-small text-muted-foreground">
                    Your bearer token, display name, email, status and learner profile ids, written
                    by zustand's persist middleware on sign-in and removed when you sign out.
                  </dd>
                </div>
                <div className="flex flex-col gap-1">
                  <dt className="flex flex-wrap items-center gap-2 font-body text-body font-medium text-foreground">
                    <StorageKey name={THEME_STORAGE_KEY} />
                    Display preference
                  </dt>
                  <dd className="font-body text-small text-muted-foreground">
                    One word, <code className="font-body">light</code> or{' '}
                    <code className="font-body">dark</code>. Yours alone; nothing is sent with it.
                  </dd>
                </div>
              </dl>
            </Card>

            <Card>
              <h3 className="font-heading text-h3 text-foreground">Read from the NovaLearn API</h3>
              <Separator className="my-4" />
              <p className="font-body text-small text-muted-foreground">
                Mastery state, evidence you submit and the next action NovaLearn recommends for
                your learner profile are all fetched from the API for display only. None of it is
                written back from this page.
              </p>
              <Link to="/app/pricing" className={`${buttonClasses('ghost')} mt-4`}>
                <CrownIcon size={16} weight="regular" aria-hidden="true" />
                See what each plan includes
              </Link>
            </Card>
          </Panel>
        </TabsContent>
      </Tabs>
    </div>
  );
}