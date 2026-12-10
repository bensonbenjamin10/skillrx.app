/** Sign-in policy. Pure numbers and rules; the service applies them. */

/** Access tokens are short: a stolen one is useful for minutes. */
export const ACCESS_TTL_SECONDS = 15 * 60;
/** A refresh token keeps a doctor signed in for 30 days of inactivity; every refresh starts a new 30 days. */
export const REFRESH_TTL_SECONDS = 30 * 24 * 60 * 60;
/** "Send again" is offered after this long. */
export const RESEND_AFTER_SECONDS = 30;
/**
 * Two requests from one app can race to refresh with the same token. A reuse this soon after rotation is that race,
 * not theft: it is refused, but the family is not revoked.
 */
export const REUSE_GRACE_SECONDS = 20;

/** The server's own send limits, on top of Twilio Verify's. They protect cost and stop number-pumping. */
export const SEND_LIMITS = {
  perPhone10Min: 3,
  perPhoneDay: 10,
  perIpHour: 20,
} as const;

export interface SendCounts {
  phone10Min: number;
  phoneDay: number;
  ipHour: number;
}

/** Why a new code may not be sent now, or null when it may. */
export function sendRefusal(c: SendCounts): string | null {
  if (c.phone10Min >= SEND_LIMITS.perPhone10Min) return 'Too many codes for this number. Try again in 10 minutes.';
  if (c.phoneDay >= SEND_LIMITS.perPhoneDay) return 'Too many codes for this number today. Try again tomorrow.';
  if (c.ipHour >= SEND_LIMITS.perIpHour) return 'Too many codes from this network. Try again in an hour.';
  return null;
}
