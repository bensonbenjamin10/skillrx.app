/** A doctor's nudge settings as engagement keeps them (path keeps the reminder's time and channels). */
export interface NudgeSettings {
  /** Nothing is sent that falls before this moment; null: not paused. */
  pausedUntil: Date | null;
  comeback: boolean;
  wins: boolean;
  /** The last time the signed-in app said it was opened; null: never since R1-211. */
  lastOpenAt: Date | null;
}
/** The settings of a doctor with no row: nothing paused, every nudge on, never seen opening the app. */
export const DEFAULT_NUDGES: NudgeSettings = { pausedUntil: null, comeback: true, wins: true, lastOpenAt: null };

/** Port: the nudge settings, one row per doctor. Implemented by nudge-settings.repository.ts. */
export interface NudgeSettingsStore {
  /** These doctors' settings; a doctor with no row is left out (read as DEFAULT_NUDGES). */
  of(doctorIds: readonly string[]): Promise<Map<string, NudgeSettings>>;
  /** Records that the app was opened at `now` (never moves the moment back), making the row if there is none. */
  recordOpen(doctorId: string, now: Date): Promise<void>;
}
export const NUDGE_SETTINGS = Symbol('NUDGE_SETTINGS');
