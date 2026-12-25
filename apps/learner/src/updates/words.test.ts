import { describe, expect, it } from 'vitest';
import { articleMeta, cardMeta, dayWords, kickerOf, lengthWords, matches, momentWords, noneOf } from './words';

const card = { kind: 'approval', india: false, saved: false, source: { name: 'WHO', publishedOn: '2026-12-11' }, minutes: 3 } as const;

describe('an update’s words', () => {
  it('names days, and the day in India a moment falls on', () => {
    expect(dayWords('2026-12-01')).toBe('1 Dec 2026');
    expect(momentWords('2026-12-24T19:00:00.000Z')).toBe('25 Dec 2026');
    expect(momentWords('2026-12-24T18:29:00.000Z')).toBe('24 Dec 2026');
  });
  it('says where it is from, how long it takes and who checked it', () => {
    expect(cardMeta(card)).toBe('WHO, 11 Dec 2026. 3 min');
    const open = { ...card, checkedBy: 'A. Rao, MD', checkedAt: '2026-12-25T06:00:00.000Z', corrected: false };
    expect(articleMeta(open)).toBe('WHO, 11 Dec 2026. 3 min read. Checked by A. Rao, MD, 25 Dec 2026');
    expect(articleMeta({ ...open, corrected: true })).toContain('Corrected and checked by A. Rao, MD');
  });
  it('puts India over what it is', () => {
    expect(kickerOf(card)).toBe('New approval');
    expect(kickerOf({ kind: 'guideline', india: true })).toBe('India');
  });
  it('filters by what it is, India and saved', () => {
    expect(['all', 'approval', 'trial', 'india', 'saved'].map((f) => matches(card, f as never))).toEqual([true, true, false, false, false]);
    expect(noneOf('trial', 'Medicine')).toBe('No trials in Medicine yet.');
  });
  it('writes a film’s length', () => {
    expect(lengthWords(40)).toBe('0:40');
    expect(lengthWords(65)).toBe('1:05');
  });
});
