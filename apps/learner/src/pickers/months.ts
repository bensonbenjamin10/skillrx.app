/** The exam month rail: one stop a month, from this month to the last one a plan may aim for. */
const MID = 15;

const month = (iso: string): string => iso.slice(0, 7);

export interface MonthStop {
  /** "2028-05" */
  key: string;
  /** The date this stop stands for: the usual date in its own month, else mid-month, never outside what a plan may be. */
  date: string;
}

export function monthStops(min: string, max: string, usual: string | null): MonthStop[] {
  const stops: MonthStop[] = [];
  let [y, m] = month(min).split('-').map(Number) as [number, number];
  for (;;) {
    const key = `${y}-${String(m).padStart(2, '0')}`;
    if (key > month(max)) return stops;
    const middle = `${key}-${MID}`;
    const date = usual && month(usual) === key ? usual : middle < min ? min : middle > max ? max : middle;
    stops.push({ key, date });
    m = m === 12 ? 1 : m + 1;
    if (m === 1) y += 1;
  }
}

export const stopOf = (iso: string): string => month(iso);
