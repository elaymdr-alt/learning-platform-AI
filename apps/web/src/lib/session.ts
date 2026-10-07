import { apiFetch } from './api-client.js';
import { useAuthStore, type AuthUser, type LearnerProfileSummary } from './auth-store.js';

/** `POST /v1/auth/login` success body. */
export interface LoginResponse {
  readonly user: AuthUser;
  readonly session_token: string;
  readonly expires_at: string;
}

/** `POST /v1/auth/signup` success body — note there is no session here. */
export interface SignupResponse {
  readonly user: AuthUser;
  readonly learner_profile: LearnerProfileSummary;
}

/** `GET /v1/auth/me` success body. */
interface MeResponse {
  readonly user: AuthUser;
  readonly learner_profiles: readonly LearnerProfileSummary[];
}

/**
 * Signs in and leaves the auth store holding a complete session.
 *
 * Why this is not one request: the dashboard's data queries are scoped to a
 * `learner_id` (`GET /v1/learners/{id}/state` and friends), and the store's
 * `learnerProfiles` is where that id comes from. Neither auth response carries
 * it — `POST /v1/auth/login` returns only `{ user, session_token }` and signup
 * returns only the *newly created* profile, which would be wrong to assume for
 * an account that already existed. `GET /v1/auth/me` is the one authenticated
 * route that returns `learner_profiles`, so a login that stopped there would
 * leave the app holding a session it cannot query anything with.
 *
 * The token is committed to the store before the `/me` call because `apiFetch`
 * reads it from the store to build the `Authorization` header — `/me` is the
 * first authenticated request this app ever makes, and it cannot be one.
 *
 * On failure of either call the store is left cleared, so a half-established
 * session never outlives the error the user sees.
 */
export async function signIn(email: string, password: string): Promise<void> {
  const login = await apiFetch<LoginResponse>('/v1/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });

  useAuthStore.getState().setSession({
    token: login.session_token,
    user: login.user,
    learnerProfiles: [],
  });

  try {
    const me = await apiFetch<MeResponse>('/v1/auth/me');
    useAuthStore.getState().setSession({
      token: login.session_token,
      user: me.user,
      learnerProfiles: me.learner_profiles ?? [],
    });
  } catch (cause) {
    useAuthStore.getState().clearSession();
    throw cause;
  }
}

/**
 * Creates the account, then signs in as the new user.
 *
 * Signup deliberately does not return a session (`POST /v1/auth/signup` is a
 * 201 with the user and the new learner profile, nothing else), so a client
 * that stops there has created an account and still has no way to reach it.
 * Re-authenticating with the same credentials is the documented path — the
 * backend's own end-to-end test signs up then immediately logs in — and it
 * keeps the user's password in one place rather than asking them to retype it.
 *
 * The returned `learner_profile` is intentionally unused: `/me` returns the
 * authoritative list on the way through, and using the signup copy instead
 * would assume one profile per account, which nothing in the API promises.
 */
export async function signUp(displayName: string, email: string, password: string): Promise<void> {
  await apiFetch<SignupResponse>('/v1/auth/signup', {
    method: 'POST',
    body: JSON.stringify({ email, password, display_name: displayName }),
  });

  await signIn(email, password);
}