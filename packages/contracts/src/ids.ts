import { idPattern } from '@lpa/shared-kernel';
import { z } from 'zod';

/**
 * Identifier schemas.
 *
 * Prefixes come from `@lpa/shared-kernel` so an identifier can never be
 * mistaken for a different aggregate at a module boundary (phase 07 §16).
 */

const prefixed = (prefix: Parameters<typeof idPattern>[0]): z.ZodString =>
  z.string().regex(idPattern(prefix), `expected a ${prefix}_* identifier`);

export const UserIdSchema = prefixed('usr');
export const LearnerIdSchema = prefixed('lrn');
export const DomainIdSchema = prefixed('dom');
export const SkillIdSchema = prefixed('skl');
export const ConceptIdSchema = prefixed('cnc');
export const PrerequisiteIdSchema = prefixed('prq');
export const LearningUnitIdSchema = prefixed('unt');
export const LearningPathIdSchema = prefixed('pth');
export const LearningPlanIdSchema = prefixed('pln');
export const LearningActivityIdSchema = prefixed('act');
export const LearningDecisionIdSchema = prefixed('dec');
export const EvidenceIdSchema = prefixed('evd');
export const AssessmentIdSchema = prefixed('asm');
export const QuestionIdSchema = prefixed('qst');
export const QuestionVersionIdSchema = prefixed('qvr');
export const AnswerIdSchema = prefixed('ans');
export const SourceIdSchema = prefixed('src');
export const ContentUnitIdSchema = prefixed('cnt');
export const WorkflowIdSchema = prefixed('wfl');
export const AgentIdSchema = prefixed('agn');
export const AgentExecutionIdSchema = prefixed('exc');
export const DomainEventIdSchema = prefixed('evt');
export const EvaluationResultIdSchema = prefixed('evl');
export const ProviderDecisionIdSchema = prefixed('prv');
export const SessionIdSchema = prefixed('ses');
export const AuthSessionIdSchema = prefixed('ath');
export const LifecycleActionIdSchema = prefixed('lca');
export const ExperimentIdSchema = prefixed('xpr');
export const ExperimentVariantIdSchema = prefixed('xva');
export const ExperimentAssignmentIdSchema = prefixed('xas');
export const ShadowComparisonIdSchema = prefixed('xob');
export const TraceIdSchema = prefixed('trc');

export type UserId = z.infer<typeof UserIdSchema>;
export type LearnerId = z.infer<typeof LearnerIdSchema>;
export type DomainId = z.infer<typeof DomainIdSchema>;
export type SkillId = z.infer<typeof SkillIdSchema>;
export type ConceptId = z.infer<typeof ConceptIdSchema>;
export type LearningUnitId = z.infer<typeof LearningUnitIdSchema>;
export type LearningPathId = z.infer<typeof LearningPathIdSchema>;
export type LearningPlanId = z.infer<typeof LearningPlanIdSchema>;
export type LearningActivityId = z.infer<typeof LearningActivityIdSchema>;
export type LearningDecisionId = z.infer<typeof LearningDecisionIdSchema>;
export type EvidenceId = z.infer<typeof EvidenceIdSchema>;
export type AssessmentId = z.infer<typeof AssessmentIdSchema>;
export type QuestionId = z.infer<typeof QuestionIdSchema>;
export type AnswerId = z.infer<typeof AnswerIdSchema>;
export type SourceId = z.infer<typeof SourceIdSchema>;
export type ContentUnitId = z.infer<typeof ContentUnitIdSchema>;
export type WorkflowId = z.infer<typeof WorkflowIdSchema>;
export type AgentId = z.infer<typeof AgentIdSchema>;
export type AgentExecutionId = z.infer<typeof AgentExecutionIdSchema>;
export type DomainEventId = z.infer<typeof DomainEventIdSchema>;
export type EvaluationResultId = z.infer<typeof EvaluationResultIdSchema>;
export type ProviderDecisionId = z.infer<typeof ProviderDecisionIdSchema>;
export type SessionId = z.infer<typeof SessionIdSchema>;
export type AuthSessionId = z.infer<typeof AuthSessionIdSchema>;
export type LifecycleActionId = z.infer<typeof LifecycleActionIdSchema>;
export type ExperimentId = z.infer<typeof ExperimentIdSchema>;
export type ExperimentVariantId = z.infer<typeof ExperimentVariantIdSchema>;
export type ExperimentAssignmentId = z.infer<typeof ExperimentAssignmentIdSchema>;
export type ShadowComparisonId = z.infer<typeof ShadowComparisonIdSchema>;
export type TraceId = z.infer<typeof TraceIdSchema>;
