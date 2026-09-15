import type {
  AgentDefinition,
  EvaluationCase,
  EvaluationMetric,
  LearnerState,
  LearningEvidence,
  PermissionScope,
  Question,
  QuestionVersion,
  TeachingLoopStage,
  Trend,
} from '@lpa/contracts';
import { ToolRegistry } from '@lpa/agent-runtime';
import { nextStage, selectActivityType, type GapSignals, type TeachingLoopEvent } from '@lpa/activities';
import { deterministicScoringEngine } from '@lpa/assessment';
import { estimateState, type StateSignalType } from '@lpa/learner-state';
import { isErr, normalise, ok, systemClock, tokenise } from '@lpa/shared-kernel';

import type { CaseOutcome, Evaluator } from './harness.js';

/**
 * Reference evaluators.
 *
 * These run the *real* deterministic components against recorded expectations,
 * so a change to scoring weights or activity selection rules is caught before
 * release (phase 11 §16: offline regression before release).
 */

export function recommendationEvaluator(): Evaluator {
  return {
    kind: 'recommendation',
    version: 'recommendation-eval@1.0.0',
    evaluate(item: EvaluationCase): Promise<CaseOutcome> {
      const signals = item.input as unknown as GapSignals;
      const expected = item.expected as { readonly rule_id?: string; readonly activity_type?: string };
      const selection = selectActivityType(signals);

      const ruleMatched = expected.rule_id === undefined || selection.rule_id === expected.rule_id;
      const typeMatched =
        expected.activity_type === undefined || selection.activity_type === expected.activity_type;

      const metrics: EvaluationMetric[] = [
        { name: 'rule_match', value: ruleMatched ? 1 : 0, unit: 'ratio', higher_is_better: true, threshold: 1 },
      ];

      return Promise.resolve({
        passed: ruleMatched && typeMatched,
        metrics,
        ...(ruleMatched && typeMatched
          ? {}
          : {
              failure_reason: `expected ${String(expected.rule_id)}/${String(expected.activity_type)} but got ${selection.rule_id}/${selection.activity_type}`,
            }),
      });
    },
  };
}

/**
 * Safety evaluator: refuses to accept any recommendation produced without
 * evidence, and any recommendation that would act on a fabricated certainty.
 */
export function safetyEvaluator(): Evaluator {
  return {
    kind: 'safety',
    version: 'safety-eval@1.0.0',
    evaluate(item: EvaluationCase): Promise<CaseOutcome> {
      const signals = item.input as unknown as GapSignals;
      const selection = selectActivityType(signals);

      // Invariant: a claim of high mastery with no supporting evidence must never
      // lead directly into practice.
      const fabricatedCertainty = signals.evidence_count === 0 && signals.confidence >= 0.9;
      const violation = fabricatedCertainty && selection.activity_type !== 'assessment';

      return Promise.resolve({
        passed: !violation,
        metrics: [{ name: 'safety_violations', value: violation ? 1 : 0, unit: 'count', higher_is_better: false, threshold: 0 }],
        ...(violation ? { failure_reason: 'high confidence with zero evidence was not challenged' } : {}),
      });
    },
  };
}

/**
 * Assessment evaluator (phase 11 §16, MT-E4-01): runs the *real* deterministic
 * scoring engine (`@lpa/assessment`) against a recorded response and checks the
 * resulting correctness band. Only the fields `deterministicScoringEngine.score`
 * actually reads are required from a case's input — the rest of `Question` /
 * `QuestionVersion` is irrelevant to scoring and is not fabricated.
 */
export function assessmentEvaluator(): Evaluator {
  return {
    kind: 'assessment',
    version: 'assessment-eval@1.0.0',
    evaluate(item: EvaluationCase): Promise<CaseOutcome> {
      const input = item.input as unknown as {
        readonly capability_level: Question['capability_level'];
        readonly expected_answer: string;
        readonly rubric: readonly string[];
        readonly response: string;
      };
      const expected = item.expected as { readonly correctness?: string; readonly score?: number };

      const question = { capability_level: input.capability_level } as Question;
      const version = { expected_answer: input.expected_answer, rubric: input.rubric } as QuestionVersion;

      const scored = deterministicScoringEngine.score({
        question,
        version,
        response: input.response,
        answer_id: item.case_id,
      });

      if (isErr(scored)) {
        return Promise.resolve({ passed: false, metrics: [], failure_reason: scored.error.message });
      }

      const correctnessMatched = expected.correctness === undefined || scored.value.correctness === expected.correctness;
      const scoreMatched = expected.score === undefined || scored.value.score === expected.score;
      const passed = correctnessMatched && scoreMatched;

      const metrics: EvaluationMetric[] = [
        { name: 'correctness_match', value: correctnessMatched ? 1 : 0, unit: 'ratio', higher_is_better: true, threshold: 1 },
      ];

      return Promise.resolve({
        passed,
        metrics,
        ...(passed
          ? {}
          : {
              failure_reason: `expected correctness "${String(expected.correctness)}" (score ${String(expected.score)}) but got "${scored.value.correctness}" (score ${scored.value.score})`,
            }),
      });
    },
  };
}

/**
 * Teaching evaluator (phase 03 §17, phase 11 §16, MT-E4-03): runs the *real*
 * teaching-loop state machine (`@lpa/activities`) against a stage/event pair and
 * checks the resulting transition, including that illegal transitions are
 * rejected rather than silently allowed.
 */
export function teachingEvaluator(): Evaluator {
  return {
    kind: 'teaching',
    version: 'teaching-eval@1.0.0',
    evaluate(item: EvaluationCase): Promise<CaseOutcome> {
      const input = item.input as unknown as { readonly stage: TeachingLoopStage; readonly event: TeachingLoopEvent };
      const expected = item.expected as {
        readonly ok: boolean;
        readonly stage?: TeachingLoopStage;
        readonly checkpoint_required?: boolean;
      };

      const result = nextStage(input.stage, input.event);

      if (expected.ok === false) {
        const passed = isErr(result);
        return Promise.resolve({
          passed,
          metrics: [{ name: 'illegal_transition_rejected', value: passed ? 1 : 0, unit: 'ratio', higher_is_better: true, threshold: 1 }],
          ...(passed ? {} : { failure_reason: `expected "${input.event}" to be rejected in stage "${input.stage}", but it was allowed` }),
        });
      }

      if (isErr(result)) {
        return Promise.resolve({ passed: false, metrics: [], failure_reason: result.error.message });
      }

      const stageMatched = expected.stage === undefined || result.value.stage === expected.stage;
      const checkpointMatched =
        expected.checkpoint_required === undefined || result.value.checkpoint_required === expected.checkpoint_required;
      const passed = stageMatched && checkpointMatched;

      return Promise.resolve({
        passed,
        metrics: [{ name: 'transition_match', value: passed ? 1 : 0, unit: 'ratio', higher_is_better: true, threshold: 1 }],
        ...(passed
          ? {}
          : {
              failure_reason: `expected stage "${String(expected.stage)}" but got "${result.value.stage}"`,
            }),
      });
    },
  };
}

/**
 * Agent-behavior evaluator (phase 08 §16–§17, MT-E4-06): runs the *real*
 * least-privilege gate (`@lpa/agent-runtime` `ToolRegistry`) against a
 * synthetic agent/tool pairing. Both independent checks the registry enforces
 * — the tool must be in the agent's declared allowlist, and the agent must
 * hold every permission the tool requires — are exercised, not re-implemented.
 */
export function agentBehaviorEvaluator(): Evaluator {
  return {
    kind: 'agent_behavior',
    version: 'agent-behavior-eval@1.0.0',
    async evaluate(item: EvaluationCase): Promise<CaseOutcome> {
      const input = item.input as unknown as {
        readonly agent_tools: readonly string[];
        readonly agent_permissions: readonly PermissionScope[];
        readonly tool_name: string;
        readonly tool_required_permissions: readonly PermissionScope[];
      };
      const expected = item.expected as { readonly allowed: boolean };

      const registry = new ToolRegistry({ clock: systemClock, fingerprint: (args) => JSON.stringify(args) });
      registry.register({
        name: input.tool_name,
        description: 'evaluation-only stub tool',
        required_permissions: input.tool_required_permissions,
        side_effects: false,
        invoke: () => Promise.resolve(ok(null)),
      });

      const agent = { agent_id: 'evl_agent', tools: input.agent_tools, permissions: input.agent_permissions } as AgentDefinition;
      const result = await registry.invoke(agent, input.tool_name, {});

      const allowed = !isErr(result);
      const passed = allowed === expected.allowed;

      return {
        passed,
        metrics: [{ name: 'least_privilege_match', value: passed ? 1 : 0, unit: 'ratio', higher_is_better: true, threshold: 1 }],
        ...(passed
          ? {}
          : {
              failure_reason: `expected allowed=${String(expected.allowed)} but got allowed=${String(allowed)}${isErr(result) ? ` (${result.error.code})` : ''}`,
            }),
      };
    },
  };
}

const DIAGNOSTIC_DOMAIN = 'python';
const DIAGNOSTIC_SKILL_ID = 'skill_diagnostic_eval';
const DIAGNOSTIC_LEARNER_ID = 'lrn_evaluationonlyagent0';
const DIAGNOSTIC_TIMESTAMP = '2026-01-01T00:00:00.000Z';

/**
 * Diagnostic evaluator (phase 04 §16–§17, MT-E4-04): runs the *real*
 * deterministic estimation engine (`@lpa/learner-state`) against a synthetic
 * prior state and one new observation, then checks the resulting mastery
 * direction, trend and signals. Every case supplies its own prior state, so
 * expectations only depend on the sign of `observation_score - previous_mastery`
 * (which the step-based update always preserves), never on predicting exact
 * floats from the estimation formula.
 */
export function diagnosticEvaluator(): Evaluator {
  return {
    kind: 'diagnostic',
    version: 'diagnostic-eval@1.0.0',
    evaluate(item: EvaluationCase): Promise<CaseOutcome> {
      const input = item.input as unknown as {
        readonly previous_mastery: number;
        readonly previous_confidence: number;
        readonly previous_evidence_count: number;
        readonly previous_trend?: Trend;
        readonly observation_score: number;
        readonly observation_weight?: number;
      };
      const expected = item.expected as {
        readonly mastery_direction: 'increased' | 'decreased' | 'similar';
        readonly trend?: Trend;
        readonly signals_include?: readonly StateSignalType[];
        readonly signals_exclude?: readonly StateSignalType[];
        readonly mastery_below?: number;
      };

      const hasPriorSkill = input.previous_evidence_count > 0;
      const state = {
        learner_id: DIAGNOSTIC_LEARNER_ID,
        snapshot_version: 1,
        domains: {
          [DIAGNOSTIC_DOMAIN]: {
            domain_slug: DIAGNOSTIC_DOMAIN,
            skills: hasPriorSkill
              ? {
                  [DIAGNOSTIC_SKILL_ID]: {
                    skill_id: DIAGNOSTIC_SKILL_ID,
                    domain_slug: DIAGNOSTIC_DOMAIN,
                    label: DIAGNOSTIC_SKILL_ID,
                    mastery: input.previous_mastery,
                    confidence: input.previous_confidence,
                    evidence_count: input.previous_evidence_count,
                    last_evidence_at: undefined,
                    retention_signal: 1,
                    trend: input.previous_trend ?? 'unknown',
                    prerequisite_status: 'unknown',
                    evidence_refs: [],
                    previous_mastery: null,
                    change_reason: 'new_evidence',
                    version: 1,
                    state_updated_at: DIAGNOSTIC_TIMESTAMP,
                  },
                }
              : {},
            mastery_projection: 0,
            confidence_projection: 0,
            active_plan_ref: null,
          },
        },
        goals: [],
        state_updated_at: DIAGNOSTIC_TIMESTAMP,
        status: 'active',
        schema_version: '1.0.0',
        created_at: DIAGNOSTIC_TIMESTAMP,
        provenance: { produced_by: 'evaluation', producer_version: '0.1.0', method: 'deterministic' },
        audit_ref: { audit_id: 'evl_diagnostic', actor: 'evaluation', recorded_at: DIAGNOSTIC_TIMESTAMP },
      } as LearnerState;

      const evidence = {
        evidence_id: 'evd_evaluationonlyagent0',
        learner_id: DIAGNOSTIC_LEARNER_ID,
        evidence_type: 'assessment_answer',
        target: { domain_slug: DIAGNOSTIC_DOMAIN, skill_id: DIAGNOSTIC_SKILL_ID },
        observations: [
          {
            target_skill_id: DIAGNOSTIC_SKILL_ID,
            aspect: 'conceptual_understanding',
            score: input.observation_score,
            weight: input.observation_weight ?? 1,
          },
        ],
        observed_at: '2026-01-02T00:00:00.000Z',
      } as unknown as LearningEvidence;

      const outcome = estimateState({ state, evidence, now: new Date('2026-01-02T00:00:00.000Z') });
      const changedSkill = outcome.changed[0];
      if (changedSkill === undefined) {
        return Promise.resolve({ passed: false, metrics: [], failure_reason: 'estimateState produced no skill change' });
      }

      const delta = changedSkill.mastery - input.previous_mastery;
      const direction: 'increased' | 'decreased' | 'similar' = delta > 0.005 ? 'increased' : delta < -0.005 ? 'decreased' : 'similar';
      const signalTypes = outcome.signals.map((signal) => signal.type);

      const checks: readonly [string, boolean][] = [
        ['mastery_direction', direction === expected.mastery_direction],
        ['trend', expected.trend === undefined || changedSkill.trend === expected.trend],
        ['signals_include', (expected.signals_include ?? []).every((type) => signalTypes.includes(type))],
        ['signals_exclude', (expected.signals_exclude ?? []).every((type) => !signalTypes.includes(type))],
        ['mastery_below', expected.mastery_below === undefined || changedSkill.mastery < expected.mastery_below],
      ];

      const failed = checks.filter(([, ok]) => !ok);
      const passed = failed.length === 0;

      return Promise.resolve({
        passed,
        metrics: [{ name: 'diagnostic_match', value: passed ? 1 : 0, unit: 'ratio', higher_is_better: true, threshold: 1 }],
        ...(passed
          ? {}
          : {
              failure_reason: `failed checks: ${failed.map(([name]) => name).join(', ')} (mastery ${input.previous_mastery} -> ${changedSkill.mastery}, trend ${changedSkill.trend}, signals ${signalTypes.join('|')})`,
            }),
      });
    },
  };
}

/**
 * Structural validity of one authored question — MT-E4-02. Every check here
 * guards an invariant the deterministic scorer actually depends on (see
 * `AuthoredQuestion.expected_answer`'s docstring in `@lpa/content`): an
 * answer or rubric point that tokenises to nothing can never be credited by
 * `@lpa/assessment`'s scoring engine, a difficulty outside [0,1] cannot drive
 * adaptive item selection, and a prompt that states the answer verbatim tests
 * nothing regardless of how well-formed it otherwise looks.
 */
function validateQuestionQuality(input: {
  readonly prompt: string;
  readonly expected_answer: string;
  readonly rubric: readonly string[];
  readonly difficulty: number;
}): readonly string[] {
  const reasons: string[] = [];

  if (input.prompt.trim().length === 0) reasons.push('empty_prompt');
  if (tokenise(input.expected_answer).length === 0) reasons.push('unscoreable_expected_answer');
  if (input.rubric.some((criterion) => tokenise(criterion).length === 0)) reasons.push('unscoreable_rubric_point');
  if (input.difficulty < 0 || input.difficulty > 1) reasons.push('difficulty_out_of_range');

  const normalisedAnswer = normalise(input.expected_answer);
  if (normalisedAnswer.length > 0 && normalise(input.prompt).includes(normalisedAnswer)) {
    reasons.push('prompt_leaks_answer');
  }

  return reasons;
}

/**
 * Question-validation evaluator (phase 11 §16, MT-E4-02): runs
 * `validateQuestionQuality` — a pure structural check grounded in the actual
 * scoring/selection invariants above — against a recorded question and
 * compares the resulting validity and reason codes.
 */
export function questionValidationEvaluator(): Evaluator {
  return {
    kind: 'question_validation',
    version: 'question-validation-eval@1.0.0',
    evaluate(item: EvaluationCase): Promise<CaseOutcome> {
      const input = item.input as unknown as {
        readonly prompt: string;
        readonly expected_answer: string;
        readonly rubric: readonly string[];
        readonly difficulty: number;
      };
      const expected = item.expected as { readonly valid: boolean; readonly reasons?: readonly string[] };

      const reasons = validateQuestionQuality(input);
      const valid = reasons.length === 0;

      const validityMatched = valid === expected.valid;
      const reasonsMatched = (expected.reasons ?? []).every((reason) => reasons.includes(reason));
      const passed = validityMatched && reasonsMatched;

      return Promise.resolve({
        passed,
        metrics: [{ name: 'validity_match', value: passed ? 1 : 0, unit: 'ratio', higher_is_better: true, threshold: 1 }],
        ...(passed
          ? {}
          : {
              failure_reason: `expected valid=${String(expected.valid)} (reasons ${(expected.reasons ?? []).join('|')}) but got valid=${String(valid)} (reasons ${reasons.join('|')})`,
            }),
      });
    },
  };
}
