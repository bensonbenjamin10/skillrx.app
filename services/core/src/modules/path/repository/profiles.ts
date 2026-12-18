import type { GoalChange, Reminder } from '@skillrx/contracts';
import type { ProfileState } from '../domain/profile';
import type { GoalChangeRecord } from '../domain/switch';
import type { WeeksEffect } from './plan-settings';

/**
 * A save's outcome as `change` decides it: the next state, or a refusal. With `change` (a switch), the repository
 * also starts the plan again (`planStartedAt`) and records the switch, both at one moment of the database's clock.
 * With `weeks`, it applies that to the doctor's "Your weeks" settings in the same transaction (a change of the daily
 * time is recorded for the days gone by; a switch drops what was first).
 */
export type ProfileChange<E> = { ok: true; state: ProfileState; change?: GoalChangeRecord | null; weeks?: WeeksEffect | null } | { ok: false; refusal: E };

/** Port: the doctor's learning profile. Implemented by profiles.repository.ts. */
export interface Profiles {
  find(doctorId: string): Promise<ProfileState | null>;
  /**
   * Reads the profile under its row lock, lets `change` decide the next state (it may read other contexts while the
   * lock is held), and writes it, in one transaction, so two saves from two devices apply one after the other instead
   * of one overwriting the other. `change` returning a refusal writes nothing. Creates the row on the first save. A
   * switch is written with `plan_started_at` and the history's `changed_at` both read from the database's clock after
   * the lock, so two switches at once chain: the second's `from` is the first's `to`. Returns the state as written.
   */
  update<E>(doctorId: string, change: (current: ProfileState | null) => Promise<ProfileChange<E>>, now: Date): Promise<ProfileChange<E>>;
}

/** Port: the doctor's switches of stage or goal (R1-10), written by `Profiles.update`. */
export interface GoalHistory {
  /** Newest first. */
  history(doctorId: string, limit: number): Promise<GoalChange[]>;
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
  /** Turns the reminder's WhatsApp channel on or off, only while a reminder is set. True when a reminder was there. */
  setReminderWhatsapp(doctorId: string, on: boolean, now: Date): Promise<boolean>;
  /** Records the device's time zone on an existing profile. */
  setTimezone(doctorId: string, timezone: string, now: Date): Promise<void>;
}

/** A finished doctor with a reminder on at least one channel (the scheduler's audience, R1-13). */
export interface ReminderSubscriber {
  doctorId: string;
  time: string;
  timezone: string;
  push: boolean;
  whatsapp: boolean;
  /** When the time or zone was last set: a reminder due before this is not sent (set 9 pm at 9:05 pm: tomorrow). */
  setAt: Date | null;
}

/** Port: who has a daily reminder, looked up by zone and wall-clock time. Implemented by profiles.repository.ts. */
export interface ReminderAudience {
  /** The time zones of finished doctors with a reminder on. */
  reminderZones(): Promise<string[]>;
  /** Finished doctors in `zone` whose reminder time is one of `times` ("HH:MM") with a channel on. */
  remindersAt(zone: string, times: readonly string[]): Promise<ReminderSubscriber[]>;
}
export const PROFILES = Symbol('PROFILES');
export const REMINDERS = Symbol('REMINDERS');
export const GOAL_HISTORY = Symbol('GOAL_HISTORY');
export const REMINDER_AUDIENCE = Symbol('REMINDER_AUDIENCE');
