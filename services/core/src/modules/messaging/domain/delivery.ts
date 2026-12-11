/**
 * What happened when messaging tried a channel, as a typed code (stored with the reminder, logged, never prose).
 * `SENT`: the provider accepted it (Expo gave an ok ticket; Twilio queued the message). Delivery to the handset is the
 * provider's, reported later by receipts and status callbacks, which release 1 does not read.
 */
export type DeliveryOutcome =
  | 'SENT'
  | 'NO_DEVICE'
  | 'DEVICE_NOT_REGISTERED'
  | 'PUSH_RATE_LIMITED'
  | 'PUSH_REFUSED'
  | 'PUSH_UNAVAILABLE'
  | 'WHATSAPP_NOT_CONFIGURED'
  | 'WHATSAPP_INVALID_NUMBER'
  | 'WHATSAPP_OPTED_OUT'
  | 'WHATSAPP_RATE_LIMITED'
  | 'WHATSAPP_REFUSED'
  | 'WHATSAPP_UNAVAILABLE';

/** A push failure the push port reports per message. */
export type PushFailure = Extract<DeliveryOutcome, 'DEVICE_NOT_REGISTERED' | 'PUSH_RATE_LIMITED' | 'PUSH_REFUSED' | 'PUSH_UNAVAILABLE'>;
/** A WhatsApp failure the WhatsApp port reports. */
export type WhatsAppFailure = Extract<DeliveryOutcome, 'WHATSAPP_INVALID_NUMBER' | 'WHATSAPP_OPTED_OUT' | 'WHATSAPP_RATE_LIMITED' | 'WHATSAPP_REFUSED' | 'WHATSAPP_UNAVAILABLE'>;

/**
 * A doctor's push outcome over their devices: SENT when any device took it; otherwise the first failure, preferring
 * one worth a retry tomorrow (unavailable, rate limited) over a dead token; NO_DEVICE when there was none.
 */
export function pushOutcomeOf(tickets: ReadonlyArray<{ ok: true } | { ok: false; code: PushFailure }>): DeliveryOutcome {
  if (!tickets.length) return 'NO_DEVICE';
  if (tickets.some((t) => t.ok)) return 'SENT';
  const codes = tickets.map((t) => (t.ok ? 'SENT' : t.code));
  for (const c of ['PUSH_UNAVAILABLE', 'PUSH_RATE_LIMITED', 'PUSH_REFUSED'] as const) if (codes.includes(c)) return c;
  return 'DEVICE_NOT_REGISTERED';
}
