/**
 * What the site's /waitlist routes answer the page (ADR-0022, boards "Tell me when it opens", states 1 to 9). The
 * answer is the same whether a number was new, already listed or never listed: the page cannot tell whose number is
 * on the list, and neither can anyone reading its replies.
 */
export type WaitReply =
  | { kind: 'listed' }
  | { kind: 'left' }
  /** The network's share for the day (10 joins, 30 leaves per address). */
  | { kind: 'busy' }
  /** The day's total (1,000 joins). */
  | { kind: 'full' }
  /** The number or the tick the server would not take; the page checks both first, so this is rare. */
  | { kind: 'invalid' }
  /** Switched off, or the API did not answer. */
  | { kind: 'unavailable' };

/**
 * The date of the consent line's wording below. A new wording gets a new date (ADR-0022); the server keeps the date
 * with the number so what the visitor agreed to can be shown later.
 */
export const WAITLIST_CONSENT_VERSION = '2026-12-14';

export const consentLine = (specialty: string): string =>
  `Send me one WhatsApp message from SkillRx when ${specialty} opens. This is my number.`;

/** "98765 43210" → "+919876543210", or null unless it is ten digits starting 6 to 9 (spaces and a leading +91 or 0 allowed). */
export function indianMobile(typed: string): string | null {
  let d = typed.replace(/[\s-]/g, '');
  if (d.startsWith('+91')) d = d.slice(3);
  else if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
  else if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  return /^[6-9]\d{9}$/.test(d) ? `+91${d}` : null;
}

/** The last five digits, the only part of the number the page shows back. */
export const lastFive = (phone: string): string => phone.slice(-5);

/** The path of the page that takes a number off (board state 7). */
export const TAKE_OFF_PATH = '/take-my-number-off';
