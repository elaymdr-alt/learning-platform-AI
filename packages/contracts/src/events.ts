import { z } from 'zod';

import { TimestampSchema } from './common.js';
import { DomainEventIdSchema } from './ids.js';

/**
 * Domain event catalogue — master §14.
 *
 * Important state changes produce domain events. Events support history,
 * analytics, notifications, supervisor reports, replanning and auditability.
 * Events are facts about something that already happened; they are not commands.
 */

export const DomainEventTypeSchema = z.enum([
  'AssessmentCompleted',
  'AssessmentStarted',
  'DiagnosticUpdated',
  'LearningPlanCreated',
  'LearningPlanReplanned',
  'LearningPathRevised',
  'LearningActivityStarted',
  'LearningActivityCompleted',
  'EvidenceCaptured',
  'EvidenceRetracted',
  'LearnerStateUpdated',
  'MasteryChanged',
  'RetentionDecayDetected',
  'RegressionDetected',
  'LearningDecisionCreated',
  'LearningDecisionOutcomeRecorded',
  'ReplanningTriggered',
  'AgentExecutionCompleted',
  'AgentExecutionFailed',
  'ModelInvocationDegraded',
  'EvaluationGateEvaluated',
  'CostThresholdExceeded',
  'LearnerInactivityDetected',
  'LearnerArchived',
  'LearnerDataErased',
  'GuardrailTriggered',
]);

/**
 * Event envelope. `workflow_id` and `trace_id` are optional because some facts
 * originate outside a workflow (imports, scheduled scans).
 */
export const DomainEventSchema = z.object({
  event_id: DomainEventIdSchema,
  event_type: DomainEventTypeSchema,
  event_version: z.number().int().positive().default(1),
  occurred_at: TimestampSchema,
  recorded_at: TimestampSchema,
  aggregate_type: z.string().min(1),
  aggregate_id: z.string().min(1),
  learner_id: z.string().regex(/^lrn_/).nullable().default(null),
  workflow_id: z.string().regex(/^wfl_/).nullable().default(null),
  trace_id: z.string().regex(/^trc_/).nullable().default(null),
  correlation_id: z.string().nullable().default(null),
  payload: z.record(z.string(), z.unknown()),
  policy_version: z.string().min(1).optional(),
  producer: z.string().min(1),
  schema_version: z.string().regex(/^\d+\.\d+\.\d+$/),
});

/** Events emitted by a workflow, in order, with delivery status. */
export const EventDeliverySchema = z.object({
  event_id: z.string().regex(/^evt_/),
  subscriber: z.string().min(1),
  status: z.enum(['pending', 'delivered', 'failed', 'dead_lettered']),
  attempts: z.number().int().nonnegative().default(0),
  last_error: z.string().optional(),
});

export type DomainEventType = z.infer<typeof DomainEventTypeSchema>;
export type DomainEvent = z.infer<typeof DomainEventSchema>;
export type EventDelivery = z.infer<typeof EventDeliverySchema>;
export const DOMAIN_EVENT_TYPES = DomainEventTypeSchema.options;
