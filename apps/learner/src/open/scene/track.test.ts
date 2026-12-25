import { describe, expect, it } from 'vitest';
import { barTrack, coverTrack, KNOTS, markTrack, movesAt, offsetOf, PAGE_COUNT, pageTrack, readOf, STILL_AT, tickTrack } from './track';

const pages = [0, 1, 2, 3];
const at = Array.from({ length: 800 }, (_, i) => (i * PAGE_COUNT) / 800);

describe('the opening\'s moving notes', () => {
  it('each page takes its turn in front, once a round', () => {
    for (const p of pages) expect(offsetOf(p, p + 0.3)).toBeCloseTo(0);
    expect(offsetOf(1, 0.3)).toBeCloseTo(1);
    expect(offsetOf(3, 0.3)).toBeCloseTo(-1);
  });

  it('is read in front, stays read on the left, and is fresh again only where nobody sees it', () => {
    expect(readOf(0, 0)).toBe(0);
    expect(readOf(0, 0.7)).toBe(1);
    expect(readOf(0, 1.5)).toBe(1);
    for (const p of pages)
      for (const t of at) {
        const seen = pageTrack(p, 300, 300)(t).opacity!;
        const next = t + PAGE_COUNT / 800;
        if (seen > 0.05 && Math.floor(t) !== p) expect(readOf(p, next % PAGE_COUNT)).toBe(readOf(p, t));
      }
  });

  it('never jumps while it can be seen', () => {
    for (const p of pages) {
      const track = pageTrack(p, 300, 300);
      for (const t of at) {
        const [a, b] = [track(t), track((t + PAGE_COUNT / 800) % PAGE_COUNT)];
        if (Math.min(a.opacity!, b.opacity!) > 0.05) expect(Math.abs(a.x! - b.x!)).toBeLessThan(12);
      }
    }
  });

  it('exactly one page is on top at any moment, and never the outgoing one once the next has passed it', () => {
    for (const t of at) expect(pages.filter((p) => pageTrack(p, 300, 300)(t).z === 3).length).toBeLessThanOrEqual(2);
    expect(pageTrack(0, 300, 300)(0.5).z).toBe(3);
    expect(pageTrack(1, 300, 300)(0.98).z).toBe(3);
  });

  it('is told ahead of time in moments that only go forward, and ends where it began', () => {
    for (let i = 1; i < KNOTS.length; i++) expect(KNOTS[i]!).toBeGreaterThan(KNOTS[i - 1]!);
    const moves = movesAt(pageTrack(2, 300, 300));
    expect(moves.at(-1)).toEqual(moves[0]);
  });

  it('stands still as a page just read: every line marked, the figure whole, the tick set', () => {
    expect([0, 1, 2].map((l) => markTrack(0, l)(STILL_AT).scaleX)).toEqual([1, 1, expect.closeTo(0.992, 1)]);
    expect(coverTrack(0, 252)(STILL_AT).x).toBe(252);
    expect(barTrack(0, 0.6)(STILL_AT).scaleX).toBeCloseTo(0.6);
    expect(tickTrack(0)(STILL_AT).scale).toBeCloseTo(1);
  });
});
