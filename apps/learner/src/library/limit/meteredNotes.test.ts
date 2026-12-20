import type { LibraryHome, LibraryPart, Meter, Today } from '@skillrx/contracts';
import { beforeEach, describe, expect, it } from 'vitest';
import { keepMeter } from '../../meter/lastMeter';
import { heldAtLimit } from '../../meter/limitView';
import { forgetLoads, keepLoad, landLoad } from '../../states/lastLoad';
import { gateMove } from './limitState';
import { homeRows, keepMetered, keepTaster, meteredOf, partRows, tasterOf } from './meteredNotes';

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

  const topic = (slug: string, taster: boolean) => ({ slug, taster }) as Today['next'];
  const todayWith = (t: Today['next']) => ({ session: null, next: t }) as unknown as Today;
  const meter = (state: Meter['state']) => ({ state, allowanceSeconds: 900, remainingSeconds: 0, resetsAt: limit.resetsAt }) as Meter;
  const atLimit = { phase: 'ready', meter: meter('limit'), day: { due: 0 } } as const;
  const now = Date.parse('2026-12-16T20:00:00Z');

  it('the taster, known from Today, opens at the limit with no row loaded: Find, Saved, the empty view (MED-1)', () => {
    expect(tasterOf(todayWith(topic('fuo', true)))).toBe('fuo');
    expect(tasterOf(todayWith(topic('dka', false)))).toBeNull();
    expect(gateMove(atLimit, 'fuo', now, true, meteredOf('doc'))).toBe('limit');
    keepTaster('doc', todayWith(topic('fuo', true)));
    expect(gateMove(atLimit, 'fuo', now, true, meteredOf('doc'))).toBe('open');
    expect(gateMove(atLimit, 'dka', now, true, meteredOf('doc'))).toBe('limit');
  });

  it('the taster from Today’s own tab counts too, and wins over an older server’s row that defaults to true', () => {
    keepLoad('today', 'doc', { today: todayWith(topic('fuo', true)) });
    expect(meteredOf('doc')('fuo')).toBe(false);
    keepMetered('doc', [{ slug: 'fuo', metered: true }]);
    expect(meteredOf('doc')('fuo')).toBe(false);
  });

  it('a plan ends: what its rows said is forgotten, and a part not loaded again is held (MED-2)', () => {
    keepTaster('doc', todayWith(topic('fuo', true)));
    keepMeter('doc', meter('unlimited'));
    keepMetered('doc', [
      { slug: 'dka', metered: false },
      { slug: 'fuo', metered: false },
    ]);
    keepMeter('doc', meter('unlimited'));
    expect(meteredOf('doc')('dka')).toBe(false);
    keepMeter('doc', meter('limit'));
    expect(gateMove(atLimit, 'dka', now, true, meteredOf('doc'))).toBe('limit');
    expect(gateMove(atLimit, 'fuo', now, true, meteredOf('doc'))).toBe('open');
  });

  it('a meter that was never unlimited forgets nothing', () => {
    keepMetered('doc', [{ slug: 'fuo', metered: false }]);
    keepMeter('doc', meter('free'));
    keepMeter('doc', meter('limit'));
    expect(meteredOf('doc')('fuo')).toBe(false);
  });

  it('a load still out at sign-out writes nothing when it lands (LOW-1)', () => {
    const rows = [{ slug: 'dka', metered: false }];
    forgetLoads(); // sign-out: the page's load is no longer wanted
    expect(landLoad(false, 'library-home:own', 'doc', rows, (r, who) => keepMetered(who, r))).toBe(false);
    keepMetered('next-doc', [{ slug: 'fuo', metered: false }]);
    expect(meteredOf('doc')('dka')).toBe(true);
    expect(meteredOf('next-doc')('fuo')).toBe(false);
    expect(landLoad(true, 'library-home:own', 'next-doc', [{ slug: 'dka', metered: true }], (r, who) => keepMetered(who, r))).toBe(true);
    expect(meteredOf('next-doc')('dka')).toBe(true);
    expect(meteredOf('next-doc')('fuo')).toBe(false);
  });
});
