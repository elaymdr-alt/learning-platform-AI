import type { ActivityType, CapabilityAspect, PrerequisiteStatus, Trend } from '@lpa/contracts';
import { clamp01 } from '@lpa/shared-kernel';

/**
 * Activity taxonomy — phase 03 §16.
 *
 * The system chooses the activity type from the learner gap rather than always
 * generating more explanation. Selection here is deterministic and each
 * decision carries a machine-readable reason (master §P7).
 */

export interface ActivityTypeSpec {
  readonly activity_type: ActivityType;
  readonly primary_aspect: CapabilityAspect;
  readonly teaching_mode: 'present' | 'model' | 'scaffold' | 'practice' | 'test' | 'consolidate';
  readonly produces_evidence: boolean;
  readonly description: string;
}

export const ACTIVITY_TAXONOMY: readonly ActivityTypeSpec[] = [
  {
    activity_type: 'explain',
    primary_aspect: 'conceptual_understanding',
    teaching_mode: 'present',
    produces_evidence: false,
    description: 'present a concept the learner has not yet encountered',
  },
  {
    activity_type: 'worked_example',
    primary_aspect: 'conceptual_understanding',
    teaching_mode: 'model',
    produces_evidence: false,
    description: 'demonstrate a complete solution to reduce cognitive load',
  },
  {
    activity_type: 'guided_practice',
    primary_aspect: 'practical_skill',
    teaching_mode: 'scaffold',
    produces_evidence: true,
    description: 'practise with support and immediate corrective feedback',
  },
  {
    activity_type: 'independent_practice',
    primary_aspect: 'practical_skill',
    teaching_mode: 'practice',
    produces_evidence: true,
    description: 'practise unaided to confirm the skill is owned',
  },
  {
    activity_type: 'problem_solving',
    primary_aspect: 'problem_solving',
    teaching_mode: 'practice',
    produces_evidence: true,
    description: 'apply knowledge to an unfamiliar problem',
  },
  {
    activity_type: 'debugging',
    primary_aspect: 'debugging',
    teaching_mode: 'practice',
    produces_evidence: true,
    description: 'diagnose and repair a faulty artefact',
  },
  {
    activity_type: 'retrieval_practice',
    primary_aspect: 'retention',
    teaching_mode: 'consolidate',
    produces_evidence: true,
    description: 'recall without cues to strengthen retention',
  },
  {
    activity_type: 'review',
    primary_aspect: 'retention',
    teaching_mode: 'consolidate',
    produces_evidence: true,
    description: 'revisit previously mastered material on a schedule',
  },
  {
    activity_type: 'assessment',
    primary_aspect: 'knowledge',
    teaching_mode: 'test',
    produces_evidence: true,
    description: 'measure capability when the estimate is too uncertain to teach against',
  },
];

export function activitySpec(activityType: ActivityType): ActivityTypeSpec {
  const spec = ACTIVITY_TAXONOMY.find((candidate) => candidate.activity_type === activityType);
  if (spec === undefined) throw new RangeError(`unknown activity type: ${activityType}`);
  return spec;
}

export interface GapSignals {
  readonly mastery: number;
  readonly confidence: number;
  readonly evidence_count: number;
  readonly trend: Trend;
  readonly retention_signal: number;
  readonly prerequisite_status: PrerequisiteStatus;
  /** Consecutive failures on this skill, from history. */
  readonly repeated_failure_count: number;
  /** Weakest evidenced aspect for this skill. */
  readonly weakest_aspect: CapabilityAspect;
  /**
   * Material already served since the failure streak began (remediation credit).
   *
   * The teaching loop answers repeated failure by re-modelling (R4) and then
   * returning to practice (`adapt → practice`). Without this signal the loop
   * would serve the same re-modelling forever, because the failure count only
   * resets through evidence, and re-modelling produces none.
   */
  readonly remediation_served?: boolean;
  /** Optional learner preference; honoured only when it does not block evidence. */
  readonly preferred_activity_types?: readonly ActivityType[];
}

export interface ActivitySelection {
  readonly activity_type: ActivityType;
  readonly rule_id: string;
  readonly rationale: readonly string[];
}

/**
 * Deterministic activity selection. Rules are ordered by precedence so the same
 * signals always produce the same activity, and the firing rule is recorded.
 */
export function selectActivityType(signals: GapSignals): ActivitySelection {
  const confidence = clamp01(signals.confidence);
  const mastery = clamp01(signals.mastery);

  if (signals.prerequisite_status === 'blocked') {
    return selection(
      'explain',
      'R1.prerequisite_blocked',
      `prerequisite_status=blocked: teach the missing foundation before this skill`,
    );
  }

  if (signals.evidence_count < 2 || confidence < 0.3) {
    return selection(
      'assessment',
      'R2.insufficient_evidence',
      `evidence_count=${signals.evidence_count}, confidence=${confidence.toFixed(2)}: ` +
        `the estimate is too uncertain to teach against; gather evidence first`,
    );
  }

  if (signals.retention_signal < 0.6) {
    return selection(
      'retrieval_practice',
      'R3.retention_decay',
      `retention_signal=${signals.retention_signal.toFixed(2)}: schedule retrieval practice`,
    );
  }

  if (signals.trend === 'declining' || (signals.repeated_failure_count >= 2 && signals.remediation_served !== true)) {
    return selection(
      'worked_example',
      'R4.regression_or_repeated_failure',
      `trend=${signals.trend}, repeated_failures=${signals.repeated_failure_count}: ` +
        `re-model the solution instead of adding more explanation`,
    );
  }

  // Re-modelling was already served for this failure streak: return to practice
  // so the learner can act on it and the streak can resolve through evidence
  // (`adapt → practice`, phase 03 §17).
  if (signals.repeated_failure_count >= 2 && signals.remediation_served === true) {
    return selection(
      'guided_practice',
      'R4b.remediation_return_to_practice',
      `repeated_failures=${signals.repeated_failure_count} with re-modelling already served: ` +
        `return to scaffolded practice so the correction is tried`,
    );
  }

  if (signals.weakest_aspect === 'debugging') {
    return selection('debugging', 'R5.debugging_gap', 'weakest evidenced aspect is debugging');
  }

  if (signals.weakest_aspect === 'problem_solving' || signals.weakest_aspect === 'application') {
    return selection(
      'problem_solving',
      'R6.application_gap',
      `weakest evidenced aspect is ${signals.weakest_aspect}: apply the skill to unseen problems`,
    );
  }

  if (
    (signals.weakest_aspect === 'practical_skill' || signals.weakest_aspect === 'transfer') &&
    mastery >= 0.6
  ) {
    return selection(
      'independent_practice',
      'R7.skill_gap_high_mastery',
      `mastery=${mastery.toFixed(2)} with a practical gap: withdraw the scaffolding`,
    );
  }

  if (signals.weakest_aspect === 'practical_skill' || signals.weakest_aspect === 'transfer') {
    return selection(
      'guided_practice',
      'R8.skill_gap_scaffolded',
      `mastery=${mastery.toFixed(2)} with a practical gap: scaffold the practice`,
    );
  }

  if (signals.weakest_aspect === 'retention') {
    return selection('review', 'R9.retention_aspect', 'retention is the weakest evidenced aspect');
  }

  if (mastery < 0.4) {
    return selection(
      'explain',
      'R10.knowledge_gap',
      `mastery=${mastery.toFixed(2)} and the weakest aspect is ${signals.weakest_aspect}: teach it`,
    );
  }

  return selection(
    'retrieval_practice',
    'R11.consolidate',
    `mastery=${mastery.toFixed(2)} meets the teaching threshold; consolidate with retrieval`,
  );
}

function selection(activityType: ActivityType, ruleId: string, reason: string): ActivitySelection {
  return { activity_type: activityType, rule_id: ruleId, rationale: [reason] };
}
