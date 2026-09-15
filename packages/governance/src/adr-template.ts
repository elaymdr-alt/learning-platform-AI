import type { ArchitectureDecisionRecord as AdrRecord } from '@lpa/contracts';

/** Re-exported so governance consumers do not need to reach into contracts. */
export type ArchitectureDecisionRecord = AdrRecord;

export const ADR_FIELDS: readonly (keyof AdrRecord)[] = [
  'adr_id',
  'title',
  'problem',
  'context',
  'options',
  'trade_offs',
  'decision',
  'consequences',
  'status',
  'date',
  'superseded_by',
];

/**
 * The canonical ADR shape required by master §24.
 *
 * Kept as a template constant so a new ADR cannot omit a required field without
 * a visible compile error.
 */
export const ADR_TEMPLATE: Omit<AdrRecord, 'adr_id' | 'title'> = {
  problem: '',
  context: '',
  options: ['option A', 'option B'],
  trade_offs: [''],
  decision: '',
  consequences: [''],
  status: 'proposed',
  date: '2026-09-15',
  superseded_by: null,
};

export const ADR_STATUS_VALUES: readonly AdrRecord['status'][] = [
  'approved',
  'proposed',
  'superseded',
  'rejected',
];
