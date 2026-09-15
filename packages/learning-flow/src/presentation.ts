import type { ActivityType, CapabilityAspect } from '@lpa/contracts';

/**
 * Activity presentation — what the experience plane renders.
 *
 * Presentation is a projection of the decision and of authored content. It never
 * carries the expected answer or any scoring information: those are released
 * only after an answer has been submitted and recorded (master §17).
 */

export interface ActivityContext {
  readonly skill_id: string;
  readonly skill_label: string;
  readonly unit_id: string | null;
  readonly unit_title: string | null;
  readonly activity_type: ActivityType;
  readonly aspect: CapabilityAspect;
  readonly difficulty: number;
  /** How the target was chosen, in the decision's own vocabulary. */
  readonly target_rule: string;
}

export interface ExplanationPresentation {
  readonly kind: 'explanation';
  readonly title: string;
  readonly explanation: string;
  readonly key_points: readonly string[];
}

export interface WorkedExamplePresentation {
  readonly kind: 'worked_example';
  readonly title: string;
  readonly worked_example: string;
  readonly explanation: string;
}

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

export interface StartedActivity {
  readonly activity_id: string;
  readonly context: ActivityContext;
  readonly presentation: ActivityPresentation;
  /** Skills the material actually teaches, when it differs from the target. */
  readonly teaches_skill_id: string;
  readonly remediation: RemediationNote | null;
}

/** Recorded when the decision targets a blocked skill and its foundation is taught instead. */
export interface RemediationNote {
  readonly blocked_skill_id: string;
  readonly assigned_skill_id: string;
  readonly blocked_by_unit_id: string;
  readonly reason: string;
}

export interface AnswerFeedback {
  readonly correctness: 'correct' | 'partially_correct' | 'incorrect';
  readonly score: number;
  readonly expected_answer: string;
  readonly matched_rubric: readonly string[];
  readonly missed_rubric: readonly string[];
  /** Deterministic guidance from the authored material; never model-generated. */
  readonly hint: string | null;
  readonly next_step: string;
}

export interface SkillMovement {
  readonly skill_id: string;
  readonly label: string;
  readonly previous_mastery: number | null;
  readonly mastery: number;
  readonly confidence: number;
  readonly evidence_count: number;
  readonly trend: string;
}
