import type { WeeksSettings, YourWeeks } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { cardLine, clearedToast, clearLabel, pathClearedToast, rowSpoken, rowsOf, withoutRow } from './edit';

const weeks: YourWeeks = {
  line: 'Your weeks: Neurology first, 15 min on Tue 15 to Thu 17 Dec, off on Fri 18 Dec',
  rows: [
    { from: '2026-12-15', to: '2026-12-17', minutes: 15, label: 'Tue 15 to Thu 17 Dec', value: '15 min a day', cut: false, note: null },
    { from: '2026-12-18', to: '2026-12-18', minutes: 0, label: 'Fri 18 Dec', value: 'Off', cut: false, note: null },
    { from: '2026-12-20', to: '2026-12-20', minutes: 60, label: 'Sun 20 Dec', value: '60 min', cut: true, note: '30 min for now.' },
  ],
  note: '45 and 60 min need a subscription.',
  first: { label: 'Neurology', from: '2026-12-13', line: 'Read first, from Sun 13 Dec' },
};
const settings: WeeksSettings = {
  days: weeks.rows.map(({ from, to, minutes }) => ({ from, to, minutes })),
  first: { kind: 'part', title: 'Neurology' },
};

describe('Your weeks rows', () => {
  it('puts Read first above the days, in the server’s order', () => {
    const rows = rowsOf(weeks);
    expect(rows.map((r) => r.label)).toEqual(['Neurology', 'Tue 15 to Thu 17 Dec', 'Fri 18 Dec', 'Sun 20 Dec']);
    expect(rowsOf(null)).toEqual([]);
  });

  it('names Read first in the card line only while it is a row', () => {
    expect(cardLine(weeks)).toBe('What you asked to read first, and days that differ from your daily time.');
    expect(cardLine({ ...weeks, first: null })).toBe('Days that differ from your daily time.');
    expect(cardLine(null)).toBe('Days that differ from your daily time.');
  });

  it('gives each Clear its own spoken label and reads the cut line last', () => {
    const [first, run, , cut] = rowsOf(weeks);
    expect(clearLabel(first!)).toBe('Clear Neurology first');
    expect(clearLabel(run!)).toBe('Clear Tue 15 to Thu 17 Dec');
    expect(rowSpoken(cut!)).toBe('Sun 20 Dec, 60 min, 30 min for now.');
    expect(rowSpoken(first!)).toBe('Read first, from Sun 13 Dec, Neurology');
  });

  it('clears one row and keeps the rest of the settings', () => {
    const [first, run] = rowsOf(weeks);
    expect(withoutRow(settings, first!)).toEqual({ days: settings.days, first: null });
    expect(withoutRow(settings, run!)).toEqual({ days: settings.days.slice(1), first: settings.first });
  });

  it('says what a Clear did', () => {
    const [first, run] = rowsOf(weeks);
    expect(clearedToast(first!)).toBe('Neurology is no longer first.');
    expect(clearedToast(run!)).toBe('Tue 15 to Thu 17 Dec are back to your daily time.');
    expect(clearedToast(rowsOf(weeks)[2]!)).toBe('Fri 18 Dec is back to your daily time.');
    expect(pathClearedToast(30, true)).toBe('Your weeks are back to 30 min a day.');
    expect(pathClearedToast(30, false)).toBe('Nothing was cleared.');
  });
});

describe('Change on a row', () => {
  it('opens Plan with Rx on the row’s question, with its own spoken name', async () => {
    const { changeHref, changeLabel } = await import('./edit');
    const [first, run] = rowsOf(weeks);
    expect(changeHref(first!)).toBe('/plan-with-rx?first=1');
    expect(changeHref(run!)).toBe('/plan-with-rx?from=2026-12-15&to=2026-12-17');
    expect(changeLabel(first!)).toBe('Change Neurology first');
    expect(changeLabel(run!)).toBe('Change Tue 15 to Thu 17 Dec');
  });
});
