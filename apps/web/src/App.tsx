import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

import { AppShell } from './components/AppShell.js';
import { useI18n } from './lib/i18n/index.js';

const ComingSoonPage = lazy(() => import('./pages/ComingSoonPage.js').then((m) => ({ default: m.ComingSoonPage })));
const ExplorePage = lazy(() => import('./pages/ExplorePage.js').then((m) => ({ default: m.ExplorePage })));
const ProgressPage = lazy(() => import('./pages/ProgressPage.js').then((m) => ({ default: m.ProgressPage })));
const LearnPage = lazy(() => import('./pages/LearnPage.js').then((m) => ({ default: m.LearnPage })));
const DashboardPage = lazy(() => import('./pages/DashboardPage.js').then((m) => ({ default: m.DashboardPage })));
const SettingsPage = lazy(() => import('./pages/SettingsPage.js').then((m) => ({ default: m.SettingsPage })));

/** Where a signed-in user belongs, and where an unauthenticated one does not. */
const AUTHENTICATED_HOME = '/app/dashboard';

/**
 * The `*` fallback: send the user wherever their session puts them.
 *
 * This is also what makes the bare `/` work — there is no `/` route, so it lands
 * here and becomes either `/login` or the dashboard. It subsumes `ProtectedRoute`
 * for unknown URLs, which is why an unauthenticated visitor to `/app/nonsense`
 * ends at `/login` rather than bouncing between two redirects.
 */
function RootRedirect(): React.JSX.Element {
  return <Navigate to={AUTHENTICATED_HOME} replace />;
}

/**
 * The route tree.
 *
 * `/app/*` is a single protected route whose element is `AppShell` wrapping a
 * nested `<Routes>`. `AppShell` takes `children` rather than an `<Outlet />`,
 * so the nested route table lives inside it — one `<Routes>` per level is
 * simpler to read here than the same structure spread across layout components,
 * and it keeps the shell renderable under a plain `MemoryRouter` in tests.
 *
 * `/app/learning` exists because the nav item links to it: in this phase
 * "My Learning" *is* the dashboard, so it redirects rather than duplicating it.
 * The four spec-deferred routes render `ComingSoonPage` instead of 404ing,
 * because a nav item that leads nowhere reads as a broken build. The three
 * utility pages (profile, settings, pricing) are the premium-layer additions:
 * real routes, real content, same protected shell.
 */
export function App(): React.JSX.Element {
  const { t } = useI18n();

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/app/*"
          element={
              <AppShell>
                <Suspense fallback={null}>
                <Routes>
                  <Route path="dashboard" element={<DashboardPage />} />
                  <Route path="learning" element={<Navigate to={AUTHENTICATED_HOME} replace />} />
                  <Route path="explore" element={<ExplorePage />} />
                  <Route path="learn/:domain" element={<LearnPage />} />
                  <Route path="tutor" element={<ComingSoonPage title={t('nav.tutor')} />} />
                  <Route path="progress" element={<ProgressPage />} />
                  <Route path="settings" element={<SettingsPage />} />
                  <Route path="*" element={<Navigate to={AUTHENTICATED_HOME} replace />} />
                </Routes>
                </Suspense>
              </AppShell>
          }
        />
        <Route path="*" element={<RootRedirect />} />
      </Routes>
    </BrowserRouter>
  );
}

