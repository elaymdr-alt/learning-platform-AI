import { describe, expect, test } from 'vitest';
import { allowedConceptsUpTo } from './concepts.js';
import type { AcademyCourseContent } from './types.js';

const fixtureCourse: AcademyCourseContent = {
  id: 'c1',
  title: 'Course',
  summary: '',
  chapters: [
    {
      id: 'ch1',
      title: 'Chapter 1',
      summary: '',
      lessons: [
        {
          id: 'c1-l1',
          title: 'Lesson 1',
          objective: '',
          minutes: 10,
          sections: [],
          key_points: [],
          pitfalls: [],
          pro_tip: '',
          sources: [],
          quiz: [],
          concepts: ['a', 'b'],
        },
        {
          id: 'c1-l2',
          title: 'Lesson 2',
          objective: '',
          minutes: 10,
          sections: [],
          key_points: [],
          pitfalls: [],
          pro_tip: '',
          sources: [],
          quiz: [],
          concepts: ['b', 'c'],
        },
      ],
    },
    {
      id: 'ch2',
      title: 'Chapter 2',
      summary: '',
      lessons: [
        {
          id: 'c1-l3',
          title: 'Lesson 3',
          objective: '',
          minutes: 10,
          sections: [],
          key_points: [],
          pitfalls: [],
          pro_tip: '',
          sources: [],
          quiz: [],
          // no concepts field
        },
        {
          id: 'c1-l4',
          title: 'Lesson 4',
          objective: '',
          minutes: 10,
          sections: [],
          key_points: [],
          pitfalls: [],
          pro_tip: '',
          sources: [],
          quiz: [],
          concepts: ['d'],
        },
      ],
    },
  ],
};

describe('allowedConceptsUpTo', () => {
  test('returns concepts up to given lesson, deduped, order preserved', () => {
    expect(allowedConceptsUpTo(fixtureCourse, 'c1-l2')).toEqual(['a', 'b', 'c']);
  });

  test('first lesson only its own concepts', () => {
    expect(allowedConceptsUpTo(fixtureCourse, 'c1-l1')).toEqual(['a', 'b']);
  });

  test('unknown lesson returns empty array', () => {
    expect(allowedConceptsUpTo(fixtureCourse, 'nope')).toEqual([]);
  });

  test('duplicates collapsed, later lessons add new only', () => {
    expect(allowedConceptsUpTo(fixtureCourse, 'c1-l4')).toEqual(['a', 'b', 'c', 'd']);
  });
});
