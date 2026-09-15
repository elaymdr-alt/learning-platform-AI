import type { TechnologyDecision } from '@lpa/contracts';
import { lpaError, ok, type LpaError, type Result } from '@lpa/shared-kernel';

import { technologyDecision } from './technology-decisions.js';

/**
 * Financial gate — ADR-0006, phase 09 §17/§18.
 *
 * "A technology choice must not silently become a financial commitment."
 *
 * `technology-decisions.ts` describes what the platform would like to run on and
 * lists every paid or managed dependency as `deferred`. This module decides
 * whether such a dependency *may* be used, and the authority is a recorded
 * **approval artefact** — who approved, when, and why.
 *
 * The gate therefore fails closed in one direction only: a deferred decision
 * with no approval artefact cannot be selected, and the error is
 * `NOT_IMPLEMENTED` (from a caller's point of view an unapproved adapter is
 * unavailable, not merely misconfigured). A decision recorded as `rejected` can
 * never be promoted by an artefact.
 *
 * Two governance acts are required to adopt something:
 *   1. record the approval artefact (this gate), and
 *   2. update the decision record so the catalogue matches reality.
 * Neither is an environment variable, which is the point.
 */

export interface TechnologyApproval {
  readonly decision_id: string;
  readonly approved_by: string;
  readonly approved_at: string;
  /** Why it was approved; a blank rationale is not an approval. */
  readonly note: string;
}

export type ApprovalRegister = readonly TechnologyApproval[];

/** The approval artefact for a decision, if one has been recorded. */
export function approvalFor(
  decisionId: string,
  approvals: ApprovalRegister = [],
): TechnologyApproval | undefined {
  return approvals.find((approval) => approval.decision_id === decisionId);
}

/**
 * Fails closed unless the decision exists and a usable approval artefact has
 * been recorded for it.
 */
export function assertTechnologyApproved(
  decisionId: string,
  approvals: ApprovalRegister = [],
): Result<TechnologyDecision> {
  const decision = technologyDecision(decisionId);
  if (decision === undefined) {
    return {
      ok: false,
      error: lpaError('NOT_FOUND', `no technology decision record for "${decisionId}"`, { retryable: false }),
    };
  }

  const approval = approvalFor(decisionId, approvals);
  if (approval === undefined) {
    return {
      ok: false,
      error: lpaError(
        'NOT_IMPLEMENTED',
        `technology decision "${decision.decision_id}" (${decision.selected_option}) is ` +
          `${decision.decision_status} and has no recorded approval artefact: ADR-0006 requires an ` +
          `explicit approval before it may be selected`,
        {
          retryable: false,
          details: {
            decision_id: decision.decision_id,
            decision_status: decision.decision_status,
            cost_approval_status: decision.cost_approval_status,
          },
        },
      ),
    };
  }

  const invalid = invalidApproval(approval);
  if (invalid !== undefined) return { ok: false, error: invalid };

  if (decision.decision_status === 'rejected' || decision.cost_approval_status === 'rejected') {
    return {
      ok: false,
      error: lpaError(
        'POLICY_VIOLATION',
        `technology decision "${decision.decision_id}" is recorded as rejected; an approval artefact cannot ` +
          `promote a rejected decision`,
        { retryable: false, details: { decision_id: decision.decision_id } },
      ),
    };
  }

  return ok(decision);
}

/**
 * Refuses an approval register that could not have been recorded honestly.
 *
 * An artefact that names a decision no record describes is `NOT_FOUND` — it is
 * evidence of nothing — and one that records no approver, timestamp or rationale
 * is `VALIDATION_FAILED`. Both are checked *before* the gate is consulted, so a
 * broken register can never be mistaken for "this decision is simply not
 * approved yet".
 */
export function validateApprovalRegister(approvals: ApprovalRegister = []): Result<ApprovalRegister> {
  for (const approval of approvals) {
    if (technologyDecision(approval.decision_id) === undefined) {
      return {
        ok: false,
        error: lpaError(
          'NOT_FOUND',
          `approval artefact names no technology decision record: "${approval.decision_id}"`,
          { retryable: false, details: { decision_id: approval.decision_id } },
        ),
      };
    }
    const invalid = invalidApproval(approval);
    if (invalid !== undefined) return { ok: false, error: invalid };
  }
  return ok(approvals);
}

function invalidApproval(approval: TechnologyApproval): LpaError | undefined {
  if (approval.approved_by.trim() === '') {
    return lpaError('VALIDATION_FAILED', `approval for "${approval.decision_id}" names no approver`, {
      retryable: false,
    });
  }
  if (Number.isNaN(Date.parse(approval.approved_at))) {
    return lpaError('VALIDATION_FAILED', `approval for "${approval.decision_id}" has an invalid timestamp`, {
      retryable: false,
    });
  }
  if (approval.note.trim() === '') {
    return lpaError('VALIDATION_FAILED', `approval for "${approval.decision_id}" records no rationale`, {
      retryable: false,
    });
  }
  return undefined;
}

/** Decisions that are still unapproved, for an operator report. */
export function pendingApprovals(approvals: ApprovalRegister = []): readonly string[] {
  return [
    'prv_persistence-postgres',
    'prv_vector-store',
    'prv_model-provider',
    'prv_observability-otlp',
    'prv_workflow-runtime',
  ].filter((decisionId) => approvalFor(decisionId, approvals) === undefined);
}
