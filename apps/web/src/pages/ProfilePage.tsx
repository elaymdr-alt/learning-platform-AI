import { ArrowRightIcon } from '@phosphor-icons/react/ArrowRight';
import { CrownIcon } from '@phosphor-icons/react/Crown';
import { GearIcon } from '@phosphor-icons/react/Gear';
import { IdentificationCardIcon } from '@phosphor-icons/react/IdentificationCard';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

import { buttonClasses } from '../components/Button.js';
import { Card } from '../components/Card.js';
import { EmptyState } from '../components/EmptyState.js';
import { Avatar, AvatarFallback } from '../components/ui/avatar.js';
import { Badge } from '../components/ui/badge.js';
import { useAuthStore } from '../lib/auth-store.js';
import { formatDateLong, initialsOf } from '../lib/format.js';

/**
 * "Profile" — who you are, read straight from the session.
 *
 * Everything on this page comes out of the persisted auth store, so it needs no
 * request of its own. That is a deliberate limit rather than an omission: the
 * API exposes exactly the user record `POST /v1/auth/signup`, `…/login` and
 * `GET /v1/auth/me` already return, and there is no "update profile" route to
 * send an edit to. Rendering a form whose Save button had nowhere to go would
 * be the one dishonest control in the app, so the values are presented as the
 * record they are — read-only, and labelled as such.
 *
 * It also stays prop-less: `App.tsx` routes it bare inside `AppShell`, like
 * every other page here.
 */

/** `active` → `Active`. Server status values are already lowercase. */
function humanizeStatus(status: string): string {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

/** One `<dt>`/`<dd>` pair. HTML allows a `<div>` to group them inside a `<dl>`. */
function Detail({ term, children }: { readonly term: string; readonly children: ReactNode }): React.JSX.Element {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <dt className="font-body text-small text-muted-foreground">{term}</dt>
      <dd className="min-w-0 break-words font-body text-body text-foreground">{children}</dd>
    </div>
  );
}

export function ProfilePage(): React.JSX.Element {
  const user = useAuthStore((state) => state.user);
  const learnerProfiles = useAuthStore((state) => state.learnerProfiles);

  // `ProtectedRoute` has already established a token, and the store writes the
  // token and the user in one `setSession`, so `user` is normally present. The
  // fallbacks are here because a missing user must not take the whole route
  // down with it — an empty heading still beats a blank page.
  const displayName = user?.display_name;

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-2">
        {/* Uppercase + wide tracking is MASTER.md's eyebrow treatment for the
            label above a serif heading. */}
        <p className="font-body text-small uppercase tracking-[0.18em] text-muted-foreground">Profile</p>
        <h1 className="font-heading text-h1 text-foreground">{displayName ?? 'Your account'}</h1>
        {user !== undefined && (
          <p className="font-body text-body text-muted-foreground">{user.email}</p>
        )}
<Card>
        <div className="flex flex-wrap items-center gap-5">
          <Avatar size="lg">
            {/* No `AvatarImage`: there is no avatar upload or URL in the user
                record, so initials are the whole of it. `AvatarFallback`
                renders immediately rather than after a failed load. */}
            <AvatarFallback className="bg-accent/15 text-accent">
              {displayName === undefined ? '?' : initialsOf(displayName)}
            </AvatarFallback>
          </Avatar>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <p className="font-body text-body text-foreground">
              {displayName === undefined ? 'Not signed in' : displayName}
            </p>
            <p className="font-body text-small text-muted-foreground">
              {user === undefined
                ? 'No session is stored in this browser.'
                : `Member since ${formatDateLong(user.created_at)}`}
            </p>
          </div>
          {user !== undefined && <Badge variant="outline">{humanizeStatus(user.status)}</Badge>}
        </div>
      </Card>

      {user !== undefined && (
        <section aria-labelledby="account-heading">
          <h2 id="account-heading" className="sr-only">
            Account details
          </h2>
          <Card>
            <dl className="grid gap-4 sm:grid-cols-2">
              <Detail term="Display name">{user.display_name}</Detail>
              <Detail term="Email address">{user.email}</Detail>
              <Detail term="Account status">{humanizeStatus(user.status)}</Detail>
              <Detail term="Member since">{formatDateLong(user.created_at)}</Detail>
              <Detail term="User ID">{user.user_id}</Detail>
            </dl>
            <p className="mt-5 border-t border-border pt-4 font-body text-small text-muted-foreground">
              These values come from your account record and are shown as stored. Editing them
              arrives with the account API — there is nothing to save to today.
            </p>
          </Card>
        </section>
      )}
      </header>
<section aria-labelledby="learner-heading">
        <h2 id="learner-heading" className="font-heading text-h2 text-foreground">
          Learner profiles
        </h2>
        <p className="mt-1 font-body text-body text-muted-foreground">
          Every dashboard, chart and recommendation on the site is scoped to one of these.
        </p>

        {learnerProfiles.length === 0 ? (
          <EmptyState
            className="mt-5"
            headingLevel={3}
            icon={<IdentificationCardIcon weight="regular" className="size-4" />}
            title="No learner profile yet"
            description="Signing up provisions one automatically. If you signed in before this build, the API has not issued one for this account."
          />
        ) : (
          <ul className="mt-5 grid gap-5 sm:grid-cols-2">
            {learnerProfiles.map((profile, index) => (
              <li key={profile.learner_id}>
                <Card padding="sm" className="h-full">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-heading text-h3 text-foreground">Profile {index + 1}</span>
                    <Badge variant="outline">{humanizeStatus(profile.status)}</Badge>
                  </div>
                  <dl className="mt-4 flex flex-col gap-3">
                    <Detail term="Learner ID">{profile.learner_id}</Detail>
                    <Detail term="Timezone">{profile.timezone}</Detail>
                  </dl>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Card padding="sm">
        <h2 className="font-heading text-h3 text-foreground">Elsewhere in your account</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link to="/app/settings" className={buttonClasses('secondary')}>
            <GearIcon size={16} weight="regular" aria-hidden="true" />
            Settings
          </Link>
          {/* Ghost, not primary: MASTER.md keeps gold for one element on a
              screen, and the shell's "Upgrade" link already owns it here. */}
          <Link to="/app/pricing" className={buttonClasses('ghost')}>
            <CrownIcon size={16} weight="regular" aria-hidden="true" />
            Plans &amp; pricing
            <ArrowRightIcon size={16} weight="regular" aria-hidden="true" />
          </Link>
        </div>
      </Card>
    </div>
  );
}