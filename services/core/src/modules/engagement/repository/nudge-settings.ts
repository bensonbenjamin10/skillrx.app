/** A doctor's nudge settings as engagement keeps them (path keeps the reminder's time and channels). */
export interface NudgeSettings {
  /** Nothing is sent that falls before this moment; null: not paused. */
  pausedUntil: Date | null;
  comeback: boolean;
  wins: boolean;
  /** The last time the signed-in app said it was opened; null: never since R1-211. */
  lastOpenAt: Date | null;
  /** She replied STOP to the WhatsApp reminder (and has not turned it on since). */
  whatsappStopped: boolean;
}
/** The settings of a doctor with no row: nothing paused, every nudge on, never seen opening the app. */
export const DEFAULT_NUDGES: NudgeSettings = { pausedUntil: null, comeback: true, wins: true, lastOpenAt: null, whatsappStopped: false };

/** What a save may change (R1-212). An `*OffAt` is when she switched that off (null: on again). */
export interface NudgeSettingsPatch {
  pausedUntil?: Date | null;
  comeback?: boolean;
  wins?: boolean;
  reminderOffAt?: Date | null;
  comebackOffAt?: Date | null;
  winsOffAt?: Date | null;
  whatsappStoppedAt?: Date | null;
}

/** Doctors who switched each nudge off in a window (and are still off), and who replied STOP. */
export interface SwitchCounts {
  reminder: number;
  comeback: number;
  win: number;
  whatsappStopped: number;
}

/** Port: the nudge settings, one row per doctor. Implemented by nudge-settings.repository.ts. */
export interface NudgeSettingsStore {
  /** These doctors' settings; a doctor with no row is left out (read as DEFAULT_NUDGES). */
  of(doctorIds: readonly string[]): Promise<Map<string, NudgeSettings>>;
  /** Records that the app was opened at `now` (never moves the moment back), making the row if there is none. */
  recordOpen(doctorId: string, now: Date): Promise<void>;
  /** Applies a patch, making the row if there is none. */
  save(doctorId: string, patch: NudgeSettingsPatch, now: Date): Promise<void>;
  /** The switch-offs and STOP replies stamped in `[from, to)`. */
  switchCounts(from: Date, to: Date): Promise<SwitchCounts>;
}
export const NUDGE_SETTINGS = Symbol('NUDGE_SETTINGS');
