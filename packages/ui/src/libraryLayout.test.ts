import { describe, expect, it } from 'vitest';
import { libraryLayoutFor } from './libraryLayout';

describe('the Library’s panes (ADR-0035)', () => {
  it('gives a phone one pane, upright and on its side', () => {
    expect(libraryLayoutFor(390, 844, true).panes).toBe(1);
    expect(libraryLayoutFor(844, 390, false).panes).toBe(1);
  });
  it('gives an upright tablet the parts and the notes', () => {
    expect(libraryLayoutFor(834, 1194, false)).toMatchObject({ panes: 2, partsWidth: 288, lead: 'block' });
    expect(libraryLayoutFor(1057, 1690, false)).toMatchObject({ panes: 2, partsWidth: 288 });
    expect(libraryLayoutFor(744, 1133, false)).toMatchObject({ panes: 2, partsWidth: 264 });
  });
  it('adds the open note on its side and on the web, at the boards’ widths', () => {
    expect(libraryLayoutFor(1194, 834, false)).toMatchObject({ panes: 3, partsWidth: 264, notesWidth: 400 });
    expect(libraryLayoutFor(1690, 1057, false)).toMatchObject({ panes: 3, partsWidth: 340, notesWidth: 540 });
    expect(libraryLayoutFor(1440, 900, true)).toMatchObject({ panes: 3, partsWidth: 320, notesWidth: 460 });
  });
  it('leaves the open note at least 360 wide at every width that has one', () => {
    for (let w = 1024; w < 2600; w += 8) {
      const l = libraryLayoutFor(w, 700, true);
      expect(l.panes).toBe(3);
      expect(w - l.partsWidth - l.notesWidth).toBeGreaterThanOrEqual(360);
    }
  });
  it('keeps a short browser window (or one zoomed far in) one page, and folds the lead where the window is low', () => {
    expect(libraryLayoutFor(1280, 480, true).panes).toBe(1);
    expect(libraryLayoutFor(1280, 590, true).panes).toBe(3);
    expect(libraryLayoutFor(900, 700, true)).toMatchObject({ panes: 2, lead: 'bar' });
  });
});
