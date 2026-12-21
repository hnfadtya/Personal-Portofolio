import { describe, expect, test } from 'vitest';
import { groupByTrack } from '../../src/lib/projects';

const p = (title: string, o: Record<string, unknown> = {}) => ({
  title,
  track: 'ai' as const,
  featured: false,
  year: 2025,
  ...o,
});

describe('groupByTrack', () => {
  test('a secondary-track project appears only under its own track', () => {
    const x = [p('A', { secondaryTrack: 'software' })];
    expect(groupByTrack(x, 'ai').rest).toHaveLength(1);
    const sw = groupByTrack(x, 'software');
    expect(sw.rest).toHaveLength(0);
    expect(sw.featured).toHaveLength(0);
  });
  test('featured respects order, undefined last', () => {
    const x = [
      p('none', { featured: true }),
      p('five', { featured: true, order: 5 }),
      p('two', { featured: true, order: 2 }),
    ];
    expect(groupByTrack(x, 'ai').featured.map((f) => f.title)).toEqual(['two', 'five', 'none']);
  });
  test('rest sorts by year descending then title', () => {
    const x = [p('b', { year: 2024 }), p('z', { year: 2026 }), p('a', { year: 2024 })];
    expect(groupByTrack(x, 'ai').rest.map((r) => r.title)).toEqual(['z', 'a', 'b']);
  });
});
