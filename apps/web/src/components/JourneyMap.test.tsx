import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';

import { useLanguageStore } from '../lib/i18n/index.js';
import type { JourneyNode } from '../lib/queries.js';
import { JourneyMap, hrefOfNode } from './JourneyMap.js';

const node = (over: Partial<JourneyNode>): JourneyNode => ({
  skill_id: 's',
  course_id: 'git',
  course_title: 'گیت',
  title: 'فصل',
  minutes: 20,
  state: 'later',
  weak: false,
  lesson_id: 'git-c1-l1',
  ...over,
});

function renderMap(nodes: readonly JourneyNode[]): void {
  render(
    <MemoryRouter>
      <JourneyMap nodes={nodes} />
    </MemoryRouter>,
  );
}

describe('JourneyMap', () => {
  beforeEach(() => useLanguageStore.setState({ language: 'en' }));

  it('opens the station the learner is in, marks the current chapter and links it to its first unread lesson', () => {
    renderMap([
      node({ skill_id: 'a', title: 'فصل اول', state: 'done', course_id: 'html', course_title: 'اچ‌تی‌ام‌ال' }),
      node({ skill_id: 'b', title: 'فصل دوم', state: 'current', lesson_id: 'git-c1-l2' }),
      node({ skill_id: 'c', title: 'فصل سوم', state: 'next', weak: true }),
    ]);
    expect(screen.getByRole('link', { name: /فصل دوم/ })).toHaveAttribute('href', '/app/lesson/git-c1-l2');
    expect(screen.getByRole('listitem', { current: 'step' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /فصل اول/ })).not.toBeInTheDocument();
  });

  it('unfolds another station on click', async () => {
    renderMap([node({ skill_id: 'a', title: 'فصل اول', state: 'done', course_id: 'html', course_title: 'اچ‌تی‌ام‌ال' }), node({ skill_id: 'b', state: 'current' })]);
    await userEvent.click(screen.getByRole('button', { name: /اچ‌تی‌ام‌ال/ }));
    expect(screen.getByRole('link', { name: /فصل اول/ })).toBeInTheDocument();
  });

  it('sends a chapter with every lesson read to its course', () => {
    expect(hrefOfNode(node({ lesson_id: null }))).toBe('/app/courses/git');
  });
});
