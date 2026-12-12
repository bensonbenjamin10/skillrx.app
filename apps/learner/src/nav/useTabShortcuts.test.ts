import { describe, expect, it, vi } from 'vitest';

vi.mock('expo-router', () => ({ useNavigation: () => ({ isFocused: () => true }), router: {} }));
vi.mock('react-native', () => ({ Platform: { OS: 'web' } }));

describe('the tabs\u2019 two-key shortcuts (ADR-0017)', () => {
  it('"g" then a tab\u2019s letter opens it; any other key drops the "g"', async () => {
    const { chordStep, TAB_KEYS } = await import('./useTabShortcuts');
    expect(TAB_KEYS).toEqual({ today: 't', path: 'p', library: 'l', me: 'm' });
    const armed = chordStep(0, 'g', 1000);
    expect(armed).toEqual({ armedAt: 1000, open: null });
    expect(['t', 'P', 'l', 'm'].map((k) => chordStep(1000, k, 1400).open)).toEqual(['t', 'p', 'l', 'm']);
    expect(chordStep(1000, 'x', 1400)).toEqual({ armedAt: 0, open: null });
    // A letter with no "g" before it is only a letter.
    expect(chordStep(0, 'p', 1400)).toEqual({ armedAt: 0, open: null });
  });
  it('"g" waits a moment and no longer; after the wait a "g" starts again, and within it a second "g" drops the first', async () => {
    const { chordStep, CHORD_MS } = await import('./useTabShortcuts');
    expect(chordStep(1000, 'p', 1000 + CHORD_MS)).toEqual({ armedAt: 0, open: null });
    expect(chordStep(1000, 'g', 1000 + CHORD_MS + 5)).toEqual({ armedAt: 1000 + CHORD_MS + 5, open: null });
    expect(chordStep(1000, 'g', 1200)).toEqual({ armedAt: 0, open: null });
  });
});
