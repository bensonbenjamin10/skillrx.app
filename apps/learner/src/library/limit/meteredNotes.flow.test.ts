import type { LibraryHome, LibraryPart, Meter, Today } from '@skillrx/contracts';
import { beforeEach, describe, expect, it } from 'vitest';
import { keepMeter } from '../../meter/lastMeter';
import { landLoad, forgetLoads } from '../../states/lastLoad';
import { gateMove, type LimitState } from './limitState';
import { homeRows, keepMetered, keepTaster, meteredOf, partRows } from './meteredNotes';

/**
 * The daily limit's gate, walked as a doctor meets it (R1-179 with R1-186, review LOW-5): the rows load and fill the map,
 * the limit arrives, the taster opens and the rest are held, a plan arrives and nothing is held, then the plan ends and
 * they are held again.
 */
const now = Date.parse('2026-12-16T20:00:00Z');
const meter = (state: Meter['state']) => ({ state, allowanceSeconds: 900, remainingSeconds: 0, resetsAt: '2026-12-16T22:30:00Z' }) as Meter;
const at = (state: Meter['state']): LimitState => ({ phase: 'ready', meter: meter(state), day: { due: 0 } });
const row = (slug: string, metered: boolean) => ({ slug, metered }) as never;
const home = (metered: boolean) => ({ continue: row('dka', metered), stand: { slugs: [], first: [row('sepsis', metered)] } }) as unknown as LibraryHome;
const part = (metered: boolean) =>
  ({ chapters: [{ notes: [row('fuo', false), row('pe', metered)] }, { notes: [row('aki', metered)] }] }) as unknown as LibraryPart;
const today = { session: { topic: { slug: 'fuo', taster: true } }, next: null } as unknown as Today;
const land = <T>(key: string, data: T, rows: (d: T) => { slug: string; metered: boolean }[]) =>
  landLoad(true, key, 'doc', data, (d, who) => keepMetered(who, rows(d)));
const gate = (s: LimitState, slug: string) => gateMove(s, slug, now, true, meteredOf('doc'));

describe('a free doctor meets the limit, buys a plan, and the plan ends', () => {
  beforeEach(() => forgetLoads());

  it('holds every metered note at the limit, opens the taster, and follows the plan both ways', () => {
    // Free reading left: Home and a part load, and the map fills from their rows.
    keepMeter('doc', meter('free'));
    land('library-home:own', home(true), homeRows);
    land('library-part:own:2', part(true), partRows);
    expect(gate(at('free'), 'dka')).toBe('open');

    // The limit arrives; the limit screens read Today, which names the taster.
    keepMeter('doc', meter('limit'));
    keepTaster('doc', today);
    expect(gate(at('limit'), 'fuo')).toBe('open');
    for (const slug of ['dka', 'sepsis', 'pe', 'aki', 'never-loaded']) expect(gate(at('limit'), slug)).toBe('limit');

    // A plan is bought: the meter reads unlimited, nothing is held, and Home's quiet reload writes false.
    keepMeter('doc', meter('unlimited'));
    land('library-home:own', home(false), homeRows);
    land('library-part:own:2', part(false), partRows);
    for (const slug of ['dka', 'pe', 'aki', 'never-loaded']) expect(gate(at('unlimited'), slug)).toBe('open');

    // The plan ends (or the grant is revoked) in the same run: the part is not loaded again, and still its notes are held.
    keepMeter('doc', meter('limit'));
    for (const slug of ['dka', 'sepsis', 'pe', 'aki']) expect(gate(at('limit'), slug)).toBe('limit');
    expect(gate(at('limit'), 'fuo')).toBe('open');
  });
});
