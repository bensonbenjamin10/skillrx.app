import { describe, expect, it } from 'vitest';
import { NOTE_PAGE, openLayoutFor } from './openLayout';

describe('the opening\'s frame', () => {
  it('a sheet on a phone, a card on a tablet, beside the scene on the web', () => {
    expect(openLayoutFor(390, 844).mode).toBe('sheet');
    expect(openLayoutFor(834, 1194).mode).toBe('card');
    expect(openLayoutFor(1194, 834).mode).toBe('card');
    expect(openLayoutFor(1440, 900)).toMatchObject({ mode: 'side', panel: { width: 528, inset: 24 } });
  });

  it('a phone on its side, and a short window, stand the panel beside the scene', () => {
    expect(openLayoutFor(844, 390).mode).toBe('side');
    expect(openLayoutFor(1194, 500).mode).toBe('side');
  });

  it('never a panel taller or wider than its window, and what Rx says never runs under the panel', () => {
    for (const w of [320, 360, 390, 600, 768, 834, 1024, 1194, 1200, 1280, 1440, 1920])
      for (const h of [360, 568, 667, 844, 1194]) {
        const l = openLayoutFor(w, h);
        expect(l.panel.width + l.panel.inset * 2).toBeLessThanOrEqual(w);
        expect(l.panel.maxHeight + l.panel.bottom).toBeLessThanOrEqual(h);
        expect(l.stage.page).toBeGreaterThan(80);
        const room = l.mode === 'side' ? w - l.panel.width - l.panel.inset : w;
        expect(l.headLeft + l.sayWidth).toBeLessThanOrEqual(room);
      }
    expect(NOTE_PAGE.width).toBe(300);
  });
});
