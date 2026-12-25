import { describe, expect, it } from 'vitest';
import { tabMove } from './tabMove';

describe('how a tab opens in the apps (ADR-0036)', () => {
  it('a tab takes the place of the one it leaves', () => {
    expect(tabMove(['today'], 'search')).toBe('replace');
    expect(tabMove(['today'], 'today')).toBe('stay');
  });
  it('Search opened over the Library by Find: the Library is gone back to, any other tab leaves nothing behind it', () => {
    expect(tabMove(['library', 'search'], 'library')).toBe('back');
    expect(tabMove(['library', 'search'], 'today')).toBe('clear');
    expect(tabMove(['library', 'library/part/[number]', 'search'], 'today')).toBe('clear');
  });
});
