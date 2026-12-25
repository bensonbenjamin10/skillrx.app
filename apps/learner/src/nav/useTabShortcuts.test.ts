import { describe, expect, it, vi } from 'vitest';

vi.mock('expo-router', () => ({ useNavigation: () => ({ isFocused: () => true }), router: {} }));
vi.mock('react-native', () => ({ Platform: { OS: 'web' } }));
vi.mock('@skillrx/ui', () => ({ usePageFocus: () => () => {} }));

describe('the tabs\u2019 two-key shortcuts (ADR-0017)', () => {
  it('"g" then a tab\u2019s letter opens it; any other key drops the "g"', async () => {
    const { chordStep, TAB_KEYS } = await import('./useTabShortcuts');
    expect(TAB_KEYS).toEqual({ today: 't', library: 'l', me: 'm', search: 's' });
    const armed = chordStep(0, 'g', 1000);
    expect(armed).toEqual({ armedAt: 1000, open: null });
    expect(['t', 'L', 'l', 'm', 's', 'p'].map((k) => chordStep(1000, k, 1400).open)).toEqual(['t', 'l', 'l', 'm', 's', null]);
    expect(chordStep(1000, 'x', 1400)).toEqual({ armedAt: 0, open: null });
    // A letter with no "g" before it is only a letter.
    expect(chordStep(0, 'l', 1400)).toEqual({ armedAt: 0, open: null });
  });
  it('"g" waits a moment and no longer; after the wait a "g" starts again, and within it a second "g" drops the first', async () => {
    const { chordStep, CHORD_MS } = await import('./useTabShortcuts');
    expect(chordStep(1000, 'l', 1000 + CHORD_MS)).toEqual({ armedAt: 0, open: null });
    expect(chordStep(1000, 'g', 1000 + CHORD_MS + 5)).toEqual({ armedAt: 1000 + CHORD_MS + 5, open: null });
    expect(chordStep(1000, 'g', 1200)).toEqual({ armedAt: 0, open: null });
  });
  it('Shift and the other held keys neither start a shortcut nor drop its "g"', async () => {
    const { chordStep, letterOf } = await import('./useTabShortcuts');
    for (const held of ['Shift', 'CapsLock']) {
      expect(chordStep(1000, held, 1200)).toEqual({ armedAt: 1000, open: null });
      expect(chordStep(0, held, 1200)).toEqual({ armedAt: 0, open: null });
    }
    // "g", Shift, "L" as the listener reads them: the Library all the same.
    const afterShift = chordStep(1000, letterOf('Shift', 'ShiftLeft'), 1100);
    expect(afterShift).toEqual({ armedAt: 1000, open: null });
    expect(chordStep(afterShift.armedAt, letterOf('L', 'KeyL'), 1200).open).toBe('l');
  });
  it('a keyboard that types no Latin letter is read by the key\u2019s place; one that does, by what it types', async () => {
    const { letterOf } = await import('./useTabShortcuts');
    expect(letterOf('g', 'KeyG')).toBe('g');
    expect(letterOf('P', 'KeyP')).toBe('p');
    // Greek and Cyrillic layouts: the key where "g" and "p" are printed on a US board.
    expect(letterOf('\u03b3', 'KeyG')).toBe('g');
    expect(letterOf('\u0437', 'KeyP')).toBe('p');
    // Dvorak types "p" on the key printed "R": what is typed wins.
    expect(letterOf('p', 'KeyR')).toBe('p');
    // A comma on the key printed "M" (a French board) is a comma, not Me.
    expect(letterOf(',', 'KeyM')).toBe(',');
    expect(letterOf('\u00e9', 'Digit2')).toBe('\u00e9');
    // Keys that are not letters stay themselves.
    expect(letterOf('Shift', 'ShiftLeft')).toBe('shift');
    expect(letterOf('1', 'Digit1')).toBe('1');
    expect(letterOf('\u03b3')).toBe('\u03b3');
  });
  it('a key held with Ctrl, Alt or \u2318, or typed into a field, is not the tabs\u2019 to read', async () => {
    const { shortcutKey } = await import('./useTabShortcuts');
    const plain = { ctrlKey: false, altKey: false, metaKey: false, target: null };
    expect(shortcutKey(plain)).toBe(true);
    expect(shortcutKey({ ...plain, ctrlKey: true })).toBe(false);
    expect(shortcutKey({ ...plain, altKey: true })).toBe(false);
    expect(shortcutKey({ ...plain, metaKey: true })).toBe(false);
    const el = (tagName: string, isContentEditable = false, role: string | null = null) => ({ tagName, isContentEditable, getAttribute: () => role }) as unknown as EventTarget;
    expect(['INPUT', 'TEXTAREA', 'SELECT'].map((t) => shortcutKey({ ...plain, target: el(t) }))).toEqual([false, false, false]);
    expect(shortcutKey({ ...plain, target: el('DIV', true) })).toBe(false);
    expect(['textbox', 'searchbox', 'combobox'].map((r) => shortcutKey({ ...plain, target: el('DIV', false, r) }))).toEqual([false, false, false]);
    expect(shortcutKey({ ...plain, target: el('DIV') })).toBe(true);
    expect(shortcutKey({ ...plain, target: el('DIV', false, 'main') })).toBe(true);
    // A word being composed, a key held down, a key something else took.
    expect(shortcutKey({ ...plain, isComposing: true })).toBe(false);
    expect(shortcutKey({ ...plain, repeat: true })).toBe(false);
    expect(shortcutKey({ ...plain, defaultPrevented: true })).toBe(false);
  });
});
