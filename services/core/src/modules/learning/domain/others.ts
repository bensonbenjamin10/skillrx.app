import { OTHERS_MIN, type OptionKey, type OthersAnswered } from '@skillrx/contracts';

/** How many doctors picked an option of a question on their first answer: all of them, and those in the reader's year. */
export interface PickTally {
  questionId: string;
  chosen: OptionKey;
  all: number;
  year: number;
}

/** Whole percents that add up to 100: the largest remainders take what rounding down leaves, earlier options first. */
export function percents(counts: readonly number[]): number[] {
  const total = counts.reduce((n, c) => n + c, 0);
  if (!total) return counts.map(() => 0);
  const exact = counts.map((c) => (c * 100) / total);
  const out = exact.map(Math.floor);
  const left = 100 - out.reduce((n, c) => n + c, 0);
  const order = exact.map((x, i) => ({ i, rest: x - Math.floor(x) })).sort((a, b) => b.rest - a.rest || a.i - b.i);
  for (const { i } of order.slice(0, left)) out[i]! += 1;
  return out;
}

/**
 * How others answered one question (R1-270): the reader's own year of residency once {@link OTHERS_MIN} of them have
 * answered, else every doctor once that many have, else null (nothing is shown).
 */
export function othersOf(options: readonly OptionKey[], tallies: readonly PickTally[], year: number | null): OthersAnswered | null {
  const by = new Map(tallies.map((t) => [t.chosen, t] as const));
  const of = (group: 'all' | 'year') => options.map((k) => by.get(k)?.[group] ?? 0);
  const sum = (counts: readonly number[]) => counts.reduce((n, c) => n + c, 0);
  const inYear = year === null ? [] : of('year');
  const group = sum(inYear) >= OTHERS_MIN ? 'year' : 'all';
  const counts = group === 'year' ? inYear : of('all');
  const total = sum(counts);
  if (total < OTHERS_MIN) return null;
  const shares = percents(counts);
  return { group, year: group === 'year' ? year : null, about: Math.round(total / 10) * 10, shares: options.map((key, i) => ({ key, percent: shares[i]! })) };
}
