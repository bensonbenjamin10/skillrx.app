import { describe, expect, it } from 'vitest';
import { BACK_SLOT, TIME_SLOT, backAtLabel, backLine, barSlot, buySoonLine, chipLabel, everyMetered, heldAtLimit, libraryLimitOf, limitDayOf, limitLead, nextReadIn, previewLine, recallLabel, reopenLine, resetClock, sheetLook, stopButtons, stopLine, untilReset, usedLine } from './limitView';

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
  it('holds a metered note at the limit, never one billing does not meter (rule 3, R1-186)', () => {
    const l = { minutes: 15, resetsAt: four };
    // Billing's word from the Library's rows: the taster is not metered; a slug no row named is metered.
    const metered = (slug: string) => ({ 'fever-of-unknown-origin': false, 'mitral-stenosis': true })[slug] ?? true;
    expect(heldAtLimit('mitral-stenosis', l, metered)).toBe(true);
    expect(heldAtLimit('fever-of-unknown-origin', l, metered)).toBe(false);
    expect(heldAtLimit('never-listed', l, metered)).toBe(true);
    expect(heldAtLimit('never-listed', l, everyMetered)).toBe(true);
  });
  it('holds nothing off the limit, whatever `metered` says (a plan holder never reaches it)', () => {
    expect(heldAtLimit('mitral-stenosis', null, everyMetered)).toBe(false);
    // A plan holder: the meter reads unlimited, so there is no limit to hold at.
    expect(libraryLimitOf({ state: 'unlimited', allowanceSeconds: 900, resetsAt: four })).toBeNull();
  });
  it('words the preview’s line (rule 4)', () => {
    expect(previewLine({ minutes: 15, resetsAt: four })).toBe('Opens at 4 am. Today’s 15 free minutes are used.');
  });
  it('reads Today’s due cards, and nothing about the taster (billing says that on the rows, R1-186)', () => {
    expect(limitDayOf({ recall: { cards: 8, minutes: 4, answered: 0 } })).toEqual({ due: 8 });
    expect(limitDayOf({ recall: null })).toEqual({ due: 0 });
    expect(limitDayOf(null)).toEqual({ due: 0 });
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
    // The server's meter says the limit; Today says 8 cards are due; the Library's rows say the taster is not metered.
    const limit = libraryLimitOf({ state: 'limit', allowanceSeconds: 900, resetsAt: four });
    const day = limitDayOf({ recall: { cards: 8, minutes: 4, answered: 0 } });
    const metered = (slug: string) => slug !== 'fuo';
    expect(limit && usedLine(limit.minutes)).toBe('Today’s 15 free minutes are used');
    expect(chipLabel(limit)).toBe('4 am');
    // A tap on a metered note shows the sheet (never the note); the taster opens.
    expect(heldAtLimit('mitral-stenosis', limit, metered)).toBe(true);
    expect(heldAtLimit('fuo', limit, metered)).toBe(false);
    // The sheet: Recall leads; the plan button is outlined where the store sells, a line where it does not.
    expect(limitLead(day.due, true)).toEqual({ recall: true, buy: 'outlined' });
    expect(limitLead(day.due, false).buy).toBe('line');
    // In a note already open when free time ran out: the bar and the stop.
    expect(backAtLabel(limit!.resetsAt)).toBe('Back at 4 am');
    expect(stopLine(false, limit!.resetsAt)).toBe('You finished this section. Free reading is back at 4 am.');
  });
});

describe('the plans sheet’s layout (rules 5 to 8, reviews H1 and M3)', () => {
  const base = { limit: true, canBuy: true, waiting: false, unreachable: false, held: false };
  it('at the limit with cards due: Recall, then the outlined plan button and its lines', () => {
    expect(sheetLook({ ...base, due: 8 })).toEqual({ recall: 'show', button: 'outlined', held: false, foot: 'lines' });
  });
  it('at the limit with none due: the plan button leads, filled', () => {
    expect(sheetLook({ ...base, due: 0 })).toEqual({ recall: 'none', button: 'filled', held: false, foot: 'lines' });
  });
  it('at the limit where the store does not sell: a line and never a button, with or without cards', () => {
    expect(sheetLook({ ...base, canBuy: false, due: 0 })).toEqual({ recall: 'none', button: null, held: false, foot: 'buySoon' });
    expect(sheetLook({ ...base, canBuy: false, due: 3 })).toEqual({ recall: 'show', button: null, held: false, foot: 'buySoon' });
  });
  it('the count not known: one skeleton, no plans leading first', () => {
    expect(sheetLook({ ...base, due: null })).toEqual({ recall: 'wait', button: null, held: false, foot: null });
  });
  it('a plan holder (web plan or grant) sees the held-plan line, at the limit and in browse (M3)', () => {
    const holder = { ...base, canBuy: false, held: true };
    expect(sheetLook({ ...holder, due: 0 })).toEqual({ recall: 'none', button: null, held: true, foot: null });
    expect(sheetLook({ ...holder, due: 4 })).toEqual({ recall: 'show', button: null, held: true, foot: null });
    expect(sheetLook({ ...holder, limit: false, due: null })).toEqual({ recall: 'none', button: null, held: true, foot: null });
  });
  it('browse is unchanged: the button leads, filled, and Recall never shows', () => {
    expect(sheetLook({ ...base, limit: false, due: null })).toEqual({ recall: 'none', button: 'filled', held: false, foot: 'lines' });
    expect(sheetLook({ ...base, limit: false, canBuy: false, due: null })).toEqual({ recall: 'none', button: null, held: false, foot: 'lines' });
  });
  it('waiting for the store’s prices keeps the button’s place; a store not reached has none and no held line', () => {
    expect(sheetLook({ ...base, canBuy: false, waiting: true, due: 0 })).toEqual({ recall: 'none', button: 'filled', held: false, foot: 'waiting' });
    expect(sheetLook({ ...base, canBuy: false, unreachable: true, held: true, due: 2 })).toEqual({ recall: 'show', button: null, held: false, foot: null });
  });
  it('says “here” on the web, “in the app” in the apps (L4)', () => {
    expect(buySoonLine(false)).toBe('Buying a plan in the app opens soon.');
    expect(buySoonLine(true)).toBe('Buying a plan here opens soon.');
  });
});

describe('the reset timers (reviews L1 and L7)', () => {
  const reset = Date.parse(four);
  it('the sheet closes at the reset, at once if it has passed', () => {
    expect(untilReset(four, reset - 5_000)).toBe(5_000);
    expect(untilReset(four, reset + 5_000)).toBe(0);
  });
  it('the list reads again a second past the reset', () => {
    expect(nextReadIn(four, reset - 60_000, 0)).toBe(61_000);
  });
  it('past the reset with the server still at its limit, it reads again with a backoff, at most 10 min', () => {
    expect(nextReadIn(four, reset + 1_000, 1)).toBe(30_000);
    expect(nextReadIn(four, reset + 40_000, 2)).toBe(60_000);
    expect(nextReadIn(four, reset + 100_000, 3)).toBe(120_000);
    expect(nextReadIn(four, reset + 10_000_000, 12)).toBe(600_000);
  });
});

describe('the stop block and the top bar at the limit (rules 9 and 11)', () => {
  it('the stop draws Recall and See plans together once the count is known; See plans alone with none due', () => {
    expect(stopButtons(null)).toBeNull();
    expect(stopButtons(8)).toEqual({ recall: true, plans: true });
    expect(stopButtons(0)).toEqual({ recall: false, plans: true });
  });
  it('the top bar’s slot: the minutes in 76, Back at in one fixed width with a clock, Listening over both', () => {
    expect(barSlot({ listening: false, paused: false, backAt: null, minutesLeft: 14 })).toEqual({ text: '14 min left', clock: false, width: TIME_SLOT, lit: false });
    const back = barSlot({ listening: false, paused: false, backAt: backAtLabel(four), minutesLeft: 14 });
    expect(back).toEqual({ text: backAtLabel(four), clock: true, width: BACK_SLOT, lit: false });
    // Its width never follows its words.
    expect(barSlot({ listening: false, paused: false, backAt: backAtLabel(half), minutesLeft: 3 }).width).toBe(back.width);
    expect(barSlot({ listening: true, paused: true, backAt: 'Back at 4 am', minutesLeft: 14 })).toEqual({ text: 'Paused', clock: false, width: TIME_SLOT, lit: true });
  });
});
