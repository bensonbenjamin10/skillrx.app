import type { PlanStart } from './usePlanFlow';

const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** The address's words for where Plan with Rx starts: `?from=&to=` (a day row's Change), `?first=1` (Read first's). */
export type StartQuery = { from?: string; to?: string; first?: string };

/** Where Plan with Rx starts, from its address: a row of set days, "Read first", or question 1. */
export const startOf = (q: StartQuery): PlanStart =>
  q.from && q.to && DATE.test(q.from) && DATE.test(q.to) ? { kind: 'row', from: q.from, to: q.to } : q.first ? { kind: 'first' } : { kind: 'days' };

/** A start as Today's address carries it (`/today?plan=1&…`). */
export const startParams = (s: PlanStart): Record<string, string> =>
  s.kind === 'row' ? { plan: '1', from: s.from, to: s.to } : s.kind === 'first' ? { plan: '1', first: '1' } : { plan: '1' };

/** One key per start, so a new start in the open panel begins again. */
export const startKey = (s: PlanStart): string => (s.kind === 'row' ? `${s.from}_${s.to}` : s.kind);

const KEPT = ['plan', 'from', 'to', 'first', 'goal'] as const;
/** What the Path tab's old address (`/path`, ADR-0036) hands on to Today: Plan with Rx's words, and nothing else. */
export const keptQuery = (q: Record<string, string | string[] | undefined>): Record<string, string> =>
  Object.fromEntries(KEPT.flatMap((k) => (typeof q[k] === 'string' ? [[k, q[k] as string]] : [])));
