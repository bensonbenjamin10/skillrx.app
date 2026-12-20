/** A reminder's stored outcome from its channels' typed outcomes (messaging's codes; null: channel not chosen). */
export type ReminderStatus = 'sent' | 'failed' | 'skipped';

export interface Settlement {
  status: ReminderStatus;
  code: string;
  pushOutcome: string | null;
  whatsappOutcome: string | null;
}

/** Outcomes that mean "no way to reach the doctor on this channel", rather than a failed attempt. */
const UNREACHABLE = new Set(['NO_DEVICE', 'WHATSAPP_NOT_CONFIGURED', 'NO_PHONE']);

/**
 * `sent` when any channel took it; `skipped` NO_CHANNEL when no chosen channel could be tried (no device, WhatsApp
 * not configured); otherwise `failed` REMINDER_FAILED (each channel's own code is kept beside it).
 */
export function settle(pushOutcome: string | null, whatsappOutcome: string | null): Settlement {
  const tried = [pushOutcome, whatsappOutcome].filter((o): o is string => o !== null);
  if (tried.includes('SENT')) return { status: 'sent', code: 'REMINDER_SENT', pushOutcome, whatsappOutcome };
  if (tried.every((o) => UNREACHABLE.has(o))) return { status: 'skipped', code: 'NO_CHANNEL', pushOutcome, whatsappOutcome };
  return { status: 'failed', code: 'REMINDER_FAILED', pushOutcome, whatsappOutcome };
}

/** Nothing to do today: no reminder. */
export const NOTHING_TO_DO: Settlement = { status: 'skipped', code: 'NOTHING_TO_DO', pushOutcome: null, whatsappOutcome: null };

/** More than 7 days away (domain/away.ts): the daily reminder has stopped until she opens the app. */
export const AWAY: Settlement = { status: 'skipped', code: 'AWAY', pushOutcome: null, whatsappOutcome: null };
