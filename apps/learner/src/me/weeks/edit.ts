import type { WeeksRun, WeeksSettings, WeeksSettingsBody, YourWeeks } from '@skillrx/contracts';

/** One row of Your weeks: what the doctor asked to read first, or a run of set days (`YourWeeks`). */
export type WeeksRow = { kind: 'first'; label: string; line: string } | { kind: 'days'; run: WeeksRun; label: string; value: string; note: string | null };

/** The rows in the board's order (PlanMeFirstPhone): "Read first" above the days. */
export function rowsOf(w: YourWeeks | null): WeeksRow[] {
  if (!w) return [];
  const days = w.rows.map((r): WeeksRow => ({ kind: 'days', run: { from: r.from, to: r.to, minutes: r.minutes }, label: r.label, value: r.value, note: r.note }));
  return w.first ? [{ kind: 'first', label: w.first.label, line: w.first.line }, ...days] : days;
}

/** The card's line under its title: it names "Read first" only while that row is there (D-53, rule 5). */
export const cardLine = (w: YourWeeks | null): string =>
  w?.first ? 'What you asked to read first, and days that differ from your daily time.' : 'Days that differ from your daily time.';

/** A row's Clear, for a screen reader: "Clear Neurology first", "Clear Fri 18 Dec" (rule 5). */
export const clearLabel = (row: WeeksRow): string => (row.kind === 'first' ? `Clear ${row.label} first` : `Clear ${row.label}`);

/** A row's Change, for a screen reader: "Change Neurology first", "Change Fri 18 Dec". */
export const changeLabel = (row: WeeksRow): string => (row.kind === 'first' ? `Change ${row.label} first` : `Change ${row.label}`);

/** What a row says to a screen reader before its buttons: its lines in order, the cut line last (D-67 rule 2). */
export const rowSpoken = (row: WeeksRow): string =>
  row.kind === 'first' ? `${row.line}, ${row.label}` : [row.label, row.value, row.note].filter(Boolean).join(', ');

/**
 * The settings without one row, as a body (a body is the whole of it: a run left out is cleared; the first row is
 * cleared with `first: null`). Days are matched by their run, which is what the row was built from.
 */
export function withoutRow(settings: WeeksSettings, row: WeeksRow): WeeksSettingsBody {
  if (row.kind === 'first') return { days: settings.days, first: null };
  return { days: settings.days.filter((d) => !(d.from === row.run.from && d.to === row.run.to)), first: settings.first };
}

/** The toast after one row's Clear, with Undo (as Saved's Remove). */
export const clearedToast = (row: WeeksRow): string =>
  row.kind === 'first' ? `${row.label} is no longer first.` : `${row.label} ${row.run.from === row.run.to ? 'is' : 'are'} back to your daily time.`;

/** The toast after the week card's Clear (board "Your weeks cleared"), or when the server cleared nothing (D-67 rule 10). */
export const pathClearedToast = (dailyMinutes: number, changed: boolean): string =>
  changed ? `Your weeks are back to ${dailyMinutes} min a day.` : 'Nothing was cleared.';

/** Plan with Rx opened on a row: question 3 for Read first, question 2 for a run of days. */
export const changeHref = (row: WeeksRow): string => (row.kind === 'first' ? '/plan-with-rx?first=1' : `/plan-with-rx?from=${row.run.from}&to=${row.run.to}`);
