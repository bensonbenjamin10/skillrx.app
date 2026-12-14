import type { BeatDecision, Charge, DayOpening, PreparedSpan, SpanResult, StoredDay, StoredStop } from '../domain/model';

/** `recorded` with the day after the charge; a beat's `replayed` (the caller's own id again) and `foreign` change nothing. */
export type BeatOutcome = { kind: 'recorded'; day: StoredDay } | { kind: 'replayed' | 'foreign' };

/** Port: reading days, their allowance credits, beats and stops. Implemented by meter.repository.ts. */
export interface MeterStore {
  /** The doctor's day running at `now` (starts at or before it, ends after it), or null. */
  current(doctorId: string, now: Date): Promise<StoredDay | null>;
  /** Where free time ran out in `topicSlug` on `dayId`, or null. */
  stop(dayId: string, topicSlug: string): Promise<StoredStop | null>;
  /**
   * Under the doctor's lock, in one transaction: a beat id already recorded is `replayed` (the caller's) or `foreign`
   * (another doctor's) and changes nothing; otherwise the running day is found or opened (`open` is given the
   * doctor's last day, and the day gets its free credit), `decide` is asked what the charge counts, and the beat (if
   * any), the day's usage and cursor, and the stop are written. Concurrent charges of one doctor (beats, saves and
   * answers alike) apply one after another against one cursor.
   */
  charge(
    doctorId: string,
    charge: Charge,
    open: (last: { startsAt: Date; endsAt: Date } | null) => DayOpening,
    decide: (day: StoredDay) => BeatDecision,
    now: Date,
  ): Promise<BeatOutcome>;
  /**
   * Offline listening spans (R1-25 P4), under the same lock as beats so a beat and a span never count at once, in one
   * transaction: a span id of another doctor is `foreign` and nothing is written; a span already kept is `replayed`;
   * otherwise each (in order of its start) is charged to the stored day that holds its start, or to the day `dayFor`
   * fits there (opened with its free credit; null drops the span), never for time another span or a kept beat of the
   * doctor already counted (review M1) and never past the day's allowance. Another doctor keeping a span id meanwhile
   * is `foreign` too, and the transaction rolls back. A span that uses up the day running at `now` records the stop in its topic.
   */
  listened(
    doctorId: string,
    spans: readonly PreparedSpan[],
    dayFor: (t: Date, prev: { startsAt: Date; endsAt: Date } | null, next: { startsAt: Date } | null) => DayOpening | null,
    now: Date,
  ): Promise<ListenedOutcome>;
}
/** `done` with each span's result and whether one used up today; `foreign` when a span id is another doctor's. */
export type ListenedOutcome = { kind: 'done'; results: SpanResult[]; crossedToday: boolean } | { kind: 'foreign' };
export const METER_STORE = Symbol('METER_STORE');
