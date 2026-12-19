import type { PushFailure, ReceiptOutcome, WhatsAppFailure } from '../domain/delivery';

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
/** `id`: the push service's ticket id, for its receipt later. */
export type PushTicket = { ok: true; id?: string } | { ok: false; code: PushFailure };
/** What the push service said became of a ticket: handed to Apple or Google, or a typed failure. */
export type PushReceipt = { ok: true } | { ok: false; code: PushFailure };

/**
 * Port: the push service (ADR-0001 §8). First adapter: Expo push (`adapters/expo`). Returns one ticket per message,
 * in order; batching to the provider's limits is the adapter's. Never throws: an unreachable service is a ticket.
 */
export interface PushPort {
  send(messages: readonly PushMessage[]): Promise<PushTicket[]>;
  /**
   * The receipts of these tickets, by ticket id. A ticket with no receipt yet is left out (ask again later); an
   * unreachable service leaves them all out. Never throws.
   */
  receipts(ids: readonly string[]): Promise<Map<string, PushReceipt>>;
}
export const PUSH = Symbol('PUSH');

/** `id`: the provider's message id (Twilio's SID), which its status callbacks name. */
export type WhatsAppResult = { ok: true; id?: string } | { ok: false; code: WhatsAppFailure };

/** A delivery status the provider posted for one message: `outcome` null while it is not final (queued, sent). */
/** A signed message a doctor sent to our WhatsApp sender. */
export interface WhatsAppInbound {
  from: string | null;
  text: string;
}

export interface WhatsAppStatus {
  id: string;
  outcome: Extract<ReceiptOutcome, 'DELIVERED' | WhatsAppFailure> | null;
}

/**
 * Port: WhatsApp (ADR-0001 §8 `MessagePort`). First adapter: Twilio Messages with the approved reminder template
 * (`adapters/twilio`). Bound to null when it is not configured, so WhatsApp reminders are skipped, never a boot
 * failure. Never throws.
 */
export interface WhatsAppPort {
  /** Sends the daily reminder template to an E.164 phone with its numbered variables ({"1": ..., "2": ...}). */
  sendReminder(phone: string, variables: Readonly<Record<string, string>>): Promise<WhatsAppResult>;
  /**
   * Reads a status callback the provider posted (form fields and its signature header). Null when it is not signed by
   * the provider for this server's callback address, or when no callback address is configured.
   */
  readStatus(params: Readonly<Record<string, string>>, signature: string | undefined): WhatsAppStatus | null;
  /**
   * Reads a message a doctor sent to our sender (form fields and the signature header): her E.164 number (null when
   * the sender is not one) and the text. Null when it is not signed by the provider for this server's inbound address,
   * or none is configured.
   */
  readInbound(params: Readonly<Record<string, string>>, signature: string | undefined): WhatsAppInbound | null;
}
export const WHATSAPP = Symbol('WHATSAPP');
