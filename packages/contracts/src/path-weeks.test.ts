import { describe, expect, it } from 'vitest';
import { WeeksRun, WeeksSettingsBody, YourWeeks } from './path-weeks';

const row = { from: '2026-12-20', to: '2026-12-20', minutes: 60, label: 'Sun 20 Dec', value: '60 min', cut: true, note: '30 min for now.' };

describe('Your weeks on the wire', () => {
  it('a row is read loosely: a key a later server adds is dropped, not refused', () => {
    const read = YourWeeks.safeParse({ line: null, rows: [{ ...row, later: 'a field this build does not know' }], note: '45 and 60 min need a subscription.', first: null });
    expect(read.success && read.data.rows).toEqual([row]);
  });
  it('the sentence may be null (nothing left to name), and a row says whether it is cut', () => {
    expect(YourWeeks.safeParse({ line: null, rows: [row], note: null, first: null }).success).toBe(true);
    expect(YourWeeks.safeParse({ line: 'Your weeks: off on Fri 18 Dec', rows: [{ ...row, cut: undefined }], note: null, first: null }).success).toBe(false);
  });
  it('what a body sends stays strict: an unknown key in a run or in the settings is refused', () => {
    expect(WeeksRun.safeParse({ from: row.from, to: row.to, minutes: 60, label: 'x' }).success).toBe(false);
    expect(WeeksSettingsBody.safeParse({ days: [{ date: row.from, minutes: 60, cut: true }], first: null }).success).toBe(false);
    expect(WeeksSettingsBody.safeParse({ days: [{ date: row.from, minutes: 60 }], first: null }).success).toBe(true);
  });
});
