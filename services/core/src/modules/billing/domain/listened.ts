import { MAX_LISTEN_SPAN_SECONDS } from '@skillrx/contracts';

/**
 * Offline listening spans (R1-25 P4, server plan §4 and v2 M3), pure: what of a span sent later may count. The clock
 * and the stored spans are arguments.
 */

/** Spans that started longer ago than this are dropped. */
export const SPAN_MAX_AGE_DAYS = 7;
/** At most this many spans are kept for one reading day; more are dropped (`too_many`). */
export const SPANS_PER_DAY = 200;

export interface Interval {
  start: Date;
  end: Date;
}

export type SpanDrop = 'future' | 'too_old';

/**
 * A span put on the server's clock: `startedAt` moved by the device's skew (`now - sentAt`), its seconds cut to the
 * time that has really passed since it started (and to {@link MAX_LISTEN_SPAN_SECONDS}). A span that starts after the
 * device's own send time is `future`; one with no time passed is `future` too; one older than
 * {@link SPAN_MAX_AGE_DAYS} is `too_old`.
 */
export function onServerClock(startedAt: Date, seconds: number, sentAt: Date, now: Date): { start: Date; seconds: number } | { drop: SpanDrop } {
  if (startedAt.getTime() > sentAt.getTime()) return { drop: 'future' };
  const start = new Date(Math.min(now.getTime(), startedAt.getTime() + (now.getTime() - sentAt.getTime())));
  if (now.getTime() - start.getTime() > SPAN_MAX_AGE_DAYS * 86_400_000) return { drop: 'too_old' };
  const s = Math.min(seconds, MAX_LISTEN_SPAN_SECONDS, Math.floor((now.getTime() - start.getTime()) / 1000));
  return s > 0 ? { start, seconds: s } : { drop: 'future' };
}

/** The whole seconds of `span` that none of `others` covers (overlaps are counted once, however many cover them). */
export function uncoveredSeconds(span: Interval, others: readonly Interval[]): number {
  const a = span.start.getTime();
  const b = span.end.getTime();
  const cuts = others
    .map((o) => [Math.max(a, o.start.getTime()), Math.min(b, o.end.getTime())] as const)
    .filter(([x, y]) => y > x)
    .sort((p, q) => p[0] - q[0]);
  let covered = 0;
  let upTo = a;
  for (const [x, y] of cuts) {
    if (y <= upTo) continue;
    covered += y - Math.max(x, upTo);
    upTo = y;
  }
  return Math.max(0, Math.floor((b - a - covered) / 1000));
}

/**
 * What a span counts on its day: the time no other span covers, never past what is left of the day's allowance.
 * `reason` says why it counted less than it claimed (`overlap` first, then `over_allowance`), null when it counted
 * whole.
 */
export function countSpan(
  span: Interval,
  claimed: number,
  others: readonly Interval[],
  left: number,
): { counted: number; reason: 'overlap' | 'over_allowance' | null } {
  const free = Math.min(claimed, uncoveredSeconds(span, others));
  const counted = Math.max(0, Math.min(free, left));
  return { counted, reason: free < claimed ? 'overlap' : counted < free ? 'over_allowance' : null };
}
