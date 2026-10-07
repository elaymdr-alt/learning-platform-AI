import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';

import { useAuthStore } from '../lib/auth-store.js';

interface ProtectedRouteProps {
  readonly children: ReactNode;
}

/**
 * Renders `children` only when a session token is present, otherwise replaces
 * the current entry with `/login`.
 *
 * The token comes from the persisted store, so a reload on a deep `/app/*` URL
 * rehydrates before the first render and the guard does not bounce an
 * authenticated learner to the sign-in page. This is presence of a token only —
 * it is not proof the token is still valid server-side. The session is proved
 * by the `/me` call the auth pages run when they build it, so an expired token
 * is caught by the next request rather than here; validating it again on every
 * navigation would add a round-trip per route change for a case that resolves
 * to the same screen.
 */
export function ProtectedRoute({ children }: ProtectedRouteProps): React.JSX.Element {
  const token = useAuthStore((state) => state.token);

  if (token === undefined) return <Navigate to="/login" replace />;

  return <>{children}</>;
}