import { BookOpenIcon } from '@phosphor-icons/react/BookOpen';
import { BrainIcon } from '@phosphor-icons/react/Brain';
import { ChartLineUpIcon } from '@phosphor-icons/react/ChartLineUp';
import { HouseIcon } from '@phosphor-icons/react/House';
import { SignOutIcon } from '@phosphor-icons/react/SignOut';
import { UsersIcon } from '@phosphor-icons/react/Users';
import type { ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';

import { useAuthStore } from '../lib/auth-store.js';
import { useI18n, type MessageKey } from '../lib/i18n/index.js';
import { LanguageSwitcher } from './LanguageSwitcher.js';

interface NavItem {
  readonly to: string;
  /** Catalogue key, translated at render time so the nav follows the interface language. */
  readonly labelKey: MessageKey;
  /**
   * `typeof HouseIcon` rather than the package's exported `Icon` type. Both are
   * the same type — `House.d.ts` declares `const I: Icon` and re-exports it as
   * `HouseIcon` — but `Icon` is only reachable through the barrel (whose `.d.ts`
   * re-exports every one of ~1,500 icons) or the internal `./lib` entry, neither
   * of which is a deep import like the one this file already uses for the icon
   * itself.
   */
  readonly icon: typeof HouseIcon;
}

/**
 * MASTER.md §4.2's top navigation, in the reference's order. Every item is a
 * real route in this phase — `Explore`, `AI Tutor`, `Progress` and `Community`
 * render `ComingSoonPage` (spec §4.2 marks them phase 2 / E5), and `My Learning`
 * redirects to the dashboard because in this phase the dashboard *is* the
 * learner's one and only course list.
 */
const NAV_ITEMS: readonly NavItem[] = [
  { to: '/app/explore', labelKey: 'nav.explore', icon: HouseIcon },
  { to: '/app/learning', labelKey: 'nav.learning', icon: BookOpenIcon },
  { to: '/app/tutor', labelKey: 'nav.tutor', icon: BrainIcon },
  { to: '/app/progress', labelKey: 'nav.progress', icon: ChartLineUpIcon },
  { to: '/app/community', labelKey: 'nav.community', icon: UsersIcon },
];

interface AppShellProps {
  readonly children: ReactNode;
}

/**
 * The signed-in frame: brand, primary nav, the current learner and a logout
 * control, with the routed page rendered underneath.
 *
 * The shell takes `children` rather than an `<Outlet />` so it is a plain
 * component that renders under a plain `MemoryRouter` — the route tree is the
 * only thing that has to know about outlets.
 *
 * Logging out clears the persisted session *and* navigates. Clearing alone
 * would unmount the protected subtree via `ProtectedRoute`, but only after a
 * render pass; navigating in the same tick lands on `/login` immediately with
 * no intermediate frame of a half-emptied dashboard.
 */
export function AppShell({ children }: AppShellProps): React.JSX.Element {
  const user = useAuthStore((state) => state.user);
  const clearSession = useAuthStore((state) => state.clearSession);
  const navigate = useNavigate();
  const { t } = useI18n();

  const handleLogout = (): void => {
    clearSession();
    navigate('/login', { replace: true });
  };

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-border px-6 py-4">
        <span className="shrink-0 font-heading text-h3 text-foreground">NovaLearn</span>
        <nav className="flex flex-wrap items-center gap-6" aria-label={t('nav.primary')}>
          {NAV_ITEMS.map(({ to, labelKey, icon: NavIcon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex min-h-11 items-center gap-2 border-b-2 px-1 font-body text-small transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                  isActive
                    ? 'border-accent text-accent'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`
              }
            >
              <NavIcon size={18} weight="regular" aria-hidden="true" />
              {t(labelKey)}
            </NavLink>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-3">
          <LanguageSwitcher />
          {user !== undefined && <span className="font-body text-small text-foreground">{user.display_name}</span>}
          <button
            type="button"
            aria-label={t('nav.logout')}
            onClick={handleLogout}
            className="flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors duration-200 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <SignOutIcon size={20} weight="regular" aria-hidden="true" />
          </button>
        </div>
      </header>
      <main className="flex-1 px-6 py-8">{children}</main>
    </div>
  );
}