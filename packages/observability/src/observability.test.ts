import { describe, expect, it } from 'vitest';
import { fixedClock, isErr, isOk, newId, sequenceRandomHex } from '@lpa/shared-kernel';
import type { CostPolicy } from '@lpa/contracts';

import { InMemoryCostMeter, evaluateBudget, routeTask } from './cost-meter.js';
import { InMemoryTracer } from './tracer.js';

const clock = fixedClock('2026-09-15T10:00:00.000Z');
const idGenerator = () => newId('trc', sequenceRandomHex());

describe('tracer (master §16)', () => {
  it('correlates nested spans under one trace id', () => {
    const tracer = new InMemoryTracer({ clock, idGenerator });
    const workflow = tracer.startSpan({
      kind: 'workflow',
      component: 'control-plane',
      operation: 'decide_next_action',
      learner_id: 'lrn_0123456789abcdef',
      workflow_id: 'wfl_0123456789abcdef',
    });
    const agent = workflow.child({ kind: 'agent', component: 'agent-runtime', operation: 'teacher.invoke' });
    agent.end({ model: { provider: 'stub', model: 'stub-1', prompt_version: 'p1' }, tokens: { input: 10, output: 20 } });
    workflow.end({ decision_outcome: 'guided_practice' });

    const records = tracer.records();
    expect(records).toHaveLength(2);
    expect(tracer.findByTrace(agent.context.trace_id)).toHaveLength(2);
    expect(records[1]?.context.parent_span_id).toBeNull();
    expect(records[0]?.context.parent_span_id).toBe(records[1]?.context.span_id);
    expect(records[0]?.input_tokens).toBe(10);
    expect(records[1]?.decision_outcome).toBe('guided_practice');
  });

  it('refuses to end the same span twice', () => {
    const tracer = new InMemoryTracer({ clock, idGenerator });
    const span = tracer.startSpan({ kind: 'component', component: 'x', operation: 'y' });
    span.end();
    expect(() => span.end()).toThrowError(/already ended/);
  });
});

describe('cost observability (phase 09 §19)', () => {
  const policy: CostPolicy = {
    policy_version: 'cost-policy@1.0.0',
    mode: 'enforce',
    budget_usd_per_month: 20,
    budget_usd_per_learner_day: 0.5,
    escalation_conditions: ['monthly budget exceeded'],
    approval_required_actions: ['enable paid provider'],
    routing_rules: [
      { rule_id: 'r1', task_class: 'deterministic', capability_class: 'no_model', max_cost_per_call_usd: 0, fallback_capability_class: null },
    ],
  };

  it('separates measurement from policy and never reports unknown cost as zero', () => {
    const meter = new InMemoryCostMeter({ clock, idGenerator: () => 'cst_1' });
    meter.record({
      dimension: 'learner',
      dimension_value: 'lrn_0123456789abcdef',
      provider: 'stub',
      service: 'model',
      units: 12,
      unit_name: 'output_tokens',
      cost_usd: null,
      cost_known: false,
      occurred_at: '2026-09-15T10:00:00.000Z',
    });

    expect(meter.spendSummary()).toEqual({ known_usd: 0, unknown_records: 1 });
  });

  it('reports but does not block in observe mode', () => {
    const meter = new InMemoryCostMeter({ clock, idGenerator: () => 'cst_1' });
    const observing: CostPolicy = { ...policy, mode: 'observe' };
    expect(meter.records()).toHaveLength(0);
    const result = evaluateBudget(observing, {
      dimension: 'learner',
      dimension_value: 'lrn_0123456789abcdef',
      limit_usd: 1,
      spent_usd: 5,
    });
    expect(isOk(result)).toBe(true);
  });

  it('blocks when enforcing a breached budget', () => {
    const result = evaluateBudget(policy, {
      dimension: 'learner',
      dimension_value: 'lrn_0123456789abcdef',
      limit_usd: 1,
      spent_usd: 5,
    });
    expect(isErr(result)).toBe(true);
    if (isErr(result)) expect(result.error.code).toBe('POLICY_VIOLATION');
  });

  it('routes deterministic tasks to no model at all', () => {
    expect(routeTask(policy, 'deterministic').capability_class).toBe('no_model');
    expect(routeTask(policy, 'teaching').matched_rule_id).toBeNull();
  });
});
