import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface AuthUser {
  readonly user_id: string;
  readonly email: string;
  readonly display_name: string;
  readonly status: 'active' | 'suspended' | 'deleted';
  readonly created_at: string;
}

export interface LearnerProfileSummary {
  readonly learner_id: string;
  readonly timezone: string;
  readonly status: 'active' | 'archived';
}

interface AuthState {
  readonly token: string | undefined;
  readonly user: AuthUser | undefined;
  readonly learnerProfiles: readonly LearnerProfileSummary[];
  readonly setSession: (session: { token: string; user: AuthUser; learnerProfiles: readonly LearnerProfileSummary[] }) => void;
  readonly clearSession: () => void;
}

/** The single local learner: this install has no accounts or sign-in. */
export const LOCAL_LEARNER: LearnerProfileSummary = { learner_id: 'lrn_local-owner', timezone: 'UTC', status: 'active' };

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: undefined,
      user: undefined,
      learnerProfiles: [LOCAL_LEARNER],
      setSession: ({ token, user, learnerProfiles }) => set({ token, user, learnerProfiles }),
      clearSession: () => set({ token: undefined, user: undefined, learnerProfiles: [] }),
    }),
    { name: 'novalearn-local' },
  ),
);
