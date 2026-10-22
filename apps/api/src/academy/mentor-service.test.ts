import { describe, expect, it } from 'vitest';

import { PersonalStore } from '../coach/store.js';
import { journey, mentorBrief, mentorGreeting } from './mentor-service.js';

const NOW = new Date('2026-10-22T10:00:00Z');

describe('journey', () => {
  it('lists every chapter in study order with exactly one current chapter followed by a few next ones', () => {
    const trip = journey(new PersonalStore(), NOW);
    expect(trip.nodes.length).toBeGreaterThan(50);
    expect(trip.total).toBe(trip.nodes.length);
    expect(trip.nodes.filter((n) => n.state === 'current')).toHaveLength(1);
    expect(trip.nodes.filter((n) => n.state === 'next')).toHaveLength(3);
    expect(trip.nodes[trip.current_index]?.state).toBe('current');
    expect(trip.nodes.slice(0, trip.current_index).every((n) => n.state === 'done')).toBe(true);
  });

  it('points the current chapter at its first unread lesson', () => {
    const store = new PersonalStore();
    const first = journey(store, NOW).nodes[journey(store, NOW).current_index];
    expect(first?.lesson_id).not.toBeNull();
    store.log.completed.push(first?.lesson_id as string);
    const after = journey(store, NOW).nodes.find((n) => n.skill_id === first?.skill_id);
    expect(after?.lesson_id).not.toBe(first?.lesson_id);
  });
});

describe('mentor text', () => {
  it('describes where the learner stands and what to do today', () => {
    const brief = mentorBrief(new PersonalStore(), NOW);
    expect(brief).toContain('فصل جاری');
    expect(brief).toContain('برنامه‌ی امروز');
  });

  it('greets with the plan when no model is available', () => {
    const text = mentorGreeting(new PersonalStore(), NOW);
    expect(text).toContain('مربی');
    expect(text).toMatch(/\d+ دقیقه/);
  });
});
