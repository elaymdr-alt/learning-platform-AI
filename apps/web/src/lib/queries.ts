import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { ApiError, apiFetch } from './api-client.js';
import { useAuthStore } from './auth-store.js';

/**
 * The slice of `@lpa/contracts` this app actually renders.
 *
 * These are hand-written mirrors, not imports from the contracts package: the
 * browser bundle cannot resolve the backend's Node-facing entry point, and a
 * dashboard that silently drifted from the API would be worse than a narrow,
 * reviewed subset. Each interface below is a structural subset of the
 * corresponding zod-inferred type — extra server fields are ignored, missing
 * ones are a compile error here rather than a runtime `undefined`.
 */

/** One row of `GET /v1/domains` — the slice of `EducationDomain` the Explore page renders. */
export interface DomainSummary {
  readonly id: string;
  readonly slug: string;
  readonly label: string;
  readonly teacher_agent_id: string;
}

/** `DomainStateSchema` — the per-domain rollup the dashboard draws. */
export interface DomainState {
  readonly domain_slug: string;
  readonly skills: Readonly<Record<string, { readonly label: string; readonly mastery: number; readonly evidence_count: number }>>;
  readonly mastery_projection: number;
  readonly confidence_projection: number;
}

/** `LearnerStateSchema.domains`, keyed by domain slug. */
export interface LearnerState {
  readonly learner_id: string;
  readonly snapshot_version: number;
  readonly domains: Readonly<Record<string, DomainState>>;
}

/** `DecisionReasonSchema` — one machine-readable reason, never free-form prose. */
export interface DecisionReason {
  readonly code: string;
  readonly contribution: number;
  readonly detail: string;
}

/** `LearningDecisionSchema` — the subset the "What's next?" panel explains. */
export interface LearningDecision {
  readonly decision_id: string;
  readonly target_domain: string;
  readonly target_skill_id: string | null;
  readonly action_type: string;
  /** Always at least one entry per the contract, but kept a plain array here. */
  readonly rationale: readonly DecisionReason[];
  readonly confidence: number;
  readonly status: string;
}

/** `LearningEvidenceSchema` — the subset the activity list renders. */
export interface LearningEvidence {
  readonly evidence_id: string;
  readonly evidence_type: string;
  readonly target: { readonly domain_slug: string; readonly skill_id?: string };
  readonly observations: readonly { readonly outcome: string; readonly aspect: string }[];
  readonly observed_at: string;
}

/**
 * The learner this session is acting as.
 *
 * Spec §4.1 provisions exactly one learner profile per signup, so the first
 * entry is the only one that can exist today. It is read through
 * `getState()` rather than a subscription because the id is a *request
 * parameter*, not render-affecting state: subscribing would re-run every
 * dashboard query on unrelated store writes (a display-name edit, a logout
 * elsewhere) for a value that only changes on a new sign-in.
 *
 * Returns `undefined` when there is no session, which is what `enabled` below
 * turns into "do not fetch yet" rather than a request for `/v1/learners/undefined/state`.
 */
function currentLearnerId(): string | undefined {
  return useAuthStore.getState().learnerProfiles[0]?.learner_id;
}

/**
 * `GET /v1/domains` — the static domain catalogue.
 *
 * No learner id is needed: the catalogue is architecture data served without
 * authorization, and it cannot change during a session — hence
 * `staleTime: Infinity`, so navigating between pages never re-requests it.
 */
export function useDomainsQuery() {
  return useQuery({
    queryKey: ['domains'],
    queryFn: () => apiFetch<{ readonly domains: readonly DomainSummary[] }>('/v1/domains'),
    staleTime: Infinity,
  });
}

/**
 * `GET /v1/learners/{id}/state` — the canonical learner state.
 *
 * This is the authoritative model, not a projection: mastery and confidence per
 * domain come straight from it. The dashboard never recomputes a projection of
 * its own, because a second derivation would be a second source of truth.
 */
export function useLearnerStateQuery() {
  const learnerId = currentLearnerId();
  return useQuery({
    queryKey: ['learner-state', learnerId],
    queryFn: async () => {
      try {
        return await apiFetch<{ readonly state: LearnerState }>(`/v1/learners/${learnerId}/state`);
      } catch (error) {
        // 404 here means "this learner has never submitted evidence", not a
        // broken request: `LearnerStateService.getState` has no row to return
        // until the first record bootstraps one. Folding it into an empty
        // `domains` map is what lets the dashboard render its zero-state copy
        // instead of an error banner — and keeps that 404-vs-error judgement
        // in one place rather than in every component that reads the query.
        if (error instanceof ApiError && error.status === 404) return { state: EMPTY_STATE };
        throw error;
      }
    },
    enabled: learnerId !== undefined,
  });
}

/** The state a learner who has produced no evidence yet legitimately has. */
const EMPTY_STATE: LearnerState = { learner_id: '', snapshot_version: 0, domains: {} };

/**
 * `GET /v1/learners/{id}/evidence?limit=…` — recent evidence, newest first.
 *
 * The API caps `limit` at 100 and defaults to 20; 10 is what the dashboard
 * actually lists, so asking for more would be wasted payload. A failure here is
 * non-fatal to the page — the activity list degrades to its empty state while
 * mastery still renders.
 */
export function useRecentEvidenceQuery() {
  const learnerId = currentLearnerId();
  return useQuery({
    queryKey: ['recent-evidence', learnerId],
    queryFn: () => apiFetch<{ readonly evidence: readonly LearningEvidence[] }>(`/v1/learners/${learnerId}/evidence?limit=10`),
    enabled: learnerId !== undefined,
  });
}

/**
 * `POST /v1/learners/{id}/next-action` — ask the decision engine what to do next.
 *
 * A mutation, not a query: it *writes* (decisions are persisted server-side and
 * carry an audit trail), and the user asks for it deliberately by pressing the
 * button rather than having it fire on page load.
 *
 * On success it invalidates learner state. The decision cites a specific
 * `snapshot_version` and a `learner_state_ref`, so a fresh snapshot is what
 * makes the shown mastery and the decision consistent with each other.
 */
export function useNextActionMutation() {
  const learnerId = currentLearnerId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () =>
      apiFetch<{ readonly decision: LearningDecision }>(`/v1/learners/${learnerId}/next-action`, {
        method: 'POST',
        body: JSON.stringify({}),
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['learner-state', learnerId] });
    },
  });
}