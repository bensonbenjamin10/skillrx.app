import type { NudgeKind } from '../domain/nudge';
import type { Settlement } from '../domain/outcome';

/** A doctor's reminder for a reading day, to claim. */
export interface ClaimItem {
  doctorId: string;
  readingDay: string;
  dueAt: Date;
}

/** Port: the reminder log, one row per doctor and reading day. Implemented by reminders.repository.ts. */
export interface ReminderLog {
  /**
   * The `doctorId|readingDay` pairs among these that already have a row (claimed, sending, sent, failed or skipped),
   * except rows still `claimed` since before `staleBefore`: those never reached a vendor and may be claimed again.
   * Any number of pairs: the lookup is split so no query exceeds the bind-parameter limit.
   */
  handled(pairs: ReadonlyArray<{ doctorId: string; readingDay: string }>, staleBefore: Date): Promise<Set<string>>;
  /**
   * Claims these reminders in one statement, before any vendor: insert on conflict do nothing, except that a row still
   * `claimed` since before `staleBefore` (its process died before any vendor) is claimed again with `claimed_at = now`.
   * Returns the rows this call claimed (by `pairKey`, with their id); a pair another tick, replica or earlier run holds
   * is left out. At most a few hundred items per call.
   */
  claim(items: readonly ClaimItem[], now: Date, staleBefore: Date): Promise<Map<string, string>>;
  /**
   * Moves claimed rows to `sending` just before the first vendor call, only while they are still this tick's claim
   * (`status = 'claimed'` and `claimed_at = claimedAt`, the claim's fence), writing which nudge each is (R1-213).
   * Returns the ids moved: only those are sent.
   */
  markSending(items: ReadonlyArray<{ id: string; kind: NudgeKind }>, claimedAt: Date): Promise<Set<string>>;
  /** Writes a claimed or sending row's outcome. */
  settle(id: string, s: Settlement, now: Date): Promise<void>;
  /**
   * Runs `fn` while holding the scheduler's advisory lock (a transaction-scoped try-lock, so a crashed holder lets
   * go). Returns false, without running it, when another process holds it.
   */
  withTickLock(fn: () => Promise<void>): Promise<boolean>;
}
export const REMINDER_LOG = Symbol('REMINDER_LOG');

export const pairKey = (doctorId: string, readingDay: string): string => `${doctorId}|${readingDay}`;
