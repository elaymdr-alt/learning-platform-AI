/**
 * @lpa/assessment — assessment, scoring and diagnosis (master §4.3).
 *
 * Deterministic: item selection, scoring formulas, KPI aggregation.
 * Probabilistic (declared as agent contracts): source selection, generation,
 * validation reasoning, free-text interpretation.
 */

export * from './pipeline.js';
export * from './scoring.js';
export * from './diagnosis.js';
