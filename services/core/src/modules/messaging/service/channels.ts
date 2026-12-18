import type { PushFailure, WhatsAppFailure } from '../domain/delivery';

/**
 * One notification to one push token (an Expo push token). `data.url` is the app route a tap opens; `data.m` the
 * message's id, which the app sends back when the tap opens it (engagement's opens).
 */
export interface PushMessage {
  to: string;
  title: string;
  body: string;
  data: { url: string; m?: string };
}
export type PushTicket = { ok: true } | { ok: false; code: PushFailure };

/**
 * Port: the push service (ADR-0001 §8). First adapter: Expo push (`adapters/expo`). Returns one ticket per message,
 * in order; batching to the provider's limits is the adapter's. Never throws: an unreachable service is a ticket.
 */
export interface PushPort {
  send(messages: readonly PushMessage[]): Promise<PushTicket[]>;
}
export const PUSH = Symbol('PUSH');

export type WhatsAppResult = { ok: true } | { ok: false; code: WhatsAppFailure };

/**
 * Port: WhatsApp (ADR-0001 §8 `MessagePort`). First adapter: Twilio Messages with the approved reminder template
 * (`adapters/twilio`). Bound to null when it is not configured, so WhatsApp reminders are skipped, never a boot
 * failure. Never throws.
 */
export interface WhatsAppPort {
  /** Sends the daily reminder template to an E.164 phone with its numbered variables ({"1": ..., "2": ...}). */
  sendReminder(phone: string, variables: Readonly<Record<string, string>>): Promise<WhatsAppResult>;
}
export const WHATSAPP = Symbol('WHATSAPP');
