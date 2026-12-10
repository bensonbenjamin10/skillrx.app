import type { Reminder } from '@skillrx/contracts';
import type { ProfileState } from '../domain/profile';

/** Port: the doctor's learning profile. Implemented by profiles.repository.ts. */
export interface Profiles {
  find(doctorId: string): Promise<ProfileState | null>;
  /**
   * Reads the profile under its row lock, lets `change` decide the next state, and writes it, in one transaction, so
   * two saves from two devices apply one after the other instead of one overwriting the other. `change` returning
   * a refusal writes nothing. Creates the row on the first save.
   */
  update<E>(doctorId: string, change: (current: ProfileState | null) => { ok: true; state: ProfileState } | { ok: false; refusal: E }, now: Date): Promise<{ ok: true; state: ProfileState } | { ok: false; refusal: E }>;
}
/** Port: the doctor's daily reminder, kept on the profile row. */
export interface Reminders {
  reminder(doctorId: string): Promise<Reminder | null>;
  /** Sets the reminder on a finished profile; false (nothing written) when the doctor has not finished onboarding. */
  setReminder(doctorId: string, r: Reminder, now: Date): Promise<boolean>;
}
export const PROFILES = Symbol('PROFILES');
export const REMINDERS = Symbol('REMINDERS');
