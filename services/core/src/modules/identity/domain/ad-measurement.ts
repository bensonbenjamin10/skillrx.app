import type { AdEvent, AdMeasurementAtSignIn, AdSurface } from '@skillrx/contracts';

/**
 * Ad measurement, the rules (ADR-0023; spec design/reviews/ad-measurement-consent, D-68 and D-70). On unless she
 * turns it off: a new account takes what the notice's switch said; signing in again can only ever turn it off; Me
 * sets the value itself. An account is never on without a row that names words this server holds.
 */

export type AdSource = 'sign_up' | 'sign_in' | 'me';

/** One row of the history, before the database orders and dates it. */
export interface AdChange {
  allowed: boolean;
  source: AdSource;
  /** Whether she moved the notice's switch herself; null from Me, and from a build that showed no notice. */
  touched: boolean | null;
  noticeVersion: string | null;
  /** The hash of the words she was shown; null when this server does not hold that version (and then never a yes). */
  noticeHash: string | null;
  appVersion: string | null;
  termsVersion: string | null;
}

/** The hash of a notice version's words on one surface, or null for a version this server does not hold. */
export type NoticeHash = (version: string, surface: AdSurface) => string | null;

export interface SignInAd {
  /** What a new account starts with, and its first row. */
  ifNew: AdChange;
  /** For an account that exists: the row to add if this sign-in turns it off (only when it is on). Null: no change. */
  turnOff: AdChange | null;
  /** A notice version the app sent that this server does not hold (logged; it can never make a yes). */
  unknownNotice: string | null;
}

/**
 * What the code step's field means, worked out before the account is read (the write then knows both answers).
 * No field: an older build, whose terms line never named ad measurement, so a new account starts off.
 */
export function atSignIn(sent: AdMeasurementAtSignIn | undefined, termsVersion: string, hashOf: NoticeHash): SignInAd {
  if (!sent) {
    return { ifNew: { allowed: false, source: 'sign_up', touched: null, noticeVersion: null, noticeHash: null, appVersion: null, termsVersion }, turnOff: null, unknownNotice: null };
  }
  const noticeHash = hashOf(sent.notice, 'signIn');
  const row = { touched: sent.touched, noticeVersion: sent.notice, noticeHash, appVersion: sent.app, termsVersion };
  return {
    // A yes needs words this server holds; without them the account starts off, whatever the switch said.
    ifNew: { ...row, allowed: sent.allowed && noticeHash !== null, source: 'sign_up' },
    // "On" from sign-in is never applied to an account that exists (rule 6).
    turnOff: sent.allowed ? null : { ...row, allowed: false, source: 'sign_in' },
    unknownNotice: noticeHash === null ? sent.notice : null,
  };
}

/** Me's switch. Off is always taken; on under a notice this server does not hold is refused (`null`). */
export function fromMe(body: { allowed: boolean; notice: string; app?: string | undefined }, hashOf: NoticeHash): AdChange | null {
  const noticeHash = hashOf(body.notice, 'me');
  if (body.allowed && noticeHash === null) return null;
  return { allowed: body.allowed, source: 'me', touched: null, noticeVersion: body.notice, noticeHash, appVersion: body.app ?? null, termsVersion: null };
}

/** Where an account stands when an event is about to be sent for it. */
export interface AdStanding {
  allowed: boolean;
  /** When it was last turned on (the newest row, which is then an "on" row); null while off. */
  onSince: Date | null;
  /** That newest "on" row's source; `sign_up` means she has been on since the account was made. Null while off. */
  onSource: AdSource | null;
  /** The events the notice she said yes under names; empty for a version this server does not hold. */
  noticeEvents: readonly AdEvent[];
  /** A request to delete the account stands (rule 16). */
  pendingDeletion: boolean;
  admin: boolean;
}

/**
 * The gate a sender asks **each time** it is about to send an event, a retry included (spec, server point 5). True
 * only when she is on now, the event happened after she last turned it on (turning on sends nothing from before),
 * her notice named that event (point 8), the account is not waiting to be deleted, and it is not an admin's.
 * The sign-up itself has no time to compare: the account's `created_at` is a moment before its own first row's (the
 * row is dated after the account is written), so it is sent exactly when she has been on since the account was made.
 * Scaffolding until a sender exists: nothing in core sends to Meta or Google yet.
 */
export function maySend(a: AdStanding, event: AdEvent, occurredAt: Date): boolean {
  if (!a.allowed || !a.onSince || a.pendingDeletion || a.admin || !a.noticeEvents.includes(event)) return false;
  if (event === 'sign_up') return a.onSource === 'sign_up';
  return occurredAt.getTime() >= a.onSince.getTime();
}
