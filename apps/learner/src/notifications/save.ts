import type { NotificationSettings, PutNotificationsBody } from '@skillrx/contracts';
import { DEFAULT_TIME } from '../first-win/reminder';

/** What the screen's form holds until Save. */
export interface Form {
  on: boolean;
  time: string;
  whatsapp: boolean;
  pushOn: boolean;
  comeback: boolean;
  wins: boolean;
}

/** What this device can say about push at Save. */
export interface PushAnswer {
  /** False on the web: this device cannot push, so her phone's saved choice is sent back unchanged. */
  supported: boolean;
  /** The system said yes when asked at Save. */
  granted: boolean;
  /** A push address came back with the yes. */
  device: boolean;
}

/**
 * The reminder part of the Save body. Push is on when this device was allowed and gave an address; a yes without an
 * address (no project id yet, offline) keeps what was saved; a device that cannot push keeps what was saved, so a save
 * from the web never turns her phone's reminder off.
 */
export function reminderBody(form: Form, saved: NotificationSettings, push: PushAnswer, timezone: string): PutNotificationsBody['reminder'] {
  if (!form.on) return saved.reminder ? { off: true } : undefined;
  const kept = saved.reminder?.push ?? false;
  const on = !push.supported ? kept : form.pushOn && (push.device || (push.granted && kept));
  return { time: form.time, timezone, push: on, whatsapp: form.whatsapp };
}

/** Whether the saved reminder reaches her anywhere once this form is saved (a STOP turns WhatsApp off). */
export function reaches(form: Form, saved: NotificationSettings, pushSupported: boolean, pushDenied: boolean): boolean {
  const whatsapp = form.whatsapp && !saved.whatsappStopped;
  const app = pushSupported ? form.pushOn && !pushDenied : (saved.reminder?.push ?? false);
  return whatsapp || app;
}

/** The form as saved settings would fill it. */
export function formOf(s: NotificationSettings, pushSupported: boolean): Form {
  return {
    on: !!s.reminder,
    time: s.reminder?.time ?? DEFAULT_TIME,
    whatsapp: s.reminder?.whatsapp ?? false,
    pushOn: s.reminder ? s.reminder.push : pushSupported,
    comeback: s.comeback,
    wins: s.wins,
  };
}

/** Whether the form differs from what is saved (the exit guard asks before it is lost). */
export function changed(form: Form, saved: Form): boolean {
  if (form.on !== saved.on || form.comeback !== saved.comeback || form.wins !== saved.wins) return true;
  return form.on && (form.time !== saved.time || form.whatsapp !== saved.whatsapp || form.pushOn !== saved.pushOn);
}
