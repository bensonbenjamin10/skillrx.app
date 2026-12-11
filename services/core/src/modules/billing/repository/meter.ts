import type { Beat, BeatDecision, DayOpening, StoredDay, StoredStop } from '../domain/model';

/** `recorded` with the day after the beat; `replayed` (the caller's own id again) and `foreign` change nothing. */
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
   * doctor's last day, and the day gets its free credit), `decide` is asked what the beat counts, and the beat, the
   * day's usage and cursor, and the stop are written. Concurrent beats of one doctor apply one after another.
   */
  beat(
    doctorId: string,
    beat: Beat,
    open: (last: { startsAt: Date; endsAt: Date } | null) => DayOpening,
    decide: (day: StoredDay) => BeatDecision,
    now: Date,
  ): Promise<BeatOutcome>;
}
export const METER_STORE = Symbol('METER_STORE');
