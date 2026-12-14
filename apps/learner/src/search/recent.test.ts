import { describe, expect, it } from 'vitest';
import { RECENT_MAX, recentOf, withRecent } from './recent';

describe('recent searches', () => {
  it('puts the newest first, once whatever its case, and keeps the most', () => {
    expect(withRecent(['ferritin', 'Duke criteria'], 'duke CRITERIA')).toEqual(['duke CRITERIA', 'ferritin']);
    expect(withRecent(['a b'], ' x')).toEqual(['a b']);
    const many = Array.from({ length: RECENT_MAX }, (_, i) => `word ${i}`);
    expect(withRecent(many, 'new one')).toHaveLength(RECENT_MAX);
  });

  it('reads only this doctor’s list, and nothing from a broken value', () => {
    const raw = JSON.stringify({ doctor: 'd1', words: ['ferritin', 1, 'x'] });
    expect(recentOf(raw, 'd1')).toEqual(['ferritin']);
    expect(recentOf(raw, 'd2')).toEqual([]);
    expect(recentOf('{', 'd1')).toEqual([]);
    expect(recentOf(null, 'd1')).toEqual([]);
  });
});
