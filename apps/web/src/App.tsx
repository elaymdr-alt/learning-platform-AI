import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

import { AppShell } from './components/AppShell.js';

const ExplorePage = lazy(() => import('./pages/ExplorePage.js').then((m) => ({ default: m.ExplorePage })));
const LearningPathPage = lazy(() => import('./pages/LearningPathPage.js').then((m) => ({ default: m.LearningPathPage })));
const TodayPage = lazy(() => import('./pages/TodayPage.js').then((m) => ({ default: m.TodayPage })));
const PracticePage = lazy(() => import('./pages/PracticePage.js').then((m) => ({ default: m.PracticePage })));
const LessonLabPage = lazy(() => import('./pages/LessonLabPage.js').then((m) => ({ default: m.LessonLabPage })));
const ExercisePage = lazy(() => import('./pages/ExercisePage.js').then((m) => ({ default: m.ExercisePage })));
const TutorPage = lazy(() => import('./pages/TutorPage.js').then((m) => ({ default: m.TutorPage })));
const CoachPage = lazy(() => import('./pages/CoachPage.js').then((m) => ({ default: m.CoachPage })));
const CoursesPage = lazy(() => import('./pages/CoursesPage.js').then((m) => ({ default: m.CoursesPage })));
const SyllabusPage = lazy(() => import('./pages/SyllabusPage.js').then((m) => ({ default: m.SyllabusPage })));
const AcademyLessonPage = lazy(() => import('./pages/AcademyLessonPage.js').then((m) => ({ default: m.AcademyLessonPage })));
const DeepPage = lazy(() => import('./pages/DeepPage.js').then((m) => ({ default: m.DeepPage })));
const ProgressPage = lazy(() => import('./pages/ProgressPage.js').then((m) => ({ default: m.ProgressPage })));
const LearnPage = lazy(() => import('./pages/LearnPage.js').then((m) => ({ default: m.LearnPage })));
const DashboardPage = lazy(() => import('./pages/DashboardPage.js').then((m) => ({ default: m.DashboardPage })));
const SettingsPage = lazy(() => import('./pages/SettingsPage.js').then((m) => ({ default: m.SettingsPage })));
const RoadmapPage = lazy(() => import('./pages/RoadmapPage.js').then((m) => ({ default: m.RoadmapPage })));
const ReportPage = lazy(() => import('./pages/ReportPage.js').then((m) => ({ default: m.ReportPage })));
const PlacementPage = lazy(() => import('./pages/PlacementPage.js').then((m) => ({ default: m.PlacementPage })));
const DiagnosticPage = lazy(() => import('./pages/DiagnosticPage.js').then((m) => ({ default: m.DiagnosticPage })));
const DossierPage = lazy(() => import('./pages/DossierPage.js').then((m) => ({ default: m.DossierPage })));

/** Where a signed-in user belongs, and where an unauthenticated one does not. */
const AUTHENTICATED_HOME = '/app/today';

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
 * Home is `/app/today`, the daily plan. Deferred sections render `ComingSoonPage` instead of 404ing,
 * because a nav item that leads nowhere reads as a broken build. The three
 * utility pages (profile, settings, pricing) are the premium-layer additions:
 * real routes, real content, same protected shell.
 */
export function App(): React.JSX.Element {

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/app/*"
          element={
              <AppShell>
                <Suspense fallback={null}>
                <Routes>
                  <Route path="path" element={<LearningPathPage />} />
                  <Route path="courses" element={<CoursesPage />} />
                  <Route path="courses/:id" element={<SyllabusPage />} />
                  <Route path="lesson/:id" element={<AcademyLessonPage />} />
                  <Route path="today" element={<TodayPage />} />
                  <Route path="roadmap" element={<RoadmapPage />} />
                  <Route path="report" element={<ReportPage />} />
                  <Route path="placement/:course" element={<PlacementPage />} />
                  <Route path="practice" element={<PracticePage />} />
                  <Route path="practice/lesson/:lessonId" element={<LessonLabPage />} />
                  <Route path="practice/:id" element={<ExercisePage />} />
                  <Route path="coach" element={<CoachPage />} />
                  <Route path="dossier" element={<DossierPage />} />
                  <Route path="diagnostic" element={<DiagnosticPage />} />
                  <Route path="deep/:skill" element={<DeepPage />} />
                  <Route path="dashboard" element={<DashboardPage />} />
                  <Route path="learning" element={<Navigate to="/app/dashboard" replace />} />
                  <Route path="explore" element={<ExplorePage />} />
                  <Route path="learn/:domain" element={<LearnPage />} />
                  <Route path="tutor" element={<TutorPage />} />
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

