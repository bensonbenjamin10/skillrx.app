import type { WeekDay } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { allRead, dayHead, foldLabel, titleParts, weekCount } from './week';

const day = (on: string, n: number): WeekDay => ({ on, notes: Array.from({ length: n }, (_, i) => ({ slug: `n${i}`, title: `N${i}`, minutes: 10 })) });

describe('Today’s week card (ADR-0036)', () => {
  it('cuts a title at its first colon; a title without one stands alone', () => {
    expect(titleParts('Jaundice: where the block is, and the fevers')).toEqual({ title: 'Jaundice', sub: 'Where the block is, and the fevers' });
    expect(titleParts('Approaching kidney disease: eGFR, urinalysis').sub).toBe('eGFR, urinalysis');
    expect(titleParts('Acid-base: pH first').sub).toBe('pH first');
    expect(titleParts('Hyponatraemia')).toEqual({ title: 'Hyponatraemia', sub: null });
    expect(titleParts('Ratio 1:2 in sepsis')).toEqual({ title: 'Ratio 1:2 in sepsis', sub: null });
  });
  it('names a day: tomorrow, by name within the week, with its date after it', () => {
    expect(dayHead('2026-12-25', '2026-12-24')).toBe('Tomorrow');
    expect(dayHead('2026-12-26', '2026-12-24')).toBe('Saturday');
    expect(dayHead('2027-01-04', '2026-12-24')).toBe('Mon 4 Jan');
  });
  it('folds the rest of the week into one row', () => {
    expect(foldLabel([])).toBeNull();
    expect(foldLabel([day('2026-12-27', 2)])).toBe('Sunday, 2 more notes');
    expect(foldLabel([day('2026-12-27', 1)])).toBe('Sunday, 1 more note');
    expect(foldLabel([day('2026-12-26', 2), day('2026-12-27', 2)])).toBe('Sat and Sun, 4 more notes');
    expect(foldLabel([day('2026-12-23', 2), day('2026-12-24', 2), day('2026-12-25', 1)])).toBe('Wed to Fri, 5 more notes');
    expect(foldLabel([day('2026-12-23', 2), day('2026-12-24', 2), day('2026-12-27', 1)])).toBe('Later this week, 5 more notes');
  });
  it('counts this week’s notes, and says when all are read', () => {
    expect(weekCount({ read: 3, total: 12 })).toBe('3 of 12 notes read');
    expect(weekCount({ read: 0, total: 1 })).toBe('0 of 1 note read');
    expect(weekCount({ read: 0, total: 0 })).toBeNull();
    expect(allRead(512)).toBe('All 512 notes read. Recall keeps them fresh.');
  });
});
