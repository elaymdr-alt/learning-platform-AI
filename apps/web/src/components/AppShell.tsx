import { GraduationCapIcon } from '@phosphor-icons/react/GraduationCap';
import { CodeIcon } from '@phosphor-icons/react/Code';
import { SunIcon } from '@phosphor-icons/react/Sun';
import { BrainIcon } from '@phosphor-icons/react/Brain';
import { ChartLineUpIcon } from '@phosphor-icons/react/ChartLineUp';
import { FilesIcon } from '@phosphor-icons/react/Files';
import { HouseIcon } from '@phosphor-icons/react/House';
import { TargetIcon } from '@phosphor-icons/react/Target';
import { MapTrifoldIcon } from '@phosphor-icons/react/MapTrifold';
import { useEffect, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';

import { useI18n, type MessageKey } from '../lib/i18n/index.js';
import { useTeacherStore } from '../lib/teacher.js';
import { LanguageSwitcher } from './LanguageSwitcher.js';
import { TeacherPanel } from './TeacherPanel.js';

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
 * The seven places the learner actually goes (PLATFORM-INTEGRATION.md §1.3).
 *
 * `Assessor` was removed in the coherence pass because it was reachable only by
 * typing the URL and read as a dead end. It is back now that the page answers a
 * question the other entries do not — "how am I actually doing, and what next?" —
 * and every weak skill on it links to the lesson that fixes it. `Dossier` is the
 * file behind that question: diagnostic, roadmap, memory queue and periodic
 * report in one place. `Explore` and `My Learning` stay out: they remain
 * duplicates of the dashboard.
 */
const NAV_ITEMS: readonly NavItem[] = [
  { to: '/app/today', labelKey: 'nav.today', icon: SunIcon },
  { to: '/app/courses', labelKey: 'nav.courses', icon: GraduationCapIcon },
  { to: '/app/path', labelKey: 'nav.path', icon: MapTrifoldIcon },
  { to: '/app/practice', labelKey: 'nav.practice', icon: CodeIcon },
  { to: '/app/progress', labelKey: 'nav.progress', icon: ChartLineUpIcon },
  { to: '/app/dossier', labelKey: 'nav.dossier', icon: FilesIcon },
  { to: '/app/coach', labelKey: 'nav.coach', icon: TargetIcon },
  { to: '/app/tutor', labelKey: 'nav.teacher', icon: BrainIcon },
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
 * It also owns two things every page shares: the teacher panel, and the single
 * place that tells that panel which page it is looking at. Putting the route
 * there means a new page inherits both without doing anything.
 *
 * Logging out clears the persisted session *and* navigates. Clearing alone
 * would unmount the protected subtree via `ProtectedRoute`, but only after a
 * render pass; navigating in the same tick lands on `/login` immediately with
 * no intermediate frame of a half-emptied dashboard.
 */
export function AppShell({ children }: AppShellProps): React.JSX.Element {
  const { t } = useI18n();
  const location = useLocation();
  const setPath = useTeacherStore((state) => state.setPath);

  useEffect(() => {
    setPath(location.pathname);
  }, [location.pathname, setPath]);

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
        </div>
      </header>
      <main className="flex-1 px-6 py-8">{children}</main>
      <TeacherPanel />
    </div>
  );
}