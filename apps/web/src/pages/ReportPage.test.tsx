import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ReportPage } from './ReportPage.js';
import { useLanguageStore } from '../lib/i18n/index.js';

const course = (over: Record<string, unknown>) => ({
  course_id: 'python',
  title: 'Python',
  skills: 8,
  done: 2,
  mean_effective: 0.62,
  confidence: 0.5,
  evidence: { quiz: 14, lab: 2, explain: 1 },
  verdict: 'in_progress',
  lab_coverage: { with_labs: 5, with_lab_evidence: 1 },
  quiz_only_mastery: 1,
  ...over,
});
const REPORT = {
  generated_at: '2026-10-01T00:00:00Z',
  overall: { skills: 161, measured: 12, mastered: 3, weak: 1, review_due: 2, mean_effective: 0.6, evidence_items: 40 },
  courses: [course({}), course({ course_id: 'git', title: 'Git', skills: 8, done: 0, mean_effective: null, confidence: null, verdict: 'not_started', evidence: { quiz: 0, lab: 0, explain: 0 }, lab_coverage: { with_labs: 0, with_lab_evidence: 0 }, quiz_only_mastery: 0 })],
  strengths: [{ skill_id: 'python-c2', course_id: 'python', title: 'Control flow', effective: 0.93, confidence: 0.7, status: 'mastered' }],
  gaps: [{ skill_id: 'python-c3', course_id: 'python', title: 'Data structures', effective: 0.2, confidence: 0.4, status: 'weak' }],
  caveats: ['quiz_only_mastery', 'review_overdue'],
};
const json = (body: unknown): Response => new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } });

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <ReportPage />
    </QueryClientProvider>,
  );
}

describe('ReportPage', () => {
  beforeEach(() => useLanguageStore.setState({ language: 'en' }));
  afterEach(() => vi.unstubAllGlobals());

  it('shows the counts, strengths, gaps, each course and the limits of the evidence', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json(REPORT)));
    renderPage();
    expect(await screen.findByRole('heading', { name: 'What the evidence says' })).toBeInTheDocument();
    expect(screen.getByText('12 of 161 chapters measured')).toBeInTheDocument();
    expect(screen.getByText('3 mastered')).toBeInTheDocument();
    expect(screen.getByText('Control flow')).toBeInTheDocument();
    expect(screen.getByText('93%')).toBeInTheDocument();
    expect(screen.getByText('Data structures')).toBeInTheDocument();
    expect(screen.getByText('2 of 8 chapters done')).toBeInTheDocument();
    expect(screen.getByText('Labs practised in 1 of 5 chapters that have one')).toBeInTheDocument();
    expect(screen.getByText('1 chapters are called mastered on quiz answers alone (a lab exists and was not run)')).toBeInTheDocument();
    expect(screen.getByText('Some mastery rests on multiple-choice answers only. A lab proves much more.')).toBeInTheDocument();
    expect(screen.getByText('Not started')).toBeInTheDocument();
  });

  it('says there is nothing to conclude when nothing is measured', async () => {
    const empty = { ...REPORT, overall: { ...REPORT.overall, measured: 0, mastered: 0, weak: 0, review_due: 0, evidence_items: 0, mean_effective: null }, strengths: [], gaps: [], caveats: ['nothing_measured'] };
    vi.stubGlobal('fetch', vi.fn(async () => json(empty)));
    renderPage();
    expect(await screen.findByText(/Nothing is measured yet/)).toBeInTheDocument();
    expect(screen.getAllByText('Nothing here yet.')).toHaveLength(2);
  });

  it('renders in Persian', async () => {
    useLanguageStore.setState({ language: 'fa' });
    vi.stubGlobal('fetch', vi.fn(async () => json(REPORT)));
    renderPage();
    expect(await screen.findByRole('heading', { name: 'شواهد چه می‌گویند' })).toBeInTheDocument();
  });

  it('offers a retry when the report cannot load', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ error: { code: 'X', message: 'x' } }), { status: 500, headers: { 'content-type': 'application/json' } })));
    renderPage();
    expect(await screen.findByRole('button', { name: /retry|try again/i })).toBeInTheDocument();
  });
});
