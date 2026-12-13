import type { StoredWeeks } from '../domain/weeks';

/** Port: a doctor's "Your weeks" settings (ADR-0018). Implemented by plan-settings.repository.ts. */
export interface PlanSettings {
  /** The settings as kept; the empty settings for a doctor who never set any. */
  find(doctorId: string): Promise<StoredWeeks>;
  /**
   * Reads the settings under the profile's row lock, lets `change` decide (it must not wait on anything), and keeps
   * what it returns as `write` (null: nothing is written), in one transaction. So two writes, or a write and a save
   * of the goal, apply one after the other. Returns `change`'s own answer; null, with nothing asked or written, when
   * the doctor has no profile (an account being deleted). Throws INTERNAL, with nothing written, when the kept row
   * does not read.
   */
  update<R>(doctorId: string, change: (stored: StoredWeeks) => { write: StoredWeeks | null; result: R }, now: Date): Promise<R | null>;
}
export const PLAN_SETTINGS = Symbol('PLAN_SETTINGS');

/** What a save of the doctor's goal does to their settings, applied in the save's own transaction (`Profiles.update`). */
export type WeeksEffect = (stored: StoredWeeks) => StoredWeeks;
