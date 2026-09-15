import type { DomainSlug, LearningEvidence, LearnerState } from '@lpa/contracts';
import { createDomainEvent } from '@lpa/events';
import type { DataStore } from '@lpa/persistence';
import type { UnitOfWork } from '@lpa/persistence';
import {
  conflict,
  lpaError,
  notFound,
  ok,
  type Clock,
  type IdPrefix,
  type Result,
} from '@lpa/shared-kernel';

import { applyRetentionDecay, estimateState, stateFingerprint, type EstimationParameters } from './estimation.js';

/**
 * Learner state service — the deterministic write boundary.
 *
 * Master §6/§8 and phase 08 §18: agents and models may propose; only this
 * service mutates canonical learner state. It is the only component allowed to
 * write `learner_state_snapshot` rows, and it always writes a new version.
 */

export interface LearnerStateServiceDependencies {
  readonly store: DataStore;
  readonly unitOfWork: UnitOfWork;
  readonly clock: Clock;
  readonly idGenerator: (prefix: IdPrefix) => string;
  readonly policyVersion: string;
  readonly parameters?: Partial<EstimationParameters>;
}

export interface IngestResult {
  readonly state: LearnerState;
  readonly evidence_ref: string;
  readonly snapshot_version: number;
  readonly signals: readonly string[];
}

export class LearnerStateService {
  private readonly deps: LearnerStateServiceDependencies;

  public constructor(deps: LearnerStateServiceDependencies) {
    this.deps = deps;
  }

  public async getState(learnerId: string): Promise<Result<LearnerState>> {
    const state = await this.deps.store.learnerStates.getCurrent(learnerId);
    return state === undefined ? { ok: false, error: notFound('learner state', learnerId) } : ok(state);
  }

  public async fingerprint(learnerId: string): Promise<Result<string>> {
    const current = await this.getState(learnerId);
    return current.ok ? ok(stateFingerprint(current.value)) : current;
  }

  /**
   * Records evidence and updates canonical state in one transaction, emitting
   * the corresponding events only after commit (phase 07 §18.3, master §14).
   */
  public async ingestEvidence(evidence: LearningEvidence): Promise<Result<IngestResult>> {
    const now = this.deps.clock.now();

    try {
      const result = await this.deps.unitOfWork.run(async (tx) => {
        const existingEvidence = await tx.store.evidence.get(evidence.evidence_id);
        if (existingEvidence !== undefined) {
          throw new Error(`duplicate evidence: ${evidence.evidence_id}`);
        }
        await tx.store.evidence.append(evidence);

        const current = await tx.store.learnerStates.getCurrent(evidence.learner_id);
        const base = current ?? bootstrapState(evidence, now.toISOString());

        const outcome = estimateState({
          state: base,
          evidence,
          now,
          ...(this.deps.parameters === undefined ? {} : { parameters: this.deps.parameters }),
        });

        await tx.store.learnerStates.saveSnapshot(outcome.state);

        tx.enqueue(
          createDomainEvent(
            {
              event_type: 'EvidenceCaptured',
              aggregate_type: 'LearningEvidence',
              aggregate_id: evidence.evidence_id,
              payload: { learner_id: evidence.learner_id, evidence_type: evidence.evidence_type },
              producer: 'learner-state',
              learner_id: evidence.learner_id,
              policy_version: this.deps.policyVersion,
            },
            { clock: this.deps.clock, idGenerator: this.deps.idGenerator },
          ),
        );

        if (outcome.changed.length > 0) {
          tx.enqueue(
            createDomainEvent(
              {
                event_type: 'LearnerStateUpdated',
                aggregate_type: 'LearnerState',
                aggregate_id: `${evidence.learner_id}@${outcome.state.snapshot_version}`,
                payload: {
                  snapshot_version: outcome.state.snapshot_version,
                  skills_changed: outcome.changed.map((skill) => skill.skill_id),
                },
                producer: 'learner-state',
                learner_id: evidence.learner_id,
                policy_version: this.deps.policyVersion,
              },
              { clock: this.deps.clock, idGenerator: this.deps.idGenerator },
            ),
          );
        }

        for (const signal of outcome.signals) {
          tx.enqueue(
            createDomainEvent(
              {
                event_type: signal.type,
                aggregate_type: 'SkillState',
                aggregate_id: signal.skill_id,
                payload: { detail: signal.detail },
                producer: 'learner-state',
                learner_id: evidence.learner_id,
                policy_version: this.deps.policyVersion,
              },
              { clock: this.deps.clock, idGenerator: this.deps.idGenerator },
            ),
          );
        }

        return {
          state: outcome.state,
          evidence_ref: evidence.evidence_id,
          snapshot_version: outcome.state.snapshot_version,
          signals: outcome.signals.map((signal) => `${signal.type}:${signal.skill_id}`),
        };
      });

      return ok(result);
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : String(cause);
      if (message.startsWith('duplicate evidence')) {
        return { ok: false, error: conflict(message) };
      }
      return { ok: false, error: lpaError('VALIDATION_FAILED', message) };
    }
  }

  /**
   * Archival closing snapshot (phase 07 §17).
   *
   * Flips `status` to `archived` in a new versioned snapshot — history is never
   * edited, so archival is just the last version before the learner goes quiet.
   * Returns `null` version when there is nothing to archive yet.
   */
  public async archiveLearner(learnerId: string): Promise<Result<{ readonly snapshot_version: number | null }>> {
    const now = this.deps.clock.now();
    try {
      const result = await this.deps.unitOfWork.run(async (tx) => {
        const current = await tx.store.learnerStates.getCurrent(learnerId);
        if (current === undefined) throw new Error(`learner state not found: ${learnerId}`);
        if (current.status === 'archived') {
          return { snapshot_version: current.snapshot_version };
        }

        await tx.store.learnerStates.saveSnapshot({
          ...current,
          snapshot_version: current.snapshot_version + 1,
          status: 'archived',
          state_updated_at: now.toISOString(),
          updated_at: now.toISOString(),
          provenance: {
            ...current.provenance,
            produced_by: 'learner-state.archive',
          },
        });
        return { snapshot_version: current.snapshot_version + 1 };
      });

      return ok(result);
    } catch (cause) {
      return { ok: false, error: lpaError('VALIDATION_FAILED', cause instanceof Error ? cause.message : String(cause)) };
    }
  }

  /**
   * Time-based retention sweep. Called by the background worker; produces new
   * snapshots only when the decay is material.
   */
  public async sweepRetention(learnerId: string): Promise<Result<{ readonly snapshot_version: number; readonly decayed: number }>> {
    const now = this.deps.clock.now();
    try {
      const result = await this.deps.unitOfWork.run(async (tx) => {
        const current = await tx.store.learnerStates.getCurrent(learnerId);
        if (current === undefined) throw new Error(`learner state not found: ${learnerId}`);

        const decayed = applyRetentionDecay(current, now, this.deps.parameters ?? {});
        if (decayed.decayed.length === 0) {
          return { snapshot_version: current.snapshot_version, decayed: 0 };
        }

        await tx.store.learnerStates.saveSnapshot(decayed.state);
        tx.enqueue(
          createDomainEvent(
            {
              event_type: 'RetentionDecayDetected',
              aggregate_type: 'LearnerState',
              aggregate_id: learnerId,
              payload: {
                snapshot_version: decayed.state.snapshot_version,
                skills: decayed.decayed.map((skill) => skill.skill_id),
              },
              producer: 'learner-state',
              learner_id: learnerId,
              policy_version: this.deps.policyVersion,
            },
            { clock: this.deps.clock, idGenerator: this.deps.idGenerator },
          ),
        );

        return { snapshot_version: decayed.state.snapshot_version, decayed: decayed.decayed.length };
      });

      return ok(result);
    } catch (cause) {
      return { ok: false, error: lpaError('VALIDATION_FAILED', cause instanceof Error ? cause.message : String(cause)) };
    }
  }
}

/**
 * Bootstrap state.
 *
 * A learner with no state yet must still be representable. The initial state is
 * created from the first evidence record; it deliberately carries zero mastery
 * and zero confidence, because no capability has been demonstrated yet.
 */
export function bootstrapState(evidence: LearningEvidence, createdAt: string): LearnerState {
  const domainSlug = evidence.target.domain_slug as DomainSlug;
  return {
    learner_id: evidence.learner_id,
    snapshot_version: 1,
    domains: {
      [domainSlug]: {
        domain_slug: domainSlug,
        skills: {},
        mastery_projection: 0,
        confidence_projection: 0,
        active_plan_ref: null,
      },
    },
    goals: [],
    state_updated_at: createdAt,
    status: 'active',
    schema_version: '1.0.0',
    created_at: createdAt,
    provenance: {
      produced_by: 'learner-state',
      producer_version: '0.1.0',
      method: 'deterministic',
    },
    audit_ref: {
      audit_id: `bootstrap:${evidence.evidence_id}`,
      actor: 'learner-state',
      recorded_at: createdAt,
    },
  };
}
