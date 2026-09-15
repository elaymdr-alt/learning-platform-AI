import type { DomainSlug, LearningEvidence, LearnerState, SkillState, Trend } from '@lpa/contracts';
import { clamp01, daysBetween, decay, saturate, weightedMean } from '@lpa/shared-kernel';

/**
 * Deterministic state estimation — phase 04 §16.
 *
 * This is the only place allowed to change canonical learner state, and it is
 * entirely deterministic (master §6, §8): no model is invoked here.
 *
 * Baseline model (calibrated later by the phase 11 evaluation harness):
 *
 *  mastery     exponential move from the current estimate toward the observed
 *              demonstration, with a step size that shrinks as evidence
 *              accumulates. A single strong observation can never produce
 *              mastery, and a single weak one can never erase it.
 *  confidence  saturating function of evidence count, discounted by how far the
 *              observation disagrees with the current estimate. Low evidence
 *              therefore yields uncertainty rather than false precision
 *              (phase 04 §17).
 *  retention   expected availability of previously demonstrated capability,
 *              defined as an idempotent function of the gap since the last
 *              observation: `decay(gapDays, halfLife)`. Recomputing it twice at
 *              the same instant yields the same value.
 *  trend       sign and magnitude of the mastery change.
 */

export interface EstimationParameters {
  /** Step size applied to the first observation (before evidence discounting). */
  readonly baseLearningRate: number;
  /** Evidence count at which the step size halves. */
  readonly adaptationHalfLife: number;
  /** Evidence count at which confidence reaches ~0.5. */
  readonly confidenceHalfSaturation: number;
  /** Days after which unused capability is expected to be half retained. */
  readonly retentionHalfLifeDays: number;
  /** Maximum number of evidence references retained per skill state. */
  readonly maxEvidenceRefs: number;
  /** Mastery change above which the trend is considered improving/declining. */
  readonly trendThreshold: number;
}

export const DEFAULT_ESTIMATION_PARAMETERS: EstimationParameters = {
  baseLearningRate: 0.6,
  adaptationHalfLife: 4,
  confidenceHalfSaturation: 4,
  retentionHalfLifeDays: 14,
  maxEvidenceRefs: 20,
  trendThreshold: 0.02,
};

export type StateSignalType = 'MasteryChanged' | 'RegressionDetected' | 'RetentionDecayDetected';

export interface StateSignal {
  readonly type: StateSignalType;
  readonly skill_id: string;
  readonly detail: string;
}

export interface EstimationInput {
  readonly state: LearnerState;
  readonly evidence: LearningEvidence;
  readonly now: Date;
  readonly parameters?: Partial<EstimationParameters>;
}

export interface EstimationOutcome {
  /** A new immutable snapshot. The input state is never mutated. */
  readonly state: LearnerState;
  readonly changed: readonly SkillState[];
  readonly signals: readonly StateSignal[];
  /** Evidence with no skill target is stored but cannot update skill state. */
  readonly unattributed: boolean;
}

/** Deterministic fingerprint of the state used to version decisions. */
export function stateFingerprint(state: LearnerState): string {
  const skills = Object.values(state.domains)
    .flatMap((domain) => Object.values(domain.skills))
    .map((skill) => `${skill.skill_id}:${skill.mastery.toFixed(4)}:${skill.confidence.toFixed(4)}`)
    .sort();
  return `${state.snapshot_version}|${skills.join(',')}`;
}

export function estimateState(input: EstimationInput): EstimationOutcome {
  const parameters: EstimationParameters = { ...DEFAULT_ESTIMATION_PARAMETERS, ...input.parameters };
  const { state, evidence, now } = input;

  const observations = evidence.observations.filter(
    (observation) => observation.target_skill_id !== undefined,
  );
  if (observations.length === 0) {
    return { state, changed: [], signals: [], unattributed: true };
  }

  const domainSlug = evidence.target.domain_slug as DomainSlug;
  const domain = state.domains[domainSlug] ?? {
    domain_slug: domainSlug,
    skills: {},
    mastery_projection: 0,
    confidence_projection: 0,
    active_plan_ref: null,
  };

  const changed: SkillState[] = [];
  const signals: StateSignal[] = [];

  for (const skillId of new Set(observations.map((observation) => observation.target_skill_id as string))) {
    const skillObservations = observations.filter((observation) => observation.target_skill_id === skillId);
    const previous = domain.skills[skillId] ?? bootstrapSkillState(skillId, domainSlug, evidence.observed_at);

    const observed = weightedMean(
      skillObservations.map((observation) => ({ value: observation.score, weight: observation.weight })),
    );
    const evidenceCount = previous.evidence_count + skillObservations.length;

    // Diminishing adaptation: the more we already know, the less one task moves it.
    const step = clamp01(parameters.baseLearningRate / (1 + previous.evidence_count / parameters.adaptationHalfLife));
    const weightFactor = Math.min(
      skillObservations.reduce((total, observation) => total + observation.weight, 0),
      2,
    );
    const mastery = clamp01(previous.mastery + step * weightFactor * (observed - previous.mastery));

    const disagreement = clamp01(Math.abs(observed - previous.mastery));
    const confidence = clamp01(saturate(evidenceCount, parameters.confidenceHalfSaturation) * (1 - disagreement));

    // Fresh evidence: the capability was just demonstrated, so its expected
    // availability is momentarily full. Decay resumes from this observation.
    const retentionSignal = 1;

    const delta = mastery - previous.mastery;
    const skillState: SkillState = {
      skill_id: skillId,
      domain_slug: domainSlug,
      label: previous.label,
      mastery,
      confidence,
      evidence_count: evidenceCount,
      last_evidence_at: evidence.observed_at,
      retention_signal: retentionSignal,
      trend: trendFor(delta, evidenceCount, parameters.trendThreshold),
      prerequisite_status: previous.prerequisite_status,
      evidence_refs: [...previous.evidence_refs, evidence.evidence_id].slice(-parameters.maxEvidenceRefs),
      previous_mastery: previous.mastery,
      change_reason: 'new_evidence',
      version: previous.version + 1,
      state_updated_at: now.toISOString(),
    };

    changed.push(skillState);
    signals.push(...signalsFor(skillState, previous, observed, evidence.observed_at, parameters));
  }

  const skills = { ...domain.skills };
  for (const skillState of changed) skills[skillState.skill_id] = skillState;

  return {
    state: {
      ...state,
      snapshot_version: state.snapshot_version + 1,
      domains: { ...state.domains, [domainSlug]: { ...domain, skills, ...projectDomain(skills) } },
      state_updated_at: now.toISOString(),
      updated_at: now.toISOString(),
    },
    changed,
    signals,
    unattributed: false,
  };
}

/**
 * Time-based retention decay, applied by the background sweep.
 *
 * Idempotent by construction: the value depends only on `last_evidence_at` and
 * the current instant, so a repeated sweep at the same time is a no-op.
 */
export function applyRetentionDecay(
  state: LearnerState,
  now: Date,
  parameters: Partial<EstimationParameters> = {},
): { readonly state: LearnerState; readonly decayed: readonly SkillState[] } {
  const merged: EstimationParameters = { ...DEFAULT_ESTIMATION_PARAMETERS, ...parameters };
  const decayed: SkillState[] = [];
  const domains: LearnerState['domains'] = {};

  for (const [domainSlug, domain] of Object.entries(state.domains)) {
    const skills: Record<string, SkillState> = {};
    for (const [skillId, skill] of Object.entries(domain.skills)) {
      const expected =
        skill.last_evidence_at === undefined
          ? skill.retention_signal
          : clamp01(decay(daysBetween(skill.last_evidence_at, now), merged.retentionHalfLifeDays));

      if (Math.abs(expected - skill.retention_signal) < 0.001) {
        skills[skillId] = skill;
        continue;
      }

      const next: SkillState = {
        ...skill,
        retention_signal: expected,
        version: skill.version + 1,
        change_reason: 'retention_decay',
        state_updated_at: now.toISOString(),
      };
      skills[skillId] = next;
      decayed.push(next);
    }
    domains[domainSlug] = { ...domain, skills, ...projectDomain(skills) };
  }

  if (decayed.length === 0) return { state, decayed };

  return {
    state: {
      ...state,
      domains,
      snapshot_version: state.snapshot_version + 1,
      state_updated_at: now.toISOString(),
      updated_at: now.toISOString(),
    },
    decayed,
  };
}

function bootstrapSkillState(skillId: string, domainSlug: DomainSlug, observedAt: string): SkillState {
  return {
    skill_id: skillId,
    domain_slug: domainSlug,
    label: skillId,
    mastery: 0,
    confidence: 0,
    evidence_count: 0,
    retention_signal: 1,
    trend: 'unknown',
    prerequisite_status: 'unknown',
    evidence_refs: [],
    previous_mastery: null,
    change_reason: 'new_evidence',
    version: 1,
    state_updated_at: observedAt,
  };
}

function trendFor(delta: number, evidenceCount: number, threshold: number): Trend {
  if (evidenceCount === 0) return 'unknown';
  if (delta > threshold) return 'improving';
  if (delta < -threshold) return 'declining';
  return 'stable';
}

/**
 * Signals derived from an observation — master §14.
 *
 * `RetentionDecayDetected` here means the learner performed materially below the
 * level expected after the elapsed gap: evidence of decay, not just elapsed time.
 */
function signalsFor(
  skillState: SkillState,
  previous: SkillState,
  observed: number,
  observedAt: string,
  parameters: EstimationParameters,
): StateSignal[] {
  const signals: StateSignal[] = [];
  const delta = skillState.mastery - previous.mastery;

  if (skillState.trend === 'improving') {
    signals.push({
      type: 'MasteryChanged',
      skill_id: skillState.skill_id,
      detail: `mastery ${previous.mastery.toFixed(3)} → ${skillState.mastery.toFixed(3)}`,
    });
  }

  if (skillState.trend === 'declining') {
    signals.push({
      type: 'RegressionDetected',
      skill_id: skillState.skill_id,
      detail: `mastery decreased by ${Math.abs(delta).toFixed(3)} on new evidence`,
    });
  }

  const gapDays = previous.last_evidence_at === undefined ? 0 : daysBetween(previous.last_evidence_at, observedAt);
  const expectedLevel = previous.mastery * decay(gapDays, parameters.retentionHalfLifeDays);
  if (gapDays >= parameters.retentionHalfLifeDays && previous.mastery > 0 && observed < expectedLevel * 0.7) {
    signals.push({
      type: 'RetentionDecayDetected',
      skill_id: skillState.skill_id,
      detail: `observed ${observed.toFixed(3)} against a decayed expectation of ${expectedLevel.toFixed(3)}`,
    });
  }

  return signals;
}

function projectDomain(skills: Readonly<Record<string, SkillState>>): {
  readonly mastery_projection: number;
  readonly confidence_projection: number;
} {
  const values = Object.values(skills);
  if (values.length === 0) return { mastery_projection: 0, confidence_projection: 0 };
  return {
    mastery_projection: weightedMean(values.map((skill) => ({ value: skill.mastery, weight: 1 + skill.evidence_count }))),
    confidence_projection: weightedMean(
      values.map((skill) => ({ value: skill.confidence, weight: 1 + skill.evidence_count })),
    ),
  };
}
