import { describe, expect, it } from 'vitest';
import { backAtLabel, backLine, chipLabel, heldAtLimit, libraryLimitOf, limitDayOf, limitLead, previewLine, recallLabel, reopenLine, resetClock, stopLine, usedLine } from './limitView';

const four = new Date(2026, 11, 17, 4, 0).toISOString();
const half = new Date(2026, 11, 17, 6, 30).toISOString();
const meter = { allowanceSeconds: 900, resetsAt: four };

describe('the daily limit in the Library (R1-179, D-89)', () => {
  it('is the server’s limit, with its minutes and reset; nothing otherwise', () => {
    expect(libraryLimitOf({ ...meter, state: 'limit' })).toEqual({ minutes: 15, resetsAt: four });
    for (const state of ['free', 'lastFive', 'unlimited', 'exempt'] as const) expect(libraryLimitOf({ ...meter, state })).toBeNull();
    expect(libraryLimitOf(null)).toBeNull();
    // No free reading configured (0): the words carry no number.
    expect(libraryLimitOf({ state: 'limit', allowanceSeconds: 0, resetsAt: four })).toEqual({ minutes: null, resetsAt: four });
  });
  it('words the panel (rule 1)', () => {
    expect(usedLine(15)).toBe('Today’s 15 free minutes are used');
    expect(usedLine(null)).toBe('Today’s free minutes are used');
    expect(reopenLine(four)).toBe('Notes open again at 4 am. Your place is saved.');
    expect(reopenLine(null)).toBe('Notes open again when your free time resets. Your place is saved.');
  });
  it('formats the reset in local time for the chip (rule 2)', () => {
    expect(resetClock(four)).toBe('4 am');
    expect(resetClock(half)).toBe('6:30 am');
    expect(resetClock(null)).toBeNull();
    expect(resetClock('not a date')).toBeNull();
    expect(chipLabel({ minutes: 15, resetsAt: four })).toBe('4 am');
    expect(chipLabel({ minutes: 15, resetsAt: null })).toBe('Later');
    expect(chipLabel(null)).toBeNull();
  });
  it('holds every note but the taster (rule 3)', () => {
    const l = { minutes: 15, resetsAt: four };
    expect(heldAtLimit('mitral-stenosis', l, 'fever-of-unknown-origin')).toBe(true);
    expect(heldAtLimit('fever-of-unknown-origin', l, 'fever-of-unknown-origin')).toBe(false);
    expect(heldAtLimit('mitral-stenosis', null, null)).toBe(false);
  });
  it('words the preview’s line (rule 4)', () => {
    expect(previewLine({ minutes: 15, resetsAt: four })).toBe('Opens at 4 am. Today’s 15 free minutes are used.');
  });
  it('reads Today’s due cards and the taster', () => {
    const topic = (slug: string, taster: boolean) => ({ slug, taster }) as never;
    expect(limitDayOf({ recall: { cards: 8, minutes: 4, answered: 0 }, session: { topic: topic('a', false) } as never, next: topic('fuo', true) })).toEqual({ due: 8, taster: 'fuo' });
    expect(limitDayOf({ recall: null, session: { topic: topic('fuo', true) } as never, next: null })).toEqual({ due: 0, taster: 'fuo' });
    expect(limitDayOf(null)).toEqual({ due: 0, taster: null });
  });
});

describe('which button leads on the limit sheet (rules 5 to 7)', () => {
  it('Recall leads when cards are due; the plan button is outlined', () => {
    expect(limitLead(8, true)).toEqual({ recall: true, buy: 'outlined' });
  });
  it('no cards due and the store sells: the plan button leads', () => {
    expect(limitLead(0, true)).toEqual({ recall: false, buy: 'filled' });
  });
  it('the store does not sell yet: a line, never a button, with or without cards', () => {
    expect(limitLead(0, false)).toEqual({ recall: false, buy: 'line' });
    expect(limitLead(3, false)).toEqual({ recall: true, buy: 'line' });
  });
  it('while the count is out, nothing that might change is drawn', () => {
    expect(limitLead(null, true)).toEqual({ recall: false, buy: 'wait' });
  });
  it('words Recall', () => {
    expect(recallLabel(8, true)).toBe('Recall 8 cards now · free');
    expect(recallLabel(1, true)).toBe('Recall 1 card now · free');
    expect(recallLabel(8, false)).toBe('Recall 8 cards · free');
  });
});

describe('the note at the limit (rules 9 and 11)', () => {
  it('the top bar reads Back at the reset', () => {
    expect(backAtLabel(four)).toBe('Back at 4 am');
    expect(backAtLabel(null)).toBe('Back later');
  });
  it('the stop says when free reading is back', () => {
    expect(backLine(four)).toBe('Free reading is back at 4 am');
    expect(stopLine(false, four)).toBe('You finished this section. Free reading is back at 4 am.');
    expect(stopLine(true, four)).toBe('Free reading is back at 4 am. This note opens then.');
    expect(stopLine(false, null)).toBe('You finished this section. Free reading comes back when your daily free time resets.');
  });
});

describe('a doctor at the limit, from the notes list to the note (narrative)', () => {
  it('sees the panel and chips, taps a note, gets the sheet led by Recall, and the note says when it is back', () => {
    // The server's meter says the limit; Today says 8 cards are due and which note is the taster.
    const limit = libraryLimitOf({ state: 'limit', allowanceSeconds: 900, resetsAt: four });
    const day = limitDayOf({ recall: { cards: 8, minutes: 4, answered: 0 }, session: null, next: { slug: 'fuo', taster: true } as never });
    expect(limit && usedLine(limit.minutes)).toBe('Today’s 15 free minutes are used');
    expect(chipLabel(limit)).toBe('4 am');
    // A tap on a metered note shows the sheet (never the note); the taster opens.
    expect(heldAtLimit('mitral-stenosis', limit, day.taster)).toBe(true);
    expect(heldAtLimit('fuo', limit, day.taster)).toBe(false);
    // The sheet: Recall leads; the plan button is outlined where the store sells, a line where it does not.
    expect(limitLead(day.due, true)).toEqual({ recall: true, buy: 'outlined' });
    expect(limitLead(day.due, false).buy).toBe('line');
    // In a note already open when free time ran out: the bar and the stop.
    expect(backAtLabel(limit!.resetsAt)).toBe('Back at 4 am');
    expect(stopLine(false, limit!.resetsAt)).toBe('You finished this section. Free reading is back at 4 am.');
  });
});
