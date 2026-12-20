import type { LibraryHome, LibraryPart } from '@skillrx/contracts';
import { beforeEach, describe, expect, it } from 'vitest';
import { heldAtLimit } from '../../meter/limitView';
import { forgetLoads } from '../../states/lastLoad';
import { homeRows, keepMetered, meteredOf, partRows } from './meteredNotes';

const limit = { minutes: 15, resetsAt: '2026-12-16T22:30:00Z' };

describe('billing’s `metered`, kept from the Library’s rows (R1-186)', () => {
  beforeEach(() => forgetLoads());

  it('a metered:false row at the limit is not held; a metered row is', () => {
    keepMetered('doc', [
      { slug: 'fuo', metered: false },
      { slug: 'dka', metered: true },
    ]);
    const metered = meteredOf('doc');
    expect(heldAtLimit('fuo', limit, metered)).toBe(false);
    expect(heldAtLimit('dka', limit, metered)).toBe(true);
  });

  it('a slug no row has named is metered, so held at the limit (Find’s hits, Saved)', () => {
    keepMetered('doc', [{ slug: 'fuo', metered: false }]);
    expect(meteredOf('doc')('never-loaded')).toBe(true);
    expect(heldAtLimit('never-loaded', limit, meteredOf('doc'))).toBe(true);
  });

  it('a plan holder: every row says false, and off the limit nothing is held anyway', () => {
    keepMetered('doc', [{ slug: 'dka', metered: false }]);
    expect(heldAtLimit('dka', limit, meteredOf('doc'))).toBe(false);
    expect(heldAtLimit('dka', null, meteredOf('doc'))).toBe(false);
  });

  it('a later load says again: a plan that lapses meters the note once more', () => {
    keepMetered('doc', [{ slug: 'dka', metered: false }]);
    keepMetered('doc', [{ slug: 'dka', metered: true }]);
    expect(meteredOf('doc')('dka')).toBe(true);
  });

  it('is kept per doctor and forgotten at sign-out', () => {
    keepMetered('doc', [{ slug: 'fuo', metered: false }]);
    expect(meteredOf('other')('fuo')).toBe(true);
    forgetLoads();
    expect(meteredOf('doc')('fuo')).toBe(true);
  });

  it('reads Home’s Continue and stand rows, and every chapter’s notes in a part', () => {
    const row = (slug: string, metered: boolean) => ({ slug, metered }) as never;
    const home = { continue: row('a', true), stand: { slugs: [], first: [row('b', false)] } } as unknown as LibraryHome;
    expect(homeRows(home)).toEqual([{ slug: 'a', metered: true }, { slug: 'b', metered: false }]);
    expect(homeRows({ ...home, continue: null })).toEqual([{ slug: 'b', metered: false }]);
    expect(homeRows(null)).toEqual([]);
    const part = { chapters: [{ notes: [row('c', true)] }, { notes: [] }, { notes: [row('d', false)] }] } as unknown as LibraryPart;
    expect(partRows(part).map((r) => r.slug)).toEqual(['c', 'd']);
    expect(partRows(null)).toEqual([]);
  });
});
