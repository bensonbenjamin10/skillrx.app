import { describe, expect, it } from 'vitest';
import { meLayoutFor } from './meLayout';

describe('Me’s page', () => {
  it('is one column on a phone, two on a tablet, three on the web', () => {
    expect([meLayoutFor(390, 844), meLayoutFor(834, 1194), meLayoutFor(1194, 834), meLayoutFor(1440, 900)].map((l) => l.columns)).toEqual([1, 2, 3, 3]);
  });
  it('keeps its content inside the window and no wider than it reads well', () => {
    for (const w of [320, 390, 700, 834, 1100, 1440, 2200]) {
      const l = meLayoutFor(w, 900);
      expect(l.panel.width).toBeLessThanOrEqual(Math.min(1240, w - l.panel.padX * 2));
      expect(l.markLeft + l.panel.width).toBeLessThanOrEqual(w);
    }
  });
  it('gives a phone on its side only the mark’s row above the panel', () => {
    expect(meLayoutFor(844, 390).band).toBeLessThan(100);
  });
});
