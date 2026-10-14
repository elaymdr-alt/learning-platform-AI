import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AppShell } from '../components/AppShell.js';
import { useAuthStore } from '../lib/auth-store.js';
import { en } from '../lib/i18n/en.js';
import { fa } from '../lib/i18n/fa.js';
import { useLanguageStore } from '../lib/i18n/index.js';
import { ComingSoonPage } from './ComingSoonPage.js';
import { DashboardPage } from './DashboardPage.js';
import { ExplorePage } from './ExplorePage.js';
import { PricingPage } from './PricingPage.js';
import { ProfilePage } from './ProfilePage.js';
import { SettingsPage } from './SettingsPage.js';

/**
 * Every translated page, rendered in Persian.
 *
 * The English catalogue is the oracle for "was this string translated": after rendering in
 * Persian, no complete English message may remain in the page. A hard-coded English literal that
 * slips back into a component fails here, whichever page it is on.
 */

const USER = {
  user_id: 'usr_1',
  email: 'ada@novalearn.test',
  display_name: 'Ada Lovelace',
  status: 'active' as const,
  created_at: '2026-01-01T00:00:00.000Z',
};
const PROFILE = { learner_id: 'lrn_1', timezone: 'Europe/London', status: 'active' as const };

/** Messages long enough to be a sentence, with no placeholder, and genuinely different in Persian. */
const ENGLISH_SENTENCES = (Object.keys(en) as (keyof typeof en)[])
  .filter((key) => !en[key].includes('{') && en[key].length >= 8 && en[key] !== fa[key])
  .map((key) => en[key]);

function expectNoEnglishLeft(): void {
  const text = document.body.textContent ?? '';
  const leaked = ENGLISH_SENTENCES.filter((sentence) => text.includes(sentence));
  expect(leaked).toEqual([]);
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
}

beforeEach(() => {
  useAuthStore.getState().setSession({ token: 'ath_1', user: USER, learnerProfiles: [PROFILE] });
  useLanguageStore.getState().setLanguage('fa');
});

afterEach(() => {
  vi.unstubAllGlobals();
  useAuthStore.getState().clearSession();
});

describe('pages in Persian', () => {
  it('renders the coming-soon page with the translated section name', () => {
    render(<ComingSoonPage title="معلم هوشمند" />);

    expect(screen.getByRole('heading', { name: 'معلم هوشمند به‌زودی می‌آید' })).toBeInTheDocument();
    expectNoEnglishLeft();
  });

  it('renders the pricing page, tiers and comparison table', () => {
    render(
      <MemoryRouter>
        <PricingPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { level: 1, name: 'هر طرح برای چیست' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'طلایی' })).toBeInTheDocument();
    // The table is a real table whose first column header and caption are translated.
    const table = screen.getByRole('table', { name: 'هر طرح NovaLearn چه چیزی دارد' });
    expect(within(table).getByRole('columnheader', { name: 'شامل' })).toBeInTheDocument();
    expect(within(table).getByRole('rowheader', { name: 'جلسه‌های معلم هوشمند' })).toBeInTheDocument();
    // Numerals stay Latin even inside Persian copy.
    expect(within(table).getByText('10 در ماه')).toBeInTheDocument();
    expectNoEnglishLeft();
  });

  it('renders the profile page with the status and date in Persian', () => {
    render(
      <MemoryRouter>
        <ProfilePage />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { level: 1, name: 'Ada Lovelace' })).toBeInTheDocument();
    expect(screen.getAllByText('فعال').length).toBeGreaterThan(0);
    expect(screen.getByText(/عضو از .*2026/)).toBeInTheDocument();
    expectNoEnglishLeft();
  });

  it('renders every settings tab in Persian', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <SettingsPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { level: 1, name: 'حساب شما، انتخاب شما' })).toBeInTheDocument();
    expectNoEnglishLeft();

    await user.click(screen.getByRole('tab', { name: 'حساب' }));
    expect(screen.getByText('Ada Lovelace')).toBeInTheDocument();
    expect(screen.getByText('پروفایل 1')).toBeInTheDocument();
    expectNoEnglishLeft();

    await user.click(screen.getByRole('tab', { name: 'داده و حریم خصوصی' }));
    // The panel lists every key the app writes — now including the language preference.
    expect(screen.getByText('novalearn-language')).toBeInTheDocument();
    expect(screen.getByText('ترجیح زبان')).toBeInTheDocument();
    expectNoEnglishLeft();
  });

  it('renders the explore catalogue with Persian names and count', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>().mockImplementation(async (input) => {
        const url = String(input);
        if (url.includes('/v1/domains')) {
          return json({
            domains: [
              { id: 'dom_001', slug: 'python', label: 'Python', teacher_agent_id: 'agn_teacher-python' },
              { id: 'dom_002', slug: 'data-science', label: 'Data science', teacher_agent_id: 'agn_teacher-datascience' },
            ],
          });
        }
        if (url.includes('/v1/learners/lrn_1/state')) {
          return json({ state: { learner_id: 'lrn_1', snapshot_version: 1, domains: {} } });
        }
        return json({ error: { code: 'X', message: 'boom' } }, 500);
      }),
    );
    const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });

    render(
      <QueryClientProvider client={client}>
        <MemoryRouter>
          <ExplorePage />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByRole('heading', { level: 1, name: 'کاوش' })).toBeInTheDocument();
    // Numerals stay Latin even inside Persian copy.
    expect(await screen.findByText('2 از 2 حوزه')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'پایتون' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'علم داده' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'جست‌وجوی حوزه‌ها' })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'شروع یادگیری' }).length).toBe(2);
    expectNoEnglishLeft();
  });

  it('renders the app shell: translated nav, language switch and logout label', () => {
    render(
      <MemoryRouter initialEntries={['/app/learning']}>
        <AppShell>
          <p>page body</p>
        </AppShell>
      </MemoryRouter>,
    );

    const nav = screen.getByRole('navigation', { name: 'منوی اصلی' });
    expect(within(nav).getByRole('link', { name: 'یادگیری من' })).toBeInTheDocument();
    expect(within(nav).getByRole('link', { name: 'معلم هوشمند' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'خروج' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'زبان' })).toBeInTheDocument();
    expectNoEnglishLeft();
  });

  it('renders the dashboard with Persian domain, activity, recommendation and dates', async () => {
    const state = {
      state: {
        learner_id: 'lrn_1',
        snapshot_version: 7,
        domains: {
          'problem-solving': {
            domain_slug: 'problem-solving',
            mastery_projection: 0.55,
            confidence_projection: 0.3,
            skills: { skl_a: { label: 'Decompose', mastery: 0.5, evidence_count: 4 } },
          },
        },
      },
    };
    const evidence = {
      evidence: [
        {
          evidence_id: 'evd_1',
          evidence_type: 'problem_solving',
          target: { domain_slug: 'problem-solving' },
          observations: [{ outcome: 'correct', aspect: 'knowledge' }],
          observed_at: '2026-02-01T10:30:00.000Z',
        },
      ],
    };
    const decision = {
      decision: {
        decision_id: 'dec_1',
        target_domain: 'problem-solving',
        target_skill_id: null,
        action_type: 'worked_example',
        rationale: [{ code: 'low_confidence', contribution: 0.4, detail: 'Only 3 attempts so far.' }],
        confidence: 0.5,
        status: 'active',
      },
    };
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>().mockImplementation(async (input) =>
        String(input).includes('next-action') ? json(decision) : String(input).includes('evidence') ? json(evidence) : json(state),
      ),
    );
    const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
    const user = userEvent.setup();

    render(
      <QueryClientProvider client={client}>
        <MemoryRouter><DashboardPage /></MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByText('خوش برگشتی، Ada Lovelace.')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'یادگیری من' })).toBeInTheDocument();
    // The domain name is the Persian label, not the capitalised slug.
    expect(await screen.findByRole('heading', { level: 3, name: 'حل مسئله' })).toBeInTheDocument();
    expect(screen.getByRole('progressbar', { name: 'تسلط' })).toHaveAttribute('aria-valuenow', '55');
    // Singular/plural observation wording and Latin numerals.
    expect(screen.getByText(/50% · 4 مشاهده/)).toBeInTheDocument();
    // The activity table row: evidence type · domain, outcome · aspect, Gregorian date, Latin digits.
    expect(await screen.findByText(/حل مسئله · حل مسئله/)).toBeInTheDocument();
    expect(screen.getByText(/درست · دانش/)).toBeInTheDocument();
    expect(screen.getByText(/2026/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /یک پیشنهاد بده/ }));
    expect(await screen.findByText(/مثال حل‌شده/)).toBeInTheDocument();
    expect(screen.getByText('اطمینان 50%')).toBeInTheDocument();
    expectNoEnglishLeft();
  });

  it('shows the retry action of an error banner in Persian', async () => {
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockImplementation(async () => json({ error: { code: 'X', message: 'boom' } }, 500)));
    const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });

    render(
      <QueryClientProvider client={client}>
        <MemoryRouter><DashboardPage /></MemoryRouter>
      </QueryClientProvider>,
    );

    expect((await screen.findAllByRole('button', { name: 'تلاش دوباره' })).length).toBeGreaterThan(0);
  });
});

describe('route table in Persian', () => {
  it('keeps a routed shell page readable in Persian end to end', () => {
    render(
      <MemoryRouter initialEntries={['/app/profile']}>
        <AppShell>
          <Routes>
            <Route path="/app/profile" element={<ProfilePage />} />
          </Routes>
        </AppShell>
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { level: 1, name: 'Ada Lovelace' })).toBeInTheDocument();
    expectNoEnglishLeft();
  });
});
