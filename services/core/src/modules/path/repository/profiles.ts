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
/** The doctor's reminder (null: none set, or turned off) and their device's time zone (null: never sent). */
export interface ReminderSettings {
  reminder: Reminder | null;
  timezone: string | null;
}

/** Port: the doctor's daily reminder and time zone, kept on the profile row. */
export interface Reminders {
  settings(doctorId: string): Promise<ReminderSettings>;
  /** Sets the reminder on a finished profile; false (nothing written) when the doctor has not finished onboarding. */
  setReminder(doctorId: string, r: Reminder, now: Date): Promise<boolean>;
  /** Turns the reminder off: no time, no channels; the time zone stays. False when onboarding is not finished. */
  clearReminder(doctorId: string, now: Date): Promise<boolean>;
  /** Records the device's time zone on an existing profile. */
  setTimezone(doctorId: string, timezone: string, now: Date): Promise<void>;
}
export const PROFILES = Symbol('PROFILES');
export const REMINDERS = Symbol('REMINDERS');
