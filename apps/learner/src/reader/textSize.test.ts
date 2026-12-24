import { describe, expect, it, vi } from 'vitest';
import { MIDDLE_STOP, TEXT_STOPS, validStop } from './textStops';

vi.mock('react-native', () => ({ StyleSheet: { flatten: (s: unknown) => (Array.isArray(s) ? Object.assign({}, ...s.filter(Boolean)) : s) } }));
vi.mock('@skillrx/ui', () => ({ useFontScale: () => 1 }));

const { grown } = await import('./textSize');

describe('the reader’s text size (board ReaderPhoneAa)', () => {
  it('has five stops, the middle one the note’s own size, each larger than the last', () => {
    expect(TEXT_STOPS).toHaveLength(5);
    expect(TEXT_STOPS[MIDDLE_STOP]).toBe(1);
    expect([...TEXT_STOPS].sort((a, b) => a - b)).toEqual([...TEXT_STOPS]);
  });
  it('reads a stored stop, and anything else as the middle', () => {
    expect(validStop('0')).toBe(0);
    expect(validStop('4')).toBe(4);
    for (const bad of [null, '', '5', '-1', '1.5', 'big']) expect(validStop(bad)).toBe(MIDDLE_STOP);
  });
  it('grows the size and its line together, and leaves the rest', () => {
    expect(grown([{ fontSize: 20, lineHeight: 32 }, { color: 'red' }], 1.25)).toEqual({ fontSize: 25, lineHeight: 40, color: 'red' });
    expect(grown({ color: 'red' }, 1.25)).toEqual({ color: 'red' });
  });
  it('changes nothing at the middle stop', () => {
    const s = { fontSize: 18 };
    expect(grown(s, 1)).toBe(s);
  });
});
