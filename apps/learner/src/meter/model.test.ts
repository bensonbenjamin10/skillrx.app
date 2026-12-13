import { ApiCallError } from '@skillrx/api-client';
import { describe, expect, it } from 'vitest';
import { clockLabel, headStartOffered, meterHolds, skipOffer, limitEndLine, isMeterLimit, minutesLeftOf, readableIndex, readTodayMeter, rupees, showsMeter, todayLine, whenBack, freeResetLabel } from './model';

const ids = ['h', 'b1', 'b2', 'b3', 'b4'];
const meter = { allowanceSeconds: 900, usedSeconds: 900, remainingSeconds: 0, lastMinutesSeconds: 300, resetsAt: null, timezone: 'Asia/Kolkata' };

describe('the reader and the meter', () => {
  it('shows the meter only in the last free minutes', () => {
    for (const s of ['free', 'limit', 'unlimited', 'exempt'] as const) expect(showsMeter({ state: s })).toBe(false);
    expect(showsMeter({ state: 'lastFive' })).toBe(true);
    expect(showsMeter(null)).toBe(false);
  });
  it('at the limit, reads to the later of the stop and the place reached; nothing new in a note opened after it', () => {
    expect(readableIndex(ids, { state: 'free', stopBlockId: null }, ['b4'])).toBeNull();
    expect(readableIndex(ids, { state: 'limit', stopBlockId: 'b2' }, [null])).toBe(2);
    expect(readableIndex(ids, { state: 'limit', stopBlockId: 'b2' }, ['b3', 'b1'])).toBe(3);
    expect(readableIndex(ids, { state: 'limit', stopBlockId: null }, [null])).toBe(-1);
    expect(readableIndex(ids, { state: 'limit', stopBlockId: 'gone' }, ['b1'])).toBe(1);
  });
  it('a 402 METER_LIMIT is the limit, not a failure to retry', () => {
    expect(isMeterLimit(new ApiCallError('METER_LIMIT', 'used up', 402, null))).toBe(true);
    expect(isMeterLimit(new ApiCallError('NETWORK', 'offline', 0, null))).toBe(false);
    expect(isMeterLimit(new Error('x'))).toBe(false);
  });
  it('words: minutes round up, clock times and when free time comes back', () => {
    expect(minutesLeftOf(10)).toBe(1);
    expect(minutesLeftOf(300)).toBe(5);
    expect(clockLabel(new Date(2026, 11, 12, 6, 0))).toBe('6\u00a0am');
    expect(clockLabel(new Date(2026, 11, 12, 18, 30))).toBe('6:30\u00a0pm');
    expect(clockLabel(new Date(2026, 11, 12, 0, 0))).toBe('12\u00a0am');
    const now = new Date(2026, 11, 11, 21, 0);
    expect(whenBack(new Date(2026, 11, 12, 6, 0).toISOString(), now)).toBe('tomorrow at 6\u00a0am');
    expect(whenBack(new Date(2026, 11, 12, 6, 0).toISOString(), new Date(2026, 11, 12, 2, 0))).toBe('today at 6\u00a0am');
    // One sentence everywhere (A37).
    expect(freeResetLabel(new Date(2026, 11, 12, 6, 0).toISOString(), now)).toBe('Free reading is back tomorrow at 6\u00a0am');
    expect(freeResetLabel(null, now)).toBe('Free reading comes back when your daily free time resets');
  });
  it('rupees with Indian grouping', () => {
    expect(rupees(499)).toBe('₹499');
    expect(rupees(3999)).toBe('₹3,999');
    expect(rupees(123456)).toBe('₹1,23,456');
  });
  it("Today’s line: minutes left, used up, nothing with a plan", () => {
    const now = new Date(2026, 11, 11, 21, 0);
    expect(todayLine({ ...meter, state: 'free', usedSeconds: 720, remainingSeconds: 180 }, now)).toBe('3 min free today');
    expect(todayLine({ ...meter, state: 'limit', resetsAt: new Date(2026, 11, 12, 4, 0).toISOString() }, now)).toBe('Free reading is back tomorrow at 4\u00a0am');
    // Before 4 am the same reset is today's.
    expect(todayLine({ ...meter, state: 'limit', resetsAt: new Date(2026, 11, 12, 4, 0).toISOString() }, new Date(2026, 11, 12, 2, 0))).toBe('Free reading is back today at 4\u00a0am');
    expect(todayLine({ ...meter, state: 'unlimited' }, now)).toBeNull();
  });
});

describe("Today’s meter", () => {
  const free = { ...meter, state: 'free' as const, usedSeconds: 0, remainingSeconds: 900 };
  it('is the answer when read, unknown (null) when the read fails, never a stale value', async () => {
    const set: Array<unknown> = [];
    await readTodayMeter(async () => ({ meter: free }), () => true, (m) => set.push(m));
    await readTodayMeter(() => Promise.reject(new Error('down')), () => true, (m) => set.push(m));
    expect(set).toEqual([free, null]);
  });
  it('drops an answer that is no longer the latest read', async () => {
    const set: Array<unknown> = [];
    await readTodayMeter(async () => ({ meter: free }), () => false, (m) => set.push(m));
    await readTodayMeter(() => Promise.reject(new Error('down')), () => false, (m) => set.push(m));
    expect(set).toEqual([]);
  });
  it('offers the head start only once the meter is known and free reading is left', () => {
    expect(headStartOffered(null)).toBe(false);
    expect(headStartOffered({ state: 'limit' })).toBe(false);
    for (const s of ['free', 'lastFive', 'unlimited', 'exempt'] as const) expect(headStartOffered({ state: s })).toBe(true);
  });
  it('offers the way past recall only when the note would open: the meter known, and free reading left or a note that is never metered', () => {
    // The first read is still out: the link's room is kept, whatever is known.
    expect(skipOffer(false, null, false)).toBe('waiting');
    expect(skipOffer(false, { state: 'free' }, false)).toBe('waiting');
    // The meter could not be read: nothing is offered, for the taster too.
    expect(skipOffer(true, null, false)).toBe('none');
    expect(skipOffer(true, null, true)).toBe('none');
    expect(skipOffer(true, { state: 'limit' }, false)).toBe('none');
    expect(skipOffer(true, { state: 'limit' }, true)).toBe('offered');
    for (const s of ['free', 'lastFive', 'unlimited', 'exempt'] as const) expect(skipOffer(true, { state: s }, false)).toBe('offered');
  });
  it('back on Today, trusts the last meter only while it cannot have changed its answer', () => {
    const now = Date.parse('2026-12-13T10:00:00Z');
    const m = (state: 'free' | 'lastFive' | 'limit' | 'unlimited' | 'exempt', remainingSeconds: number, resetsAt: string | null = '2026-12-14T00:30:00Z') => ({ state, remainingSeconds, resetsAt });
    // Ten free minutes left: a doctor back within ten minutes cannot have used them up; one back later may have.
    expect(meterHolds(m('free', 600), 599_000, now)).toBe(true);
    expect(meterHolds(m('free', 600), 600_000, now)).toBe(false);
    expect(meterHolds(m('lastFive', 40), 39_000, now)).toBe(true);
    expect(meterHolds(m('lastFive', 40), 3_600_000, now)).toBe(false);
    // The limit holds until free reading is back.
    expect(meterHolds(m('limit', 0), 3_600_000, now)).toBe(true);
    expect(meterHolds(m('limit', 0, '2026-12-13T09:59:59Z'), 60_000, now)).toBe(false);
    expect(meterHolds(m('limit', 0, null), 60_000, now)).toBe(true);
    // A plan and a note never metered hold; a meter that could not be read showed nothing.
    expect(meterHolds(m('unlimited', 0), 86_400_000, now)).toBe(true);
    expect(meterHolds(m('exempt', 0), 86_400_000, now)).toBe(true);
    expect(meterHolds(null, 86_400_000, now)).toBe(true);
  });
});

describe('where a note stops at the limit', () => {
  it('says when free reading comes back from the reset, today before 4 am and tomorrow after', () => {
    const fourToday = new Date(2026, 11, 12, 4, 0).toISOString();
    const fourTomorrow = new Date(2026, 11, 13, 4, 0).toISOString();
    expect(limitEndLine(true, fourToday, new Date(2026, 11, 12, 1, 30))).toBe('Free reading is back today at 4\u00a0am. This note opens then.');
    expect(limitEndLine(true, fourTomorrow, new Date(2026, 11, 12, 22, 0))).toBe('Free reading is back tomorrow at 4\u00a0am. This note opens then.');
    expect(limitEndLine(true, null, new Date())).toBe('Free reading comes back when your daily free time resets. This note opens then.');
    expect(limitEndLine(false, fourTomorrow, new Date(2026, 11, 12, 22, 0))).toBe('You finished this section. Free reading is back tomorrow at 4\u00a0am.');
  });
});
