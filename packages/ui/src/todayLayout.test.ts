import { describe, expect, it } from 'vitest';
import { appLayoutFor } from './layout';
import { todayLayoutFor } from './todayLayout';

const at = (w: number, h: number, web = true) => {
  const l = appLayoutFor(w, h, web);
  return { l, t: todayLayoutFor(l, l.columns === 2, h) };
};

describe('Today’s open page (ADR-0045)', () => {
  it('the page fits its column with room for the ones behind it, at every size', () => {
    for (const [w, h] of [[320, 568], [390, 844], [600, 900], [834, 1194], [1194, 834], [1440, 900]] as const) {
      const { l, t } = at(w, h);
      expect(t.page.width).toBeLessThanOrEqual(l.contentWidth - 60);
      expect(t.page.width).toBeGreaterThan(200);
    }
  });

  it('in one column the ink card covers the page’s foot, never leaving the page hanging under it', () => {
    for (const [w, h] of [[390, 844], [375, 667], [834, 1194]] as const) {
      const { t } = at(w, h);
      expect(t.page.height).toBeGreaterThan(t.room - t.overlap);
      expect(t.page.height).toBeLessThan(t.room - t.overlap + 200);
    }
  });

  it('a short phone gives the page less, so the button stays in view', () => {
    expect(at(375, 667).t.room).toBeLessThan(at(390, 844).t.room);
  });
});
