import { describe, expect, it } from 'vitest';
import { updatesLayoutFor } from './updatesLayout';

describe('daily updates layout', () => {
  it('is one page on a phone, at the board’s measures', () => {
    const l = updatesLayoutFor(390);
    expect(l).toMatchObject({ split: false, listWidth: 0, feed: { width: 362, gutter: 14 }, article: { width: 354, hero: 184, film: 196, wide: false } });
  });
  it('is one page on an upright tablet, with the tall picture', () => {
    const l = updatesLayoutFor(834);
    expect(l).toMatchObject({ split: false, feed: { width: 754, gutter: 40 }, article: { width: 680, hero: 260, film: 300, wide: true } });
  });
  it('stands the list beside the update on a tablet’s side and on the web', () => {
    expect(updatesLayoutFor(1194)).toMatchObject({ split: true, listWidth: 420, article: { width: 680, top: 44 } });
    expect(updatesLayoutFor(1440)).toMatchObject({ split: true, article: { width: 680 }, check: { split: true, side: 576, article: { width: 640 } } });
  });
  it('never makes a column wider than its pane', () => {
    for (let w = 320; w <= 2000; w += 7) {
      const l = updatesLayoutFor(w);
      expect(l.article.width + l.listWidth).toBeLessThanOrEqual(w);
      expect(l.check.article.width + l.check.side).toBeLessThanOrEqual(w);
    }
  });
});
