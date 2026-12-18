import { describe, expect, it } from 'vitest';
import { CARD_WIDTH, dockPlace, EDGE, floatPlace } from './floatPlace';

const win = { width: 1194, height: 834 };

describe('floatPlace', () => {
  it('hangs the card under the term, centred on it, the pointer at the term', () => {
    const p = floatPlace({ x: 500, y: 280, width: 230, height: 28 }, win, 400);
    expect(p.above).toBe(false);
    expect(p.top).toBe(280 + 28 + 2 + 8);
    expect(p.left).toBe(615 - CARD_WIDTH / 2);
    expect(p.pointerX).toBe(CARD_WIDTH / 2);
  });

  it('keeps the card inside the window and moves the pointer instead', () => {
    const p = floatPlace({ x: 1100, y: 100, width: 60, height: 28 }, win, 300);
    expect(p.left).toBe(win.width - EDGE - CARD_WIDTH);
    expect(p.pointerX).toBe(1130 - p.left);
  });

  it('stands above a term near the foot of the window', () => {
    const p = floatPlace({ x: 300, y: 700, width: 200, height: 28 }, win, 380);
    expect(p.above).toBe(true);
    expect(p.bottom).toBe(834 - 700 + 2 + 8);
    expect(p.top).toBeUndefined();
  });

  it('hangs under while its height is not yet known', () => {
    expect(floatPlace({ x: 300, y: 700, width: 200, height: 28 }, win, 0).above).toBe(false);
  });

  it('narrows to the window on a small one', () => {
    const p = floatPlace({ x: 100, y: 100, width: 50, height: 28 }, { width: 380, height: 800 }, 300);
    expect(p.left).toBe(EDGE);
  });

  it('takes the side with more room on a short window, and scrolls inside it (1366 x 657)', () => {
    const short = { width: 1366, height: 657 };
    const low = floatPlace({ x: 600, y: 400, width: 120, height: 28 }, short, 520);
    expect(low.above).toBe(true);
    expect(low.maxHeight).toBe(400 - 2 - 8 - EDGE);
    const high = floatPlace({ x: 600, y: 200, width: 120, height: 28 }, short, 520);
    expect(high.above).toBe(false);
    expect(high.maxHeight).toBe(657 - EDGE - (200 + 28 + 2 + 8));
  });

  it('leaves room to spare when the card fits', () => {
    const p = floatPlace({ x: 500, y: 280, width: 230, height: 28 }, win, 400);
    expect(p.maxHeight).toBeGreaterThanOrEqual(400);
  });

  it('stays clear of the reader bar on a short window, then takes the other side', () => {
    const short = { width: 1366, height: 657, top: 64 };
    const p = floatPlace({ x: 600, y: 348, width: 120, height: 25 }, short, 520);
    expect(p.above).toBe(true);
    expect(p.maxHeight).toBe(348 - 2 - 8 - (64 + 8));
    const q = floatPlace({ x: 600, y: 200, width: 120, height: 25 }, short, 520);
    expect(q.above).toBe(false);
  });

  it('becomes the sheet when neither side has room for its least', () => {
    const tiny = { width: 1024, height: 420, top: 64 };
    expect(floatPlace({ x: 500, y: 230, width: 120, height: 25 }, tiny, 480, 260).sheet).toBe(true);
    expect(floatPlace({ x: 500, y: 230, width: 120, height: 25 }, tiny, 120, 260).sheet).toBe(false);
  });

  it('docks at the foot under the term moved up, its room what is left', () => {
    const p = dockPlace(622, { width: 1024, height: 480 }, { top: 64 + 8 + 25 + 8, bottom: 0 });
    expect(p.bottom).toBe(EDGE);
    expect(p.maxHeight).toBe(480 - 105 - EDGE);
  });
  it('keeps the side it first took as the card grows', () => {
    const win = { width: 834, height: 1194, top: 64 };
    const at = { x: 300, y: 640, width: 120, height: 28 };
    expect(floatPlace(at, win, 400).above).toBe(false);
    expect(floatPlace(at, win, 560).above).toBe(true);
    const kept = floatPlace(at, win, 560, 0, false);
    // Under the term, its words scroll in the room left there: 1194 − 16 − (640 + 28 + 2 + 8).
    expect([kept.above, kept.maxHeight]).toEqual([false, 500]);
  });
});
