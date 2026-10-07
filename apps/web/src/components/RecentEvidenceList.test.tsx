import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { RecentEvidenceList } from './RecentEvidenceList.js';
import type { LearningEvidence } from '../lib/queries.js';

const EVIDENCE: LearningEvidence = {
  evidence_id: 'evd_1',
  evidence_type: 'problem-attempt',
  target: { domain_slug: 'problem-solving' },
  observations: [{ outcome: 'partial', aspect: 'decomposition' }],
  observed_at: '2026-02-01T10:30:00.000Z',
};

describe('RecentEvidenceList', () => {
  it('says when nothing has been recorded', () => {
    render(<RecentEvidenceList evidence={[]} />);
    expect(screen.getByText(/nothing recorded yet/i)).toBeInTheDocument();
  });

  it('describes each record by type and domain rather than a bare timestamp', () => {
    render(<RecentEvidenceList evidence={[EVIDENCE]} />);
    expect(screen.getByText(/Problem attempt · Problem solving/)).toBeInTheDocument();
    expect(screen.getByText(/partial · decomposition/)).toBeInTheDocument();
  });

  it('exposes observed_at as a machine-readable time element', () => {
    render(<RecentEvidenceList evidence={[EVIDENCE]} />);
    // The visible text is rendered through `toLocaleDateString`, so its exact
    // wording depends on the runtime locale (`Feb 1, 2026` in en-US, `1 Feb 2026`
    // in en-GB) and asserting on it would pin the test to the machine that ran it.
    // What is locale-independent — and what actually matters — is that the raw
    // ISO string survives in `datetime` and that a human date replaces it on screen.
    const time = screen.getByText(/2026/).closest('time');
    expect(time).toHaveAttribute('datetime', '2026-02-01T10:30:00.000Z');
    expect(time?.textContent).not.toBe(EVIDENCE.observed_at);
  });

  it('falls back to the raw value when the timestamp will not parse', () => {
    render(<RecentEvidenceList evidence={[{ ...EVIDENCE, observed_at: 'not-a-date' }]} />);
    expect(screen.getByText('not-a-date')).toBeInTheDocument();
  });

  it('omits the observation line when a record carries none', () => {
    render(<RecentEvidenceList evidence={[{ ...EVIDENCE, observations: [] }]} />);
    expect(screen.queryByText(/decomposition/)).not.toBeInTheDocument();
  });
});