import type { Meter } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import type { LimitDay } from '../../meter/limitView';
import { gateMove, seedState, type LimitState } from '../limit/limitState';
import type { FindRow } from './findView';
import { homeWay, rowWay, type Way } from './noteWays';

const now = Date.parse('2026-12-16T20:00:00Z');
const limit = { state: 'limit', allowanceSeconds: 900, remainingSeconds: 0, resetsAt: '2026-12-16T22:30:00Z' } as Meter;
const free = { state: 'free', allowanceSeconds: 900, remainingSeconds: 600, resetsAt: '2026-12-16T22:30:00Z' } as Meter;
const day: LimitDay = { due: 8 };
/** Billing's word from the Library's rows (R1-186): the taster `fuo` is not metered. */
const metered = (slug: string) => slug !== 'fuo';
const atLimit: LimitState = { phase: 'ready', meter: limit, day };

const marks: never[] = [];
const noteRow = (slug: string, part = 3): FindRow => ({ kind: 'note', key: slug, slug, title: slug, marks, also: null, line: '', short: '', state: 'unread' as never, highYield: false, part, chapter: 405 });
const chapterRow: FindRow = { kind: 'chapter', key: 'c', number: 12, title: 'c', marks, line: '', short: '', part: 3 };
const sectionRow: FindRow = { kind: 'section', key: 's', part: 3, number: 2, title: 's', line: '', marks };
const partRow: FindRow = { kind: 'part', key: 'p', number: 3 };

/** What a tap does at last: the gate's answer for the reader, else where it leads (the part holds its own Open). */
const tap = (s: LimitState, way: Way): string => (way.to === 'note' ? gateMove(s, way.slug, now, true, metered) : way.to);

describe('Find’s rows: a note reaches the reader only through the gate (R1-179 follow-up)', () => {
  it('one column, Library-wide or in a part: a note is the reader, through the gate', () => {
    expect(rowWay(noteRow('dka'), false, null, false)).toEqual({ to: 'note', slug: 'dka' });
    expect(rowWay(noteRow('dka'), false, 3, false)).toEqual({ to: 'note', slug: 'dka' });
  });
  it('two columns: previewed beside the results, or chosen in its part, never opened', () => {
    expect(rowWay(noteRow('dka', 5), true, null, true)).toEqual({ to: 'peek', slug: 'dka', part: 5 });
    expect(rowWay(noteRow('dka', 5), true, null, false)).toEqual({ to: 'choose', slug: 'dka', part: 5 });
  });
  it('chapters, sections and parts lead where they did', () => {
    expect(rowWay(chapterRow, false, null, false)).toEqual({ to: 'chapter', number: 12 });
    expect(rowWay(sectionRow, false, 3, false)).toEqual({ to: 'section-here', number: 2 });
    expect(rowWay(sectionRow, false, null, false)).toEqual({ to: 'part', number: 3, section: 2 });
    expect(rowWay(partRow, false, 3, false)).toEqual({ to: 'top' });
    expect(rowWay(partRow, false, null, false)).toEqual({ to: 'part', number: 3 });
  });
  it('at the limit a found note opens the limit sheet; one not metered opens; before the meter answers the tap waits', () => {
    expect(tap(atLimit, rowWay(noteRow('dka'), false, null, false))).toBe('limit');
    expect(tap(atLimit, rowWay(noteRow('fuo'), false, null, false))).toBe('open');
    // A Find hit no Library row has named: metered, so held (R1-186; the reader still stops server-side).
    expect(gateMove(atLimit, 'dka', now, true, (slug) => new Map([['fuo', false]]).get(slug) ?? true)).toBe('limit');
    expect(tap(seedState(null, null), rowWay(noteRow('dka'), false, null, false))).toBe('hold');
    expect(tap({ phase: 'ready', meter: free, day: null }, rowWay(noteRow('dka'), false, null, false))).toBe('open');
  });
});

describe('Library Home outside Find: Continue reading, the pane, today’s note (R1-179 follow-up)', () => {
  it('Continue reading is the note, through the gate, on every width', () => {
    expect(homeWay('dka', null, false)).toEqual({ to: 'note', slug: 'dka' });
    expect(homeWay('dka', null, true)).toEqual({ to: 'note', slug: 'dka' });
  });
  it('the pane’s note with a known part is chosen in its part; with none, it goes through the gate', () => {
    expect(homeWay('dka', 5, true)).toEqual({ to: 'choose', slug: 'dka', part: 5 });
    expect(homeWay('dka', 5, false)).toEqual({ to: 'note', slug: 'dka' });
  });
  it('a narrative: at the limit, Continue reading opens the sheet and never the note; held taps wait for the answer', () => {
    // First frame, nothing known: the tap is held (no note loads, nothing flashes).
    expect(tap(seedState(null, null), homeWay('dka', null, false))).toBe('hold');
    // A meter at the limit without Today's count is still not known: held.
    expect(tap(seedState(limit, null), homeWay('dka', null, false))).toBe('hold');
    // Both answered: the limit sheet, with the count known.
    expect(tap(seedState(limit, day), homeWay('dka', null, false))).toBe('limit');
    // Just past the reset the note opens and the reader asks the server.
    expect(gateMove(atLimit, 'dka', Date.parse('2026-12-16T22:30:30Z'))).toBe('open');
  });
});
