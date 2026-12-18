/**
 * Port: a doctor replied to the WhatsApp reminder with STOP or START (R1-212). Owned by neither context: messaging
 * (the signed inbound webhook) calls it, and the composition root (`app.module.ts`) binds it to engagement's
 * WhatsAppRepliesService, which turns her WhatsApp reminder off or on. Messaging never imports engagement, which
 * delivers through messaging.
 */
export interface WhatsAppReplies {
  /** She asked for no more WhatsApp reminders. A number with no account is ignored. */
  stop(phoneE164: string, now: Date): Promise<void>;
  /** She asked for them again. A number with no account, or no reminder set, is ignored. */
  start(phoneE164: string, now: Date): Promise<void>;
}
export const WHATSAPP_REPLIES = Symbol('WHATSAPP_REPLIES');
