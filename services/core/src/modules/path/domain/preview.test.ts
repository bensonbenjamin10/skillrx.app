import { describe, expect, it } from 'vitest';
import { previewFor, roundsFor } from './preview';

describe('path preview (provisional formula)', () => {
  it("matches the approved board: first-year resident, May 2028 exit exam, seen 10 Dec 2026", () => {
    const p = previewFor('2026-12-10', '2028-05-15', 30);
    expect(p).toMatchObject({ monthsLeft: 17, daysLeft: 522, rounds: 2, firstMock: '2027-01-03', provisional: true });
    expect(p.pathDoneBy.slice(0, 7)).toBe('2027-11');
    expect(p.roundsByMinutes).toEqual([
      { minutes: 15, rounds: 1 },
      { minutes: 30, rounds: 2 },
      { minutes: 45, rounds: 3 },
      { minutes: 60, rounds: 5 },
    ]);
  });
  it('more time a day never gives fewer rounds, and more days never give fewer', () => {
    for (let d = 0; d < 2000; d += 37) {
      expect(roundsFor(d, 30)).toBeGreaterThanOrEqual(roundsFor(d, 15));
      expect(roundsFor(d + 37, 30)).toBeGreaterThanOrEqual(roundsFor(d, 30));
    }
  });
  it('the planned rounds finish before the exam', () => {
    for (const target of ['2027-03-01', '2027-08-15', '2028-05-15', '2030-01-01'])
      for (const m of [15, 30, 45, 60] as const) {
        const p = previewFor('2026-12-10', target, m);
        if (p.rounds > 0) expect(p.pathDoneBy < target).toBe(true);
      }
  });
  it('an exam too close for one pass says 0 rounds and shows when one pass would end', () => {
    const p = previewFor('2026-12-10', '2027-01-20', 15);
    expect(p.rounds).toBe(0);
    expect(p.pathDoneBy > '2027-01-20').toBe(true);
    expect(p.firstMock < '2027-01-20').toBe(true);
  });
  it('the first mock is a Sunday at least three weeks out, or half-way to a near exam', () => {
    expect(previewFor('2026-12-10', '2027-06-01', 30).firstMock).toBe('2027-01-03');
    expect(previewFor('2026-12-10', '2026-12-30', 30).firstMock).toBe('2026-12-20');
  });
});
