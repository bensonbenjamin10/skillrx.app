import { describe, expect, it, vi } from 'vitest';

vi.mock('react-native', () => ({ Platform: { OS: 'web' } }));
const { radioMove } = await import('./radioKeys');

describe('radio group keys', () => {
  it('arrows go round, Home and End to the ends, other keys do nothing', () => {
    expect(radioMove('ArrowRight', 3, 4)).toBe(0);
    expect(radioMove('ArrowUp', 0, 4)).toBe(3);
    expect(radioMove('Home', 2, 4)).toBe(0);
    expect(radioMove('End', 2, 4)).toBe(3);
    expect(radioMove('Enter', 2, 4)).toBeNull();
    expect(radioMove('ArrowRight', -1, 4)).toBeNull();
  });
});
