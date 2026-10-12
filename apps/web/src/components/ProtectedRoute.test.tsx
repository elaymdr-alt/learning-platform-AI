import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';

import { useAuthStore } from '../lib/auth-store.js';
import { ProtectedRoute } from './ProtectedRoute.js';

function renderAt(path: string): void {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/login" element={<p>sign-in screen</p>} />
        <Route
          path="/app"
          element={
            <ProtectedRoute>
              <p>private content</p>
            </ProtectedRoute>
          }
        />
      </Routes>
    </MemoryRouter>,
  );
}

describe('ProtectedRoute', () => {
  afterEach(() => {
    useAuthStore.getState().clearSession();
  });

  it('redirects to /login when there is no session token', () => {
    renderAt('/app');

    expect(screen.getByText('sign-in screen')).toBeInTheDocument();
    expect(screen.queryByText('private content')).not.toBeInTheDocument();
  });

  it('renders its children when a session token is present', () => {
    useAuthStore.setState({ token: 'tok_123' });
    renderAt('/app');

    expect(screen.getByText('private content')).toBeInTheDocument();
    expect(screen.queryByText('sign-in screen')).not.toBeInTheDocument();
  });

  it('stops rendering children once the session is cleared', () => {
    useAuthStore.setState({ token: 'tok_123' });
    useAuthStore.getState().clearSession();
    renderAt('/app');

    expect(screen.getByText('sign-in screen')).toBeInTheDocument();
  });
});
