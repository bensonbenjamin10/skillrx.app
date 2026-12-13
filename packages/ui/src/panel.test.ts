import { describe, expect, it } from 'vitest';
import { appLayoutFor } from './layout';
import { besidePanelFor, panelFitsFor } from './panel';

describe('panelFitsFor', () => {
  it('fits on a landscape tablet and a wide browser, never on a phone or an upright tablet', () => {
    expect(panelFitsFor(1194, 834, false)).toBe(true);
    expect(panelFitsFor(1440, 900, true)).toBe(true);
    expect(panelFitsFor(834, 1194, false)).toBe(false);
    expect(panelFitsFor(390, 844, false)).toBe(false);
    expect(panelFitsFor(1100, 700, true)).toBe(false);
  });
});

describe('besidePanelFor (board PlanWebIsland)', () => {
  const at = (w: number, h: number) => besidePanelFor(w, appLayoutFor(w, h, true));
  it('keeps the left edge where it is with the panel closed, ends 40 short of the panel, and holds the island at the centre', () => {
    const b = at(1440, 900);
    expect(b.left).toBe((1440 - appLayoutFor(1440, 900, true).contentWidth) / 2);
    expect(b.left + b.width).toBe(1440 - 440 - 40);
    expect(b.islandShift).toBe(220);
  });
  it('centres the island in the room when it would come within 16 of the panel', () => {
    expect(at(1194, 834).islandShift).toBe(0);
  });
  it('agrees with the layout without a panel, so the page does not jump left', () => {
    const b = at(1280, 800);
    expect(b.left).toBe((1280 - appLayoutFor(1280, 800, true).contentWidth) / 2);
    expect(b.top).toBe(appLayoutFor(1280, 800, true).top);
  });
});
