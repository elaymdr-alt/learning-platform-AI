import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';

import { AcademyPlanCard, hrefOfAction } from './AcademyPlanCard.js';
import { useLanguageStore } from '../lib/i18n/index.js';
import type { AcademyPlan, PlanAction } from '../lib/queries.js';

const action = (over: Partial<PlanAction>): PlanAction => ({
  kind: 'lesson',
  skill_id: 'python-c1',
  course_id: 'python',
  lesson_id: 'python-c1-l1',
  minutes: 12,
  reason: 'next_lesson',
  title: 'Python quick start',
  course_title: 'Python',
  ...over,
});

const DATA = (plan: readonly PlanAction[]): AcademyPlan => ({
  profile: { goal: 'software-engineer', track_weights: { foundations: 1, frontend: 1, backend: 1, ai: 1, mobile: 1 }, minutes_per_day: 90 },
  plan,
  planned_minutes: plan.reduce((n, a) => n + a.minutes, 0),
  roadmap: { courses: [], order: [], remaining_minutes: 100, days_left: 2 },
});

function renderCard(data: AcademyPlan) {
  return render(
    <MemoryRouter>
      <AcademyPlanCard data={data} />
    </MemoryRouter>,
  );
}

describe('AcademyPlanCard', () => {
  beforeEach(() => useLanguageStore.setState({ language: 'en' }));

  it('lists each action with its kind, minutes, reason and a start link', () => {
    renderCard(DATA([action({}), action({ kind: 'lab', lesson_id: undefined, exercise_id: 'lab-python', title: 'Lab: functions', reason: 'practice', minutes: 20 })]));
    expect(screen.getByRole('heading', { name: "Today's plan" })).toBeInTheDocument();
    expect(screen.getByText('Python quick start')).toBeInTheDocument();
    expect(screen.getByText('The next lesson on your road.')).toBeInTheDocument();
    expect(screen.getByText('32 minutes planned')).toBeInTheDocument();
    const links = screen.getAllByRole('link', { name: 'Start' }).map((a) => a.getAttribute('href'));
    expect(links).toEqual(['/app/lesson/python-c1-l1', '/app/practice/lab-python']);
    expect(screen.getByRole('link', { name: 'Roadmap and goals' })).toHaveAttribute('href', '/app/roadmap');
  });

  it('marks a repair differently and explains why', () => {
    renderCard(DATA([action({ kind: 'repair', reason: 'weak_gap' })]));
    expect(screen.getByText('Repair a gap')).toBeInTheDocument();
    expect(screen.getByText(/Your answers here were weak/)).toBeInTheDocument();
  });

  it('says so when nothing is left to plan', () => {
    renderCard(DATA([]));
    expect(screen.getByText('Everything planned is done. Check the roadmap.')).toBeInTheDocument();
  });

  it('renders in Persian', () => {
    useLanguageStore.setState({ language: 'fa' });
    renderCard(DATA([action({})]));
    expect(screen.getByRole('heading', { name: 'برنامه‌ی امروز' })).toBeInTheDocument();
    expect(screen.getByText('درس بعدی مسیرت.')).toBeInTheDocument();
  });

  it('sends checks and reviews to the lesson that holds the quiz, and other actions to the course', () => {
    expect(hrefOfAction(action({ kind: 'check', lesson_id: 'python-c1-l3' }))).toBe('/app/lesson/python-c1-l3');
    expect(hrefOfAction(action({ lesson_id: undefined }))).toBe('/app/courses/python');
  });
});
