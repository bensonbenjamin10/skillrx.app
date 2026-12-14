import { WEEKS_SAY_TURNS, type WeeksSaid } from '@skillrx/contracts';
import { addDays } from './flow';

/** Every day of the ranges Rx read ("Tue 15 to Thu 17 Dec"), as question 1 holds them. */
export function datesOfRanges(ranges: readonly { from: string; to: string }[]): string[] {
  const out = new Set<string>();
  for (const r of ranges) for (let d = r.from; d <= r.to && out.size < 400; d = addDays(d, 1)) out.add(d);
  return [...out].sort();
}

/** Her earlier lines in this sheet, oldest first, as many as Rx reads (`WEEKS_SAY_TURNS`). */
export const withTurn = (turns: readonly string[], line: string): string[] => [...turns, line].slice(-WEEKS_SAY_TURNS);

/** What she typed stays in the box after an answer that did not move her on (asked again, busy, unavailable). */
export const keepsText = (said: WeeksSaid): boolean => said.kind === 'busy' || said.kind === 'unavailable';
