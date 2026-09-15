import type {
  AgentDefinition,
  EvaluationCase,
  EvaluationMetric,
  PermissionScope,
  Question,
  QuestionVersion,
  TeachingLoopStage,
} from '@lpa/contracts';
import { ToolRegistry } from '@lpa/agent-runtime';
import { nextStage, selectActivityType, type GapSignals, type TeachingLoopEvent } from '@lpa/activities';
import { deterministicScoringEngine } from '@lpa/assessment';
import { isErr, ok, systemClock } from '@lpa/shared-kernel';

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
