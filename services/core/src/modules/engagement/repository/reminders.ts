import type { Settlement } from '../domain/outcome';

/** Port: the reminder log, one row per doctor and reading day. Implemented by reminders.repository.ts. */
export interface ReminderLog {
  /** The `doctorId|readingDay` pairs among these that already have a row (claimed, sent, failed or skipped). */
  handled(pairs: ReadonlyArray<{ doctorId: string; readingDay: string }>): Promise<Set<string>>;
  /**
   * Claims the doctor's reminder for the reading day: insert on conflict do nothing. The row's id when this call made
   * it; null when another tick, replica or earlier run already has it. Called before any vendor.
   */
  claim(doctorId: string, readingDay: string, dueAt: Date, now: Date): Promise<string | null>;
  /** Writes a claimed row's outcome. */
  settle(id: string, s: Settlement, now: Date): Promise<void>;
  /**
   * Runs `fn` while holding the scheduler's advisory lock (a transaction-scoped try-lock, so a crashed holder lets
   * go). Returns false, without running it, when another process holds it.
   */
  withTickLock(fn: () => Promise<void>): Promise<boolean>;
}
export const REMINDER_LOG = Symbol('REMINDER_LOG');

export const pairKey = (doctorId: string, readingDay: string): string => `${doctorId}|${readingDay}`;
