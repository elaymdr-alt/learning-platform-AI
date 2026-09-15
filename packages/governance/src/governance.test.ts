import { describe, expect, it } from 'vitest';
import { fixedClock, isErr } from '@lpa/shared-kernel';

import { AdrRegistry } from './adr.js';
import { VersionedRegistry } from './registries.js';
import type { ArchitectureDecisionRecord } from './adr-template.js';

const deps = { clock: fixedClock('2026-09-15T10:00:00.000Z') };

describe('versioned registries (master §23)', () => {
  it('registers an artefact once and rejects silent content replacement', () => {
    const registry = new VersionedRegistry(deps);
    const first = registry.register({
      artefact_type: 'prompt',
      artefact_id: 'teacher.system',
      version: '1.0.0',
      content: { text: 'teach clearly' },
      registered_by: 'author',
    });
    expect(first.ok).toBe(true);

    // Identical re-registration is idempotent (safe for replays).
    expect(
      registry.register({
        artefact_type: 'prompt',
        artefact_id: 'teacher.system',
        version: '1.0.0',
        content: { text: 'teach clearly' },
        registered_by: 'author',
      }).ok,
    ).toBe(true);

    // Different content under the same version is a governance violation.
    const replaced = registry.register({
      artefact_type: 'prompt',
      artefact_id: 'teacher.system',
      version: '1.0.0',
      content: { text: 'teach differently' },
      registered_by: 'author',
    });
    expect(isErr(replaced)).toBe(true);
  });

  it('allows at most one active version per artefact', () => {
    const registry = new VersionedRegistry(deps);
    registry.register({
      artefact_type: 'scoring_formula',
      artefact_id: 'python.application',
      version: '1.0.0',
      content: { formula: 'similarity' },
      registered_by: 'author',
    });
    const second = registry.register({
      artefact_type: 'scoring_formula',
      artefact_id: 'python.application',
      version: '2.0.0',
      content: { formula: 'similarity+rubric' },
      registered_by: 'author',
    });
    expect(isErr(second)).toBe(true);

    // Registering as shadow is allowed; activation is an explicit operation.
    const shadow = registry.register({
      artefact_type: 'scoring_formula',
      artefact_id: 'python.application',
      version: '2.0.0',
      content: { formula: 'similarity+rubric' },
      registered_by: 'author',
      status: 'shadow',
    });
    expect(shadow.ok).toBe(true);

    const activated = registry.activate('scoring_formula', 'python.application', '2.0.0');
    expect(activated.ok).toBe(true);
    expect(registry.active('scoring_formula', 'python.application')?.version).toBe('2.0.0');
    expect(registry.get('scoring_formula', 'python.application', '1.0.0')?.status).toBe('deprecated');
  });

  it('rolls back to a previous version without losing history', () => {
    const registry = new VersionedRegistry(deps);
    registry.register({ artefact_type: 'model', artefact_id: 'balanced', version: '1.0.0', content: { m: 'a' }, registered_by: 'ops' });
    registry.register({ artefact_type: 'model', artefact_id: 'balanced', version: '2.0.0', content: { m: 'b' }, registered_by: 'ops', status: 'shadow' });
    registry.activate('model', 'balanced', '2.0.0');

    const rolledBack = registry.rollback('model', 'balanced', '1.0.0');
    expect(rolledBack.ok).toBe(true);
    expect(registry.active('model', 'balanced')?.version).toBe('1.0.0');
    expect(registry.versions('model', 'balanced')).toHaveLength(2);
  });
});

describe('ADR registry (master §24)', () => {
  const adr = (overrides: Partial<ArchitectureDecisionRecord> = {}): ArchitectureDecisionRecord => ({
    adr_id: 'ADR-0001',
    title: 'Record architecture decisions',
    problem: 'decisions were implicit',
    context: 'greenfield platform',
    options: ['markdown files', 'a wiki', 'nothing'],
    trade_offs: ['discoverability', 'maintenance'],
    decision: 'ADR markdown files in docs/adr',
    consequences: ['decisions are reviewable in the repository'],
    status: 'approved',
    date: '2026-09-15',
    superseded_by: null,
    ...overrides,
  });

  it('requires at least two considered options', () => {
    const registry = new AdrRegistry();
    expect(isErr(registry.register(adr({ options: ['only one'] })))).toBe(true);
  });

  it('supersedes instead of editing', () => {
    const registry = new AdrRegistry();
    registry.register(adr());
    const replacement = registry.supersede('ADR-0001', adr({ adr_id: 'ADR-0002', title: 'Revised decision' }));

    expect(replacement.ok).toBe(true);
    expect(registry.get('ADR-0001')?.status).toBe('superseded');
    expect(registry.get('ADR-0001')?.superseded_by).toBe('ADR-0002');
  });

  it('reports proposed decisions before a release', () => {
    const registry = new AdrRegistry();
    registry.register(adr({ adr_id: 'ADR-0003', status: 'proposed' }));
    const proposed = registry.assertNoProposedDecisions();
    expect(proposed.ok).toBe(true);
    if (proposed.ok) expect(proposed.value).toEqual(['ADR-0003']);
  });
});
