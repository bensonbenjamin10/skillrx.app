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

/**
 * The server's own send limits, on top of Twilio Verify's. They protect cost and stop number-pumping.
 *
 * A "source" is the client's network (its ipKey: the IPv4 address, or the IPv6 /48). A phone's limits are shared out
 * per source: one source may spend at most `perSource*` of them, so a stranger on one network cannot use up the
 * budget of the real owner, who asks from another. That protection holds against one network, not against a
 * determined attacker with several: two sources together can spend a phone's whole 10-minute send budget (3 + 3 > 5),
 * and the owner then waits out the window. The phone-wide caps bound the cost of that; they cannot stop it.
 */
export const SEND_LIMITS = {
  perPhone10Min: 5,
  perPhoneDay: 15,
  perSource10Min: 3,
  perSourceDay: 10,
  /**
   * Per network. IPv4 counts by the address, not its /24: Indian carriers put many subscribers behind one CGNAT
   * address, and a /24 would pool even more of them. IPv6 counts by /48 (a site's allocation: a subscriber may hold
   * many /64s and rotate through them). Generous for launch.
   */
  perIpHour: 60,
} as const;

export interface SendCounts {
  phone10Min: number;
  phoneDay: number;
  /** This phone's sends from this source. */
  source10Min: number;
  sourceDay: number;
  ipHour: number;
}

/** Why a new code may not be sent now, or null when it may. */
export function sendRefusal(c: SendCounts): string | null {
  if (c.phone10Min >= SEND_LIMITS.perPhone10Min || c.source10Min >= SEND_LIMITS.perSource10Min)
    return 'Too many codes for this number. Try again in 10 minutes.';
  if (c.phoneDay >= SEND_LIMITS.perPhoneDay || c.sourceDay >= SEND_LIMITS.perSourceDay) return 'Too many codes for this number today. Try again tomorrow.';
  if (c.ipHour >= SEND_LIMITS.perIpHour) return 'Too many codes from this network. Try again in an hour.';
  return null;
}

/** A code lives 10 minutes (Twilio Verify's default); its tries are counted over that window. */
export const CODE_WINDOW_SECONDS = 10 * 60;

/**
 * Tries at a code. A check needs a code: with no send to the phone in the code's window (since its latest sign-in) it
 * is refused as expired, unrecorded, so strangers cannot spend tries on a code that does not exist. A phone gets
 * `perPhone` wrong tries counted from its latest send (a fresh code brings fresh phone-wide tries), and one source at
 * most `perSource` in the code's window (not reset by a new send, so a source cannot loop send-and-guess). Per network,
 * `perIpHour` checks of any outcome, so one network cannot spray guesses across many numbers. Twilio Verify also
 * stops a code after its own 5 checks.
 */
export const CHECK_LIMITS = { perPhone: 5, perSource: 3, perIpHour: 120 } as const;

/** A count in a window, and when its oldest entry was made (to say when the window frees up). */
export interface Counted {
  n: number;
  oldest: Date | null;
}
export interface CheckCounts {
  phone: Counted;
  source: Counted;
  ipHour: Counted;
}

export interface CheckRefusal {
  message: string;
  retryAfterSeconds: number;
}

/** Seconds until the oldest entry of a window leaves it (at least 1). */
const until = (c: Counted, windowSeconds: number, now: Date): number =>
  Math.max(1, Math.ceil(((c.oldest ?? now).getTime() + windowSeconds * 1000 - now.getTime()) / 1000));

export const minutesText = (seconds: number): string => {
  const m = Math.ceil(seconds / 60);
  return m <= 1 ? 'a minute' : `${m} minutes`;
};

/** Why this code may not be checked now (a lockout, with when to retry), or null when it may. */
export function checkRefusal(c: CheckCounts, now: Date): CheckRefusal | null {
  if (c.phone.n >= CHECK_LIMITS.perPhone || c.source.n >= CHECK_LIMITS.perSource) {
    const binding = c.source.n >= CHECK_LIMITS.perSource ? c.source : c.phone;
    const s = until(binding, CODE_WINDOW_SECONDS, now);
    return { message: `Too many wrong codes for this number. Try again in ${minutesText(s)}.`, retryAfterSeconds: s };
  }
  if (c.ipHour.n >= CHECK_LIMITS.perIpHour) {
    const s = until(c.ipHour, 60 * 60, now);
    return { message: `Too many tries from this network. Try again in ${minutesText(s)}.`, retryAfterSeconds: s };
  }
  return null;
}

/**
 * After a wrong try, given the counts from before it: how many tries this source has left at this code, and, at 0,
 * when it may try again.
 */
export function afterWrongTry(c: CheckCounts, now: Date): { triesLeft: number; retryAfterSeconds?: number } {
  const phone = { n: c.phone.n + 1, oldest: c.phone.oldest ?? now };
  const source = { n: c.source.n + 1, oldest: c.source.oldest ?? now };
  const triesLeft = Math.max(0, Math.min(CHECK_LIMITS.perPhone - phone.n, CHECK_LIMITS.perSource - source.n));
  if (triesLeft > 0) return { triesLeft };
  return { triesLeft, retryAfterSeconds: checkRefusal({ phone, source, ipHour: c.ipHour }, now)!.retryAfterSeconds };
}

/** Code sends and checks are kept this long (abuse investigation), then purged; the limits read 24 hours at most. */
export const CODE_LOG_RETENTION_DAYS = 30;
/** The purge runs at most this often per process, on the sign-in path (no scheduler needed). */
export const CODE_LOG_PURGE_EVERY_MS = 60 * 60 * 1000;

/**
 * The source key the limits count by. IPv4 as is; IPv6 by its /48, since a subscriber or site may be given a /56 or
 * a /48 and could otherwise rotate through /64s for fresh limits. One key for the per-phone shares and the per-network
 * caps alike. Trade-off: everyone behind one /48 shares a share, generous numbers absorb that.
 */
export function ipKey(ip: string): string {
  const v4 = /^(?:::ffff:)?(\d{1,3}(?:\.\d{1,3}){3})$/i.exec(ip);
  if (v4) return v4[1]!;
  if (!ip.includes(':')) return ip;
  const [head = '', tail = ''] = ip.toLowerCase().split('::');
  const h = head ? head.split(':') : [];
  const t = tail ? tail.split(':') : [];
  const groups = ip.includes('::') ? [...h, ...Array(Math.max(0, 8 - h.length - t.length)).fill('0'), ...t] : h;
  return `${groups.slice(0, 3).map((g) => g.replace(/^0+(?=.)/, '')).join(':')}::/48`;
}

/** A resend within this window after a WhatsApp send goes by SMS: WhatsApp cannot tell us it failed to arrive. */
export const SMS_AFTER_WHATSAPP_SECONDS = 10 * 60;
