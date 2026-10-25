import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { ApiError, apiFetch } from './api-client.js';
import { useAuthStore } from './auth-store.js';
import type { TeacherContext } from './teacher.js';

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
  readonly created_at?: string;
}

/** `LearningEvidenceSchema` — the subset the activity list renders. */
export interface LearningEvidence {
  readonly evidence_id: string;
  readonly evidence_type: string;
  readonly target: { readonly domain_slug: string; readonly skill_id?: string };
  readonly observations: readonly { readonly outcome: string; readonly aspect: string }[];
  readonly observed_at: string;
}

/** `PrerequisiteStatusSchema` — the four-valued prerequisite state of a skill. */
export type PrerequisiteStatus = 'satisfied' | 'blocked' | 'unknown' | 'not_applicable';

/**
 * `UnitReadiness` from `packages/learning-flow/src/plan.ts` — the subset the
 * plan views render: identity, ordering and the two booleans that decide what
 * the learner may study now. The mastery gate itself is reduced to its
 * `passed` verdict; its internal reason breakdown is decision-engine detail.
 */
export interface PlanUnit {
  readonly unit_id: string;
  readonly title: string;
  readonly objective: string;
  readonly skill_ids: readonly string[];
  readonly prerequisite_unit_ids: readonly string[];
  /** Prerequisite units whose mastery gate has not passed yet. */
  readonly blocked_by: readonly string[];
  readonly available: boolean;
  readonly gate: { readonly passed: boolean };
}

/** `DomainPlan` from `packages/learning-flow/src/plan.ts` — the plan the enrolment returns. */
export interface DomainPlan {
  readonly domain_slug: string;
  readonly units: readonly PlanUnit[];
  /** First unit that is available but not yet mastered; the natural next step. */
  readonly current_unit_id: string | null;
  readonly completed_unit_ids: readonly string[];
  readonly prerequisite_status_by_skill: Readonly<Record<string, PrerequisiteStatus>>;
}

/**
 * `ActivityContext` from `packages/learning-flow/src/presentation.ts` — where
 * the activity came from. Server enums (`activity_type`, `aspect`) are kept as
 * plain strings, mirroring how the other interfaces here treat them: they are
 * rendered as data or matched against the `kind` union, never switched on.
 */
export interface ActivityContext {
  readonly skill_id: string;
  readonly skill_label: string;
  readonly unit_id: string | null;
  readonly unit_title: string | null;
  readonly activity_type: string;
  readonly aspect: string;
  readonly difficulty: number;
  readonly target_rule: string;
}

/** `ExplanationPresentation` — read the material, then ask for the next step. */
export interface ExplanationPresentation {
  readonly kind: 'explanation';
  readonly title: string;
  readonly explanation: string;
  readonly key_points: readonly string[];
}

/** `WorkedExamplePresentation` — a worked example to read before practising. */
export interface WorkedExamplePresentation {
  readonly kind: 'worked_example';
  readonly title: string;
  readonly worked_example: string;
  readonly explanation: string;
}

/** `QuestionPresentation` — the only kind that can be answered. */
export interface QuestionPresentation {
  readonly kind: 'question';
  readonly title: string;
  readonly prompt: string;
  readonly question_id: string;
  readonly version_id: string;
  readonly format: string;
  readonly capability_level: string;
  readonly options: readonly string[];
}

/** `UnavailablePresentation` — nothing to show, with a machine-readable code. */
export interface UnavailablePresentation {
  readonly kind: 'unavailable';
  readonly reason: string;
  readonly code: 'no_content' | 'pool_exhausted' | 'no_target_skill' | 'no_plan' | 'policy_hold';
}

export type ActivityPresentation =
  | ExplanationPresentation
  | WorkedExamplePresentation
  | QuestionPresentation
  | UnavailablePresentation;

/** `RemediationNote` — shown when a blocked skill's foundation is taught instead. */
export interface RemediationNote {
  readonly blocked_skill_id: string;
  readonly assigned_skill_id: string;
  readonly blocked_by_unit_id: string;
  readonly reason: string;
}

/** `StartedActivity` — an activity the learner has begun (or `null` when unavailable). */
export interface StartedActivity {
  readonly activity_id: string;
  readonly context: ActivityContext;
  readonly presentation: ActivityPresentation;
  readonly teaches_skill_id: string;
  readonly remediation: RemediationNote | null;
}

/** The `POST …/next-step` body: a discriminated pair of decision and presentation. */
export interface NextStepResult {
  readonly decision: LearningDecision;
  readonly activity: StartedActivity | null;
  readonly presentation: ActivityPresentation;
  readonly context?: ActivityContext;
}

/** `AnswerFeedback` — the scoring verdict shown after an answer is submitted. */
export interface AnswerFeedback {
  readonly correctness: 'correct' | 'partially_correct' | 'incorrect';
  readonly score: number;
  /** Revealed only after submission; never present in a presentation. */
  readonly expected_answer: string;
  readonly matched_rubric: readonly string[];
  readonly missed_rubric: readonly string[];
  /** Deterministic guidance from authored material; never model-generated. */
  readonly hint: string | null;
  readonly next_step: string;
}

/** `SkillMovement` — how one skill's mastery moved because of this answer. */
export interface SkillMovement {
  readonly skill_id: string;
  readonly label: string;
  readonly previous_mastery: number | null;
  readonly mastery: number;
  readonly confidence: number;
  readonly evidence_count: number;
  readonly trend: string;
}

/**
 * The `POST …/activities/{id}/answer` body — the subset the feedback panel
 * renders. The server also returns the refreshed `activity` and `plan`; those
 * are refetched through their own queries rather than mirrored here, so the
 * panel cannot drift from a second copy of the same data.
 */
export interface AnswerResult {
  readonly feedback: AnswerFeedback;
  readonly movement: SkillMovement;
  readonly evidence_id: string;
  readonly snapshot_version: number;
  readonly unit_completed: boolean;
  readonly state_signals: readonly string[];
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
export function currentLearnerId(): string | undefined {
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
 * `GET /v1/learners/{id}/plan?domain=…` — the curriculum plan for one domain.
 *
 * Gated on both the learner and a slug: without a slug there is no URL to
 * request, so the hook stays quiet rather than fetching `/plan?domain=undefined`.
 *
 * A 404 means "the learner is not enrolled in this domain yet" — the plan
 * does not exist until `POST /enroll` creates it — which the Explore page
 * renders as a "start learning" button, not an error banner. Every other
 * failure is a real failure and is rethrown for the page to show.
 */
export function usePlanQuery(domainSlug: string | undefined) {
  const learnerId = currentLearnerId();
  return useQuery({
    queryKey: ['plan', learnerId, domainSlug],
    queryFn: async () => {
      try {
        return await apiFetch<{ readonly plan: DomainPlan }>(
          `/v1/learners/${learnerId}/plan?domain=${encodeURIComponent(domainSlug ?? '')}`,
        );
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) return { plan: null };
        throw error;
      }
    },
    enabled: learnerId !== undefined && domainSlug !== undefined,
  });
}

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

/** The enrolment input the API accepts; everything except the slug is optional. */
export interface EnrollInput {
  readonly domain_slug: string;
  readonly goal_statement?: string;
  readonly session_minutes?: number;
}

/**
 * `POST /v1/learners/{id}/enroll` — join a domain and get its plan back.
 *
 * The server answers 201 with `created: true` on first enrolment and 200 when
 * the learner was already enrolled, so the response is read as "state plus
 * plan" either way. Both caches that the answer touches are invalidated: the
 * enrolment bootstraps the domain's row in learner state, and the plan is
 * itself cached under `['plan', …]` for the Learn page.
 */
export function useEnrollMutation() {
  const learnerId = currentLearnerId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: EnrollInput) =>
      apiFetch<{ readonly state: LearnerState; readonly plan: DomainPlan; readonly created: boolean }>(
        `/v1/learners/${learnerId}/enroll`,
        { method: 'POST', body: JSON.stringify(input) },
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['learner-state', learnerId] });
      void queryClient.invalidateQueries({ queryKey: ['plan', learnerId] });
    },
  });
}

/**
 * `POST /v1/learners/{id}/next-step` — decide and start the next activity.
 *
 * The optional slug scopes the decision to one domain; when it is undefined
 * the body is `{}` (the key is omitted, not sent as `undefined`, because
 * `JSON.stringify` would drop it anyway and the server reads a missing key as
 * "any domain").
 *
 * This is a write: the server persists the decision, so learner state is
 * invalidated on success — the same reason `useNextActionMutation` does it.
 */
export function useNextStepMutation() {
  const learnerId = currentLearnerId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (domainSlug?: string) =>
      apiFetch<NextStepResult>(`/v1/learners/${learnerId}/next-step`, {
        method: 'POST',
        body: JSON.stringify(domainSlug === undefined ? {} : { domain_slug: domainSlug }),
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['learner-state', learnerId] });
    },
  });
}

/** The answer submission input: which activity, what the learner typed. */
export interface SubmitAnswerInput {
  readonly activityId: string;
  readonly response: string;
  readonly durationSeconds?: number;
}

/**
 * `POST /v1/learners/{id}/activities/{activityId}/answer` — score an answer.
 *
 * The activity id is URL-encoded: ids are opaque strings today, but encoding
 * once here means a future id with a `/` or a space cannot turn into a route
 * mismatch. Submitting evidence changes three caches at once — the mastery
 * snapshot (`learner-state`), the activity feed (`recent-evidence`) and the
 * plan, which advances a unit when the answer completes it.
 */
export function useSubmitAnswerMutation() {
  const learnerId = currentLearnerId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ activityId, response, durationSeconds }: SubmitAnswerInput) =>
      apiFetch<AnswerResult>(`/v1/learners/${learnerId}/activities/${encodeURIComponent(activityId)}/answer`, {
        method: 'POST',
        body: JSON.stringify(
          durationSeconds === undefined ? { response } : { response, duration_seconds: durationSeconds },
        ),
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['learner-state', learnerId] });
      void queryClient.invalidateQueries({ queryKey: ['recent-evidence', learnerId] });
      void queryClient.invalidateQueries({ queryKey: ['plan', learnerId] });
    },
  });
}

/** `GET /v1/learners/{id}/decisions` — the decision journal, newest first. */
export function useJournalQuery(limit = 30) {
  const learnerId = currentLearnerId();
  return useQuery({
    queryKey: ['journal', learnerId, limit],
    queryFn: () =>
      apiFetch<{ readonly decisions: readonly LearningDecision[] }>(`/v1/learners/${learnerId}/decisions?limit=${limit}`),
    enabled: learnerId !== undefined,
  });
}


/** The mentor reply: model text or the standard authored explanation. */
export interface MentorExplanation {
  readonly text: string;
  readonly source: 'model' | 'deterministic';
  readonly degraded: boolean;
}

/** `POST …/activities/{id}/explain` — never changes learner state, so nothing is invalidated. */
export function useExplainMutation() {
  const learnerId = currentLearnerId();
  return useMutation({
    mutationFn: ({ activityId, response }: { readonly activityId: string; readonly response: string }) =>
      apiFetch<MentorExplanation>(`/v1/learners/${learnerId}/activities/${encodeURIComponent(activityId)}/explain`, {
        method: 'POST',
        body: JSON.stringify({ response }),
      }),
  });
}


// ---------------------------------------------------------------------------
// Personal coach: today plan, practice, tutor, assessor report.
// ---------------------------------------------------------------------------

export interface TodayReview {
  readonly skill_id: string;
  readonly label: string;
  readonly domain_slug: string;
}

export type TodayBlock =
  | { readonly kind: 'review'; readonly minutes: number; readonly reviews: readonly TodayReview[] }
  | { readonly kind: 'lesson'; readonly minutes: number; readonly domain_slug: string }
  | { readonly kind: 'practice'; readonly minutes: number; readonly exercise_id: string | null; readonly exercise_title: string | null }
  | { readonly kind: 'explain'; readonly minutes: number; readonly skill_id: string; readonly skill_label: string }
  | { readonly kind: 'reflect'; readonly minutes: number };

export interface TodayPlan {
  readonly date: string;
  readonly goal_minutes: number;
  readonly minutes_today: number;
  readonly streak_days: number;
  readonly enrolled: readonly string[];
  readonly blocks: readonly TodayBlock[];
}

export interface ExerciseSummary {
  readonly id: string;
  readonly track: 'core' | 'finance' | 'lab';
  readonly language?: 'python' | 'typescript' | 'html';
  readonly level: number;
  readonly skill_id: string;
  readonly domain_slug: string;
  readonly title: string;
  readonly description: string;
  readonly concept: string;
  readonly starter: string;
  readonly tests: readonly { readonly name: string; readonly code: string }[];
  readonly hints: readonly string[];
  readonly solved: boolean;
  readonly attempted: boolean;
  readonly solution: string | null;
}

export interface RunOutcome {
  readonly passed: boolean;
  readonly results: readonly { readonly name: string; readonly passed: boolean; readonly error?: string }[];
  readonly compile_error: string | null;
  readonly stdout: string;
  readonly timed_out: boolean;
  readonly solution: string | null;
  readonly evidence_recorded: boolean;
}

export interface ChatTurn {
  readonly role: 'user' | 'assistant';
  readonly content: string;
}

export interface TutorAnswer {
  readonly text: string;
  readonly source: 'model' | 'deterministic';
}

export interface ExplainGrade {
  readonly score: number;
  readonly strengths: readonly string[];
  readonly gaps: readonly string[];
  readonly feedback: string;
  readonly source: 'model' | 'deterministic';
}

export interface CoachReport {
  readonly generated_at: string;
  readonly study: {
    readonly goal_minutes_week: number;
    readonly week_minutes: number;
    readonly week: readonly { readonly date: string; readonly minutes: number }[];
    readonly streak_days: number;
  };
  readonly practice: { readonly total: number; readonly solved: number; readonly first_try: number; readonly attempts: number };
  readonly explain: { readonly count: number; readonly recent_average: number | null };
  readonly domains: readonly {
    readonly domain_slug: string;
    readonly name: string;
    readonly mastery: number;
    readonly confidence: number;
    readonly level: string;
  }[];
  readonly weak_skills: readonly { readonly skill_id: string; readonly label: string; readonly domain_slug: string; readonly mastery: number }[];
  readonly reviews_due: number;
  readonly recommendations: readonly string[];
  readonly videos: readonly { readonly title: string; readonly url: string; readonly reason: string }[];
}

/** `GET …/today` — the two-hour plan, recomputed from evidence on every visit. */
export function useTodayQuery() {
  const learnerId = currentLearnerId();
  return useQuery({
    queryKey: ['today', learnerId],
    queryFn: () => apiFetch<TodayPlan>(`/v1/learners/${learnerId}/today`),
    enabled: learnerId !== undefined,
  });
}

/** `GET …/exercises` — the bank, with solved/attempted flags; solutions only once attempted. */
export function useExercisesQuery() {
  const learnerId = currentLearnerId();
  return useQuery({
    queryKey: ['exercises', learnerId],
    queryFn: () => apiFetch<{ readonly exercises: readonly ExerciseSummary[] }>(`/v1/learners/${learnerId}/exercises`),
    enabled: learnerId !== undefined,
  });
}

/** `POST …/exercises/{id}/run` — real Python against real tests; a run can move mastery. */
export function useRunExerciseMutation() {
  const learnerId = currentLearnerId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ exerciseId, code }: { readonly exerciseId: string; readonly code: string }) =>
      apiFetch<RunOutcome>(`/v1/learners/${learnerId}/exercises/${encodeURIComponent(exerciseId)}/run`, {
        method: 'POST',
        body: JSON.stringify({ code }),
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['exercises', learnerId] });
      void queryClient.invalidateQueries({ queryKey: ['today', learnerId] });
      void queryClient.invalidateQueries({ queryKey: ['learner-state', learnerId] });
    },
  });
}

/** `POST …/study-sessions` — logs focused minutes from the study timer. */
export function useLogStudyMutation() {
  const learnerId = currentLearnerId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (minutes: number) =>
      apiFetch<{ readonly today_minutes: number }>(`/v1/learners/${learnerId}/study-sessions`, {
        method: 'POST',
        body: JSON.stringify({ minutes }),
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['today', learnerId] });
      void queryClient.invalidateQueries({ queryKey: ['coach-report', learnerId] });
    },
  });
}

/** `POST …/tutor/chat` — one Socratic tutor turn. */
export function useTutorChatMutation() {
  const learnerId = currentLearnerId();
  return useMutation({
    mutationFn: ({ messages, skillId }: { readonly messages: readonly ChatTurn[]; readonly skillId: string | null }) =>
      apiFetch<TutorAnswer>(`/v1/learners/${learnerId}/tutor/chat`, {
        method: 'POST',
        body: JSON.stringify(skillId === null ? { messages } : { messages, skill_id: skillId }),
      }),
  });
}

/** `POST …/tutor/explain-back` — Feynman check; a model grade counts as evidence. */
export function useExplainBackMutation() {
  const learnerId = currentLearnerId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ skillId, explanation }: { readonly skillId: string; readonly explanation: string }) =>
      apiFetch<ExplainGrade>(`/v1/learners/${learnerId}/tutor/explain-back`, {
        method: 'POST',
        body: JSON.stringify({ skill_id: skillId, explanation }),
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['learner-state', learnerId] });
      void queryClient.invalidateQueries({ queryKey: ['coach-report', learnerId] });
    },
  });
}

/** `GET …/coach/report` — the assessor agent's view of level, performance and next steps. */
export function useCoachReportQuery() {
  const learnerId = currentLearnerId();
  return useQuery({
    queryKey: ['coach-report', learnerId],
    queryFn: () => apiFetch<CoachReport>(`/v1/learners/${learnerId}/coach/report`),
    enabled: learnerId !== undefined,
  });
}

export interface VideoResult {
  readonly query: string;
  readonly videos: readonly { readonly id: string; readonly title: string; readonly channel: string; readonly duration: string; readonly url: string }[];
  readonly search_url: string;
  readonly source: 'api' | 'page' | 'none';
}

/** `GET …/videos?topic=` — three YouTube videos; fetched only when the learner asks. */
export function useVideosQuery(topic: string, enabled: boolean) {
  const learnerId = currentLearnerId();
  return useQuery({
    queryKey: ['videos', topic],
    queryFn: () => apiFetch<VideoResult>(`/v1/learners/${learnerId}/videos?topic=${encodeURIComponent(topic)}`),
    enabled: enabled && learnerId !== undefined && topic.trim() !== '',
    staleTime: Infinity,
  });
}

export interface DeepQuestion {
  readonly prompt: string;
  readonly options: readonly string[];
}

export interface DeepLesson {
  readonly skill_id: string;
  readonly label: string;
  readonly available: boolean;
  readonly pro: {
    readonly hook: string;
    readonly title: string;
    readonly explanation: string;
    readonly techniques: readonly string[];
    readonly example: string;
    readonly pitfalls: readonly string[];
    readonly questions: readonly DeepQuestion[];
  } | null;
  readonly master: {
    readonly hook: string;
    readonly title: string;
    readonly goal: string;
    readonly steps: readonly string[];
    readonly template: string;
    readonly questions: readonly DeepQuestion[];
  } | null;
  readonly next: { readonly skill_id: string; readonly label: string; readonly domain_slug: string; readonly hook: string | null } | null;
}

/** `GET …/deep/{skillId}` — the professional and mastery layers (answers stay on the server). */
export function useDeepLessonQuery(skillId: string | undefined) {
  const learnerId = currentLearnerId();
  return useQuery({
    queryKey: ['deep', skillId],
    queryFn: () => apiFetch<DeepLesson>(`/v1/learners/${learnerId}/deep/${encodeURIComponent(skillId ?? '')}`),
    enabled: learnerId !== undefined && skillId !== undefined,
    staleTime: Infinity,
  });
}

/** `POST …/deep/{skillId}/answer` — scored on the server; moves application/transfer mastery. */
export function useDeepAnswerMutation(skillId: string) {
  const learnerId = currentLearnerId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { readonly layer: 'pro' | 'master'; readonly index: number; readonly choice: number }) =>
      apiFetch<{ readonly correct: boolean; readonly answer_index: number; readonly why: string }>(
        `/v1/learners/${learnerId}/deep/${encodeURIComponent(skillId)}/answer`,
        { method: 'POST', body: JSON.stringify(input) },
      ),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['learner-state', learnerId] }),
  });
}


export interface AcademyCourseSummary {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  readonly ready: boolean;
  readonly chapters: number;
  readonly lessons: number;
  readonly completed: number;
  /** Labs that belong to this course, and how many the learner has passed. */
  readonly labs: number;
  readonly labs_solved: number;
  readonly minutes: number;
}

export interface AcademySyllabus {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  readonly labs?: readonly { readonly id: string; readonly title: string; readonly solved: boolean }[];
  readonly chapters: readonly {
    readonly id: string;
    readonly title: string;
    readonly summary: string;
    readonly lessons: readonly { readonly id: string; readonly title: string; readonly objective: string; readonly minutes: number; readonly completed: boolean }[];
  }[];
}

export interface AcademyLessonView {
  readonly id: string;
  readonly course: string;
  readonly title: string;
  readonly objective: string;
  readonly minutes: number;
  readonly completed: boolean;
  readonly sections: readonly { readonly heading: string; readonly paragraphs: readonly string[]; readonly bullets?: readonly string[]; readonly code?: { readonly language: string; readonly code: string } }[];
  readonly key_points: readonly string[];
  readonly pitfalls: readonly string[];
  readonly pro_tip: string;
  readonly worked_examples?: readonly { readonly title: string; readonly body: string; readonly code?: { readonly language: string; readonly code: string } }[];
  readonly try_it?: readonly { readonly prompt: string; readonly answer: string }[];
  readonly recap?: string;
  /** The teaser for the next lesson (the lesson itself is `next`). */
  readonly next_text?: string | null;
  readonly sources: readonly { readonly title: string; readonly url: string }[];
  readonly quiz: readonly { readonly prompt: string; readonly options: readonly string[] }[];
  /** This course's labs, so a lesson can point at the hands-on work it prepares you for. */
  readonly labs: readonly { readonly id: string; readonly title: string; readonly solved: boolean }[];
  readonly next: { readonly id: string; readonly title: string } | null;
  readonly prev: { readonly id: string; readonly title: string } | null;
}

/** One answer from the teacher, with the passages it was built from. */
export interface TeacherAnswer {
  readonly text: string;
  readonly source: 'model' | 'deterministic';
  readonly citations: readonly { readonly n: number; readonly title: string; readonly url: string }[];
  readonly course: string | null;
  readonly lesson: string | null;
  /** False when the model answered twice and neither answer was Persian. */
  readonly persian: boolean;
  readonly turns: readonly { readonly role: 'user' | 'assistant'; readonly content: string; readonly at: string }[];
}

export interface TeacherAskInput {
  readonly question: string;
  readonly history: readonly ChatTurn[];
  readonly context: TeacherContext;
  readonly page: string;
}

const academyPath = (rest: string): string => `/v1/learners/${currentLearnerId()}/academy/${rest}`;

export function useAcademyCoursesQuery() {
  return useQuery({
    queryKey: ['academy-courses'],
    queryFn: () =>
      apiFetch<{ readonly courses: readonly AcademyCourseSummary[]; readonly resume: { readonly lesson_id: string; readonly title: string; readonly course: string } | null }>(academyPath('courses')),
    enabled: currentLearnerId() !== undefined,
  });
}

export interface LearningPathStage {
  readonly id: string;
  readonly title: string;
  readonly goal: string;
  readonly skip_if?: string;
  readonly courses: readonly { readonly id: string; readonly role: 'core' | 'optional'; readonly why: string }[];
}

/** The recommended order of courses (stages), the same for every learner. */
export function useLearningPathQuery() {
  return useQuery({
    queryKey: ['academy-path'],
    queryFn: () => apiFetch<{ readonly stages: readonly LearningPathStage[] }>(academyPath('path')),
    enabled: currentLearnerId() !== undefined,
    staleTime: 3_600_000,
  });
}

export function useSyllabusQuery(courseId: string | undefined) {
  return useQuery({
    queryKey: ['academy-course', courseId],
    queryFn: () => apiFetch<AcademySyllabus>(academyPath(`courses/${encodeURIComponent(courseId ?? '')}`)),
    enabled: currentLearnerId() !== undefined && courseId !== undefined,
  });
}

export function useAcademyLessonQuery(lessonId: string | undefined) {
  return useQuery({
    queryKey: ['academy-lesson', lessonId],
    queryFn: () => apiFetch<AcademyLessonView>(academyPath(`lessons/${encodeURIComponent(lessonId ?? '')}`)),
    enabled: currentLearnerId() !== undefined && lessonId !== undefined,
  });
}

export function useCompleteLessonMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (lessonId: string) => apiFetch<{ readonly completed: boolean }>(academyPath(`lessons/${encodeURIComponent(lessonId)}/complete`), { method: 'POST', body: '{}' }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['academy-courses'] });
      void queryClient.invalidateQueries({ queryKey: ['academy-course'] });
      void queryClient.invalidateQueries({ queryKey: ['academy-lesson'] });
    },
  });
}

export function useLessonQuizMutation(lessonId: string) {
  return useMutation({
    mutationFn: (input: { readonly index: number; readonly choice: number; readonly sure?: boolean }) =>
      apiFetch<{ readonly correct: boolean; readonly dont_know: boolean; readonly answer_index: number; readonly why: string }>(academyPath(`lessons/${encodeURIComponent(lessonId)}/quiz`), {
        method: 'POST',
        body: JSON.stringify(input),
      }),
  });
}

/**
 * `POST …/academy/teacher` — the one chat endpoint, used by the panel, the tutor
 * page and the lesson page. The context travels with the question, which is what
 * lets "اینو ساده‌تر بگو" mean something.
 */
export function useTeacherAskMutation() {
  return useMutation({
    mutationFn: (input: TeacherAskInput) => apiFetch<TeacherAnswer>(academyPath('teacher'), { method: 'POST', body: JSON.stringify(input) }),
  });
}

/** `GET …/academy/teacher?page=` — the conversation this page already has. */
export function useTeacherHistoryQuery(page: string, enabled = true) {
  return useQuery({
    queryKey: ['teacher-history', page],
    queryFn: () => apiFetch<{ readonly page: string; readonly turns: TeacherAnswer['turns'] }>(academyPath(`teacher?page=${encodeURIComponent(page)}`)),
    enabled: currentLearnerId() !== undefined && enabled,
  });
}

/** `POST …/academy/teacher/reset` — "new conversation", without a new database. */
export function useTeacherResetMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (page: string) =>
      apiFetch<{ readonly page: string; readonly turns: readonly unknown[] }>(academyPath('teacher/reset'), { method: 'POST', body: JSON.stringify({ page }) }),
    onSuccess: (_data, page) => {
      void queryClient.invalidateQueries({ queryKey: ['teacher-history', page] });
    },
  });
}

// ---- academy planner: plan, roadmap, profile, placement test -------------------------------------

export type PlanActionKind = 'repair' | 'review' | 'lesson' | 'lab' | 'check' | 'quick_check';
export type TrackName = 'foundations' | 'frontend' | 'backend' | 'ai' | 'mobile';

export interface PlanAction {
  readonly kind: PlanActionKind;
  readonly skill_id: string;
  readonly course_id: string;
  readonly lesson_id?: string;
  readonly exercise_id?: string;
  readonly minutes: number;
  readonly reason: string;
  readonly title: string;
  readonly course_title: string;
}

export interface RoadmapCourse {
  readonly course_id: string;
  readonly skills: number;
  readonly done: number;
  readonly remaining_minutes: number;
  readonly next_skill: string | null;
}

export interface LearnerProfileView {
  readonly goal: string;
  readonly track_weights: Readonly<Record<TrackName, number>>;
  readonly minutes_per_day: number;
}

export interface AcademyPlan {
  readonly profile: LearnerProfileView;
  readonly plan: readonly PlanAction[];
  readonly planned_minutes: number;
  readonly roadmap: {
    readonly courses: readonly RoadmapCourse[];
    readonly order: readonly string[];
    readonly remaining_minutes: number;
    readonly days_left: number | null;
  };
}

export interface JourneyNode {
  readonly skill_id: string;
  readonly course_id: string;
  readonly course_title: string;
  readonly title: string;
  readonly minutes: number;
  readonly state: 'done' | 'current' | 'next' | 'later';
  readonly weak: boolean;
  readonly lesson_id: string | null;
}

/** The whole road in study order, with where the learner stands on it (the journey map). */
export interface Journey {
  readonly nodes: readonly JourneyNode[];
  readonly done: number;
  readonly total: number;
  readonly current_index: number;
}

export function useJourneyQuery() {
  return useQuery({
    queryKey: ['academy-journey'],
    queryFn: () => apiFetch<Journey>(academyPath('journey')),
    enabled: currentLearnerId() !== undefined,
  });
}

export function useMentorGreetingQuery() {
  return useQuery({
    queryKey: ['academy-mentor-greeting'],
    queryFn: () => apiFetch<{ readonly text: string }>(academyPath('mentor/greeting')),
    enabled: currentLearnerId() !== undefined,
  });
}

export function useAcademyPlanQuery() {
  return useQuery({
    queryKey: ['academy-plan'],
    queryFn: () => apiFetch<AcademyPlan>(academyPath('plan')),
    enabled: currentLearnerId() !== undefined,
  });
}

export function useSaveProfileMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { readonly track_weights?: Partial<Record<TrackName, number>>; readonly minutes_per_day?: number }) =>
      apiFetch<LearnerProfileView>(academyPath('profile'), { method: 'PUT', body: JSON.stringify(input) }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['academy-plan'] });
    },
  });
}

export interface PlacementItemView {
  readonly item_id: string;
  readonly skill_id: string;
  readonly lesson_id: string;
  readonly prompt: string;
  readonly options: readonly string[];
}

export type PlacementVerdict = 'known' | 'unknown' | 'inferred_known' | 'inferred_unknown' | 'undecided';

export interface PlacementViewData {
  readonly session_id: string;
  readonly course_id: string;
  readonly item: PlacementItemView | null;
  readonly result: {
    readonly skills: readonly { readonly skill_id: string; readonly chapter_index: number; readonly verdict: PlacementVerdict; readonly p_known: number; readonly items: number }[];
    readonly finished: boolean;
    readonly items_asked: number;
    readonly start_chapter: number | null;
  };
}

export function usePlacementStartMutation() {
  return useMutation({
    mutationFn: (courseId: string) => apiFetch<PlacementViewData>(academyPath('placement/start'), { method: 'POST', body: JSON.stringify({ course_id: courseId }) }),
  });
}

export function usePlacementAnswerMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { readonly session_id: string; readonly item_id: string; readonly choice: number; readonly sure: boolean }) =>
      apiFetch<PlacementViewData & { readonly correct: boolean; readonly dont_know: boolean; readonly answer_index: number; readonly why: string }>(academyPath('placement/answer'), {
        method: 'POST',
        body: JSON.stringify(input),
      }),
    onSuccess: (data) => {
      if (data.result.finished) void queryClient.invalidateQueries({ queryKey: ['academy-plan'] });
    },
  });
}

// ---- academy report ---------------------------------------------------------------------------------

export interface ReportSkillLine {
  readonly skill_id: string;
  readonly course_id: string;
  readonly title: string;
  readonly effective: number;
  readonly confidence: number;
  readonly status: 'unknown' | 'weak' | 'learning' | 'review_due' | 'mastered';
}

export interface ReportCourse {
  readonly course_id: string;
  readonly title: string;
  readonly skills: number;
  readonly done: number;
  readonly mean_effective: number | null;
  readonly confidence: number | null;
  readonly evidence: { readonly quiz: number; readonly lab: number; readonly explain: number };
  readonly verdict: 'not_started' | 'in_progress' | 'solid' | 'mastered';
  readonly lab_coverage: { readonly with_labs: number; readonly with_lab_evidence: number };
  readonly quiz_only_mastery: number;
}

export interface AcademyReportData {
  readonly generated_at: string;
  readonly overall: { readonly skills: number; readonly measured: number; readonly mastered: number; readonly weak: number; readonly review_due: number; readonly mean_effective: number | null; readonly evidence_items: number };
  readonly courses: readonly ReportCourse[];
  readonly strengths: readonly ReportSkillLine[];
  readonly gaps: readonly ReportSkillLine[];
  readonly caveats: readonly ('nothing_measured' | 'quiz_only_mastery' | 'thin_evidence' | 'review_overdue')[];
}

export function useAcademyReportQuery() {
  return useQuery({
    queryKey: ['academy-report'],
    queryFn: () => apiFetch<AcademyReportData>(academyPath('report')),
    enabled: currentLearnerId() !== undefined,
  });
}

/* ------------------------------------------------------------------------------------------------
 * The comprehensive diagnostic, the educational dossier and the memory queue
 * ---------------------------------------------------------------------------------------------- */

export type KnowledgeLevel = 'beginner' | 'foundation' | 'intermediate' | 'advanced';

export interface DiagnosticQuestionView {
  readonly item_id: string;
  readonly skill_id: string;
  readonly course_id: string;
  readonly lesson_id: string;
  readonly prompt: string;
  readonly options: readonly string[];
  readonly difficulty: number;
}

export interface DiagnosticSessionView {
  readonly session_id: string;
  readonly questions: readonly DiagnosticQuestionView[];
  readonly answered: number;
  readonly total: number;
  readonly done: boolean;
}

export interface DiagnosticCourseEstimate {
  readonly course_id: string;
  readonly title: string;
  readonly asked: number;
  readonly correct: number;
  /** Answers where the learner said they could not even place the topic. */
  readonly dont_know: number;
  readonly skills_asked: number;
  readonly skills_total: number;
  readonly mean_p_known: number | null;
  readonly score: number | null;
  readonly level: KnowledgeLevel | null;
  /** Every question from this course came back "I don't know". */
  readonly unfamiliar: boolean;
  readonly confidence: number;
}

export interface DiagnosticResultView {
  readonly session_id: string;
  readonly finished_at: string | null;
  readonly done: boolean;
  readonly analysis: {
    readonly overall: {
      readonly asked: number;
      readonly correct: number;
      readonly dont_know: number;
      readonly accuracy: number;
      readonly mean_p_known: number;
      readonly level: KnowledgeLevel;
      readonly confidence: number;
    };
    readonly courses: readonly DiagnosticCourseEstimate[];
    readonly strongest: readonly DiagnosticCourseEstimate[];
    readonly weakest: readonly DiagnosticCourseEstimate[];
    readonly start_here: { readonly course_id: string; readonly skill_id: string; readonly lesson_id: string } | null;
  };
}

/** `GET …/academy/diagnostic/result` — null until the first finished sitting, not an error. */
export function useDiagnosticResultQuery() {
  return useQuery({
    queryKey: ['diagnostic-result'],
    queryFn: async (): Promise<DiagnosticResultView | null> => {
      try {
        return await apiFetch<DiagnosticResultView>(academyPath('diagnostic/result'));
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) return null;
        throw error;
      }
    },
    enabled: currentLearnerId() !== undefined,
  });
}

export function useStartDiagnosticMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => apiFetch<DiagnosticSessionView>(academyPath('diagnostic/start'), { method: 'POST', body: '{}' }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['dossier'] });
    },
  });
}

export function useAnswerDiagnosticMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { readonly session_id: string; readonly item_id: string; readonly choice: number; readonly sure: boolean }) =>
      apiFetch<{ readonly ok: true; readonly answered: number; readonly total: number; readonly done: boolean }>(academyPath('diagnostic/answer'), {
        method: 'POST',
        body: JSON.stringify(input),
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['diagnostic-result'] });
      void queryClient.invalidateQueries({ queryKey: ['dossier'] });
      void queryClient.invalidateQueries({ queryKey: ['academy-report'] });
      void queryClient.invalidateQueries({ queryKey: ['coach-report'] });
    },
  });
}

export interface DossierChapter {
  readonly skill_id: string;
  readonly title: string;
  readonly status: 'unknown' | 'weak' | 'learning' | 'review_due' | 'mastered';
  readonly done: boolean;
  readonly blocked_by: readonly { readonly skill_id: string; readonly title: string }[];
  readonly lesson_id: string;
  readonly lesson_title: string;
  readonly minutes: number;
}

export interface DossierCourse {
  readonly course_id: string;
  readonly title: string;
  readonly summary: string;
  readonly done: number;
  readonly total: number;
  readonly chapters: readonly DossierChapter[];
}

export interface DossierMemoryItem {
  readonly skill_id: string;
  readonly course_id: string;
  readonly course_title: string;
  readonly skill_title: string;
  readonly item_id: string;
  readonly prompt: string;
  readonly options: readonly string[];
  readonly due_at: string;
  readonly interval_days: number;
  readonly reps: number;
  readonly lapses: number;
  readonly retention: number;
}

export interface DossierAdvice {
  readonly code:
    | 'start_diagnostic'
    | 'spread_sessions'
    | 'test_yourself'
    | 'clear_reviews'
    | 'run_labs'
    | 'interleave'
    | 'relearn_weak'
    | 'keep_going';
  readonly params: Readonly<Record<string, number>>;
}

export interface DossierData {
  readonly generated_at: string;
  readonly learner: { readonly goal: string; readonly minutes_per_day: number };
  readonly diagnostic: {
    readonly session_id: string;
    readonly finished_at: string | null;
    readonly level: KnowledgeLevel;
    readonly accuracy: number;
    readonly asked: number;
    readonly correct: number;
    readonly mean_p_known: number;
    readonly confidence: number;
  } | null;
  readonly today: {
    readonly planned_minutes: number;
    readonly actions: readonly { readonly kind: string; readonly title: string; readonly course_title: string; readonly minutes: number; readonly href: string }[];
  };
  readonly courses: readonly DossierCourse[];
  readonly memory: { readonly due: number; readonly total: number; readonly at_risk: number; readonly items: readonly DossierMemoryItem[] };
  readonly report: {
    readonly window: { readonly from: string; readonly to: string; readonly days: number };
    readonly metrics: {
      readonly study_minutes: number;
      readonly active_days: number;
      readonly quizzes: number;
      readonly quiz_accuracy: number;
      readonly labs_passed: number;
      readonly labs_failed: number;
      readonly explains: number;
      readonly reviews: number;
      readonly reviews_correct: number;
      readonly courses_touched: number;
    };
    readonly advice: readonly DossierAdvice[];
    readonly reviews_due: number;
  };
  readonly activity: {
    readonly lessons_read: number;
    readonly quizzes: number;
    readonly labs_passed: number;
    readonly explains: number;
    readonly study_minutes: number;
    readonly diagnostic_sittings: number;
  };
}

/** `GET …/academy/dossier` — the whole educational file, assembled from recorded evidence. */
export function useDossierQuery() {
  return useQuery({
    queryKey: ['dossier'],
    queryFn: () => apiFetch<DossierData>(academyPath('dossier')),
    enabled: currentLearnerId() !== undefined,
  });
}

export function useMemoryReviewMutation() {
  return useMutation({
    mutationFn: (input: { readonly skill_id: string; readonly item_id: string; readonly choice: number; readonly sure: boolean }) =>
      apiFetch<{
        readonly correct: boolean;
        readonly dont_know: boolean;
        readonly answer_index: number;
        readonly why: string;
        readonly next_due_at: string;
        readonly interval_days: number;
      }>(academyPath('memory/review'), { method: 'POST', body: JSON.stringify(input) }),
    // Deliberately no invalidation here: refetching the dossier would drop the card the learner
    // just answered, taking the right/wrong explanation with it. The page refetches when they
    // move on to the next card.
  });
}

export interface LabVerdict {
  readonly understood: boolean;
  readonly score: number;
  readonly strengths: readonly string[];
  readonly gaps: readonly string[];
  readonly feedback: string;
  readonly hint: string;
  readonly source: 'model' | 'deterministic';
  readonly notice: string | null;
}

export interface LabView {
  readonly lesson_id: string;
  readonly status: 'active' | 'done' | 'review_lesson';
  readonly intro: string;
  readonly worked_example: { readonly title: string; readonly body: string; readonly code?: { readonly language: string; readonly code: string } };
  readonly task: {
    readonly id: string;
    readonly kind: 'code' | 'ordering' | 'short-answer';
    readonly prompt: string;
    readonly language: string | null;
    readonly starter: string | null;
    readonly items: readonly string[] | null;
    readonly hints: readonly string[];
  };
  readonly attempt: number;
  readonly max_attempts: number;
  readonly failed_tasks: number;
  readonly last_verdict: LabVerdict | null;
  readonly solution: string | null;
  readonly review_hint: string | null;
}

const labPath = (lessonId: string, tail = ''): string => `/v1/learners/${currentLearnerId()}/labs/${encodeURIComponent(lessonId)}${tail}`;

/** The lab of one lesson; a lesson without a lab answers 404, which the page shows as "no lab yet". */
export function useLabQuery(lessonId: string | undefined) {
  return useQuery({
    queryKey: ['lab', lessonId],
    queryFn: () => apiFetch<LabView>(labPath(lessonId ?? '')),
    enabled: currentLearnerId() !== undefined && lessonId !== undefined,
    retry: false,
  });
}

function useLabMutation<T>(lessonId: string, tail: string, body: (input: T) => unknown) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: T) => apiFetch<LabView>(labPath(lessonId, tail), { method: 'POST', body: JSON.stringify(body(input)) }),
    onSuccess: (view) => {
      queryClient.setQueryData(['lab', lessonId], view);
      void queryClient.invalidateQueries({ queryKey: ['learner-state', currentLearnerId()] });
    },
  });
}

export function useSubmitLabMutation(lessonId: string) {
  return useLabMutation<string>(lessonId, '/submit', (answer) => ({ answer }));
}

export function useRestartLabMutation(lessonId: string) {
  return useLabMutation<void>(lessonId, '/restart', () => ({}));
}
