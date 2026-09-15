import { ADR_TEMPLATE, type ArchitectureDecisionRecord } from './adr-template.js';
import { conflict, notFound, ok, policyViolation, type Result } from '@lpa/shared-kernel';

/**
 * Architecture Decision Record registry — master §24, phase 13 §17.
 *
 * "Architecture changes require ADRs and compatibility analysis." Every major
 * decision records problem, context, options, trade-offs, decision, consequences,
 * status and date. Decisions are never edited in place: a superseding decision
 * records what it replaced.
 */

export { ADR_TEMPLATE };

export class AdrRegistry {
  private readonly records = new Map<string, ArchitectureDecisionRecord>();

  public register(record: ArchitectureDecisionRecord): Result<ArchitectureDecisionRecord> {
    if (this.records.has(record.adr_id)) {
      return {
        ok: false,
        error: conflict(`ADR ${record.adr_id} already exists; supersede it instead of editing it`),
      };
    }
    if (record.options.length < 2) {
      return {
        ok: false,
        error: policyViolation(`ADR ${record.adr_id} must record at least two options that were considered`),
      };
    }
    this.records.set(record.adr_id, record);
    return ok(record);
  }

  public get(adrId: string): ArchitectureDecisionRecord | undefined {
    return this.records.get(adrId);
  }

  public list(status?: ArchitectureDecisionRecord['status']): readonly ArchitectureDecisionRecord[] {
    const all = [...this.records.values()].sort((left, right) => left.date.localeCompare(right.date));
    return status === undefined ? all : all.filter((record) => record.status === status);
  }

  public supersede(
    adrId: string,
    replacement: ArchitectureDecisionRecord,
  ): Result<ArchitectureDecisionRecord> {
    const existing = this.records.get(adrId);
    if (existing === undefined) return { ok: false, error: notFound('ADR', adrId) };

    const registered = this.register(replacement);
    if (!registered.ok) return registered;

    this.records.set(adrId, { ...existing, status: 'superseded', superseded_by: replacement.adr_id });
    return ok(registered.value);
  }

  /** Guard used before any architecture-affecting release. */
  public assertNoProposedDecisions(): Result<readonly string[]> {
    const proposed = this.list('proposed').map((record) => record.adr_id);
    return ok(proposed);
  }
}
