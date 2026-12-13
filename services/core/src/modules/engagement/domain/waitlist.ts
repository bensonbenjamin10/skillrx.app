/**
 * The website's "Tell me when it opens" list (ADR-0022). Pure: its shares of a day, how long a row is kept, and when
 * the India day turns.
 */

/** Joins one network address (an IPv4 address or an IPv6 /48) may make in an India day. Kept low: nothing checks the number is the visitor's own. */
export const WAITLIST_PER_ADDRESS = 10;
/** Leaves one address may make in an India day: a share of their own, so a flood of joins never stops a number leaving. */
export const WAITLIST_LEAVES_PER_ADDRESS = 30;
/** The share of the day's joins at which the log first says the list is filling fast (a flood shows here first). */
export const nearlyFull = (perDay: number): number => Math.ceil(perDay * 0.8);
/** A listed number is deleted this many days after it was last asked for (joining again renews it), opened or not (about 18 months). */
export const WAITLIST_KEEP_DAYS = 548;
/** A number whose one message went is deleted this many days after (time to see a failed send in the log). */
export const WAITLIST_SENT_KEEP_DAYS = 7;

const DAY_MS = 86_400_000;
const IST_OFFSET_MS = 330 * 60_000;

/** Seconds until the India day turns (the shares are per India day). */
export const secondsToNextIndiaDay = (now: Date): number => Math.max(1, Math.ceil((DAY_MS - ((now.getTime() + IST_OFFSET_MS) % DAY_MS)) / 1000));

/** The moments before which rows go: listed before `listed`, or sent before `sent`. */
export const keepCutoffs = (now: Date): { listed: Date; sent: Date } => ({
  listed: new Date(now.getTime() - WAITLIST_KEEP_DAYS * DAY_MS),
  sent: new Date(now.getTime() - WAITLIST_SENT_KEEP_DAYS * DAY_MS),
});
