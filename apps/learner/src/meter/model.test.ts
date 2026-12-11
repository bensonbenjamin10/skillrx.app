import { ApiCallError } from '@skillrx/api-client';
import { describe, expect, it } from 'vitest';
import { clockLabel, isMeterLimit, minutesLeftOf, readableIndex, rupees, showsMeter, todayLine, whenBack, whenBackShort } from './model';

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
    expect(clockLabel(new Date(2026, 11, 12, 6, 0))).toBe('6 am');
    expect(clockLabel(new Date(2026, 11, 12, 18, 30))).toBe('6:30 pm');
    expect(clockLabel(new Date(2026, 11, 12, 0, 0))).toBe('12 am');
    const now = new Date(2026, 11, 11, 21, 0);
    expect(whenBack(new Date(2026, 11, 12, 6, 0).toISOString(), now)).toBe('tomorrow at 6 am');
    expect(whenBack(new Date(2026, 11, 12, 6, 0).toISOString(), new Date(2026, 11, 12, 2, 0))).toBe('today at 6 am');
  });
  it('rupees with Indian grouping', () => {
    expect(rupees(499)).toBe('₹499');
    expect(rupees(3999)).toBe('₹3,999');
    expect(rupees(123456)).toBe('₹1,23,456');
  });
  it("Today's line: minutes left, used up, nothing with a plan", () => {
    const now = new Date(2026, 11, 11, 21, 0);
    expect(todayLine({ ...meter, state: 'free', usedSeconds: 720, remainingSeconds: 180 }, now)).toBe('Free reading today · 3 of 15 min left');
    expect(todayLine({ ...meter, state: 'limit', resetsAt: new Date(2026, 11, 12, 6, 0).toISOString() }, now)).toBe("Today's free reading is used up · back tomorrow, 6 am");
    // Before 6 am the same reset is today's.
    expect(todayLine({ ...meter, state: 'limit', resetsAt: new Date(2026, 11, 12, 6, 0).toISOString() }, new Date(2026, 11, 12, 2, 0))).toBe("Today's free reading is used up · back today, 6 am");
    expect(whenBackShort(null, now)).toBeNull();
    expect(todayLine({ ...meter, state: 'unlimited' }, now)).toBeNull();
  });
});
