import { ApiCallError } from '@skillrx/api-client';
import type { Entitlement } from '@skillrx/contracts';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "10 Dec 2027" on this device's calendar. */
export function dateLabel(iso: string): string {
  const d = new Date(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

/**
 * The Subscribed banner (board "Subscribed: straight back to reading"): "You're on Yearly. Everything is open." and
 * "Same on your tablet and the web · renews 10 Dec 2027". A web plan is paid once per period, so it says when it is
 * paid until rather than promising a renewal; a cancelled store plan says when it ends.
 */
export function subscribedLines(e: Entitlement): { title: string; detail: string } {
  const title = `You’re on ${e.planName ?? 'a plan'}. Everything is open.`;
  if (!e.periodEnd) return { title, detail: 'Same on your tablet and the web' };
  const when = dateLabel(e.periodEnd);
  const end = e.willRenew ? `renews ${when}` : e.source === 'web' ? `paid until ${when}` : `open until ${when}`;
  return { title, detail: `Same on your tablet and the web · ${end}` };
}

/** "0:42": how long the app has been checking a pending payment. */
export function elapsedLabel(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** The server refused the checkout's result: a forged or altered signature. Never retried as is. */
export const isPaymentInvalid = (e: unknown): boolean => e instanceof ApiCallError && e.code === 'PAYMENT_INVALID';
/** The call did not reach the server: the payment may have gone through; ask again rather than call it failed. */
export const isOffline = (e: unknown): boolean => e instanceof ApiCallError && (e.code === 'NETWORK' || e.code === 'TIMEOUT');

/** A web purchase refused because the doctor's store plan already renews (it would charge twice). */
export const isStorePlanActive = (e: unknown): boolean => e instanceof ApiCallError && e.code === 'STORE_PLAN_ACTIVE';

/**
 * The only host the checkout script may load from, whatever URL the server sends (review L12). The one Razorpay host in
 * the app, allowed by name in `check:vendors` (ADR-0005, addendum).
 */
export const CHECKOUT_SCRIPT_HOST = 'checkout.razorpay.com';

/** True for an https URL on the checkout host only: never another host, scheme or a look-alike. */
export function isCheckoutScript(src: string): boolean {
  try {
    const u = new URL(src);
    return u.protocol === 'https:' && u.hostname === CHECKOUT_SCRIPT_HOST && !u.username && !u.password && !u.port;
  } catch {
    return false;
  }
}

/** What the plans show for a payment's phase (board "States"); null: nothing (a closed checkout is not an error). */
export type NoticeKind = 'pending' | 'storePending' | 'failed' | 'storeActive' | 'otherAccount' | 'restoreFound' | 'restoreSlow' | 'restoreNothing' | 'restoreFailed';
export function noticeFor(phase: { kind: string; via?: 'web' | 'store' | 'restore' }): NoticeKind | null {
  if (phase.kind === 'pending') return phase.via === 'restore' ? 'restoreFound' : phase.via === 'store' ? 'storePending' : 'pending';
  if (phase.kind === 'failed' || phase.kind === 'storeActive' || phase.kind === 'otherAccount' || phase.kind === 'restoreNothing' || phase.kind === 'restoreFailed' || phase.kind === 'restoreSlow') return phase.kind;
  return null;
}

/** The line under the plans' button: how this device pays (R1-09; approved with the store boards, D-83). */
export function payLine(canBuy: boolean, via: 'web' | 'store', os: string): string {
  if (!canBuy) return "Plans can’t be bought in the app yet. Your free reading carries on every day until then.";
  if (via === 'web') return 'Secure web checkout · UPI or card · the same plan works in the app';
  return `Paid through ${os === 'ios' ? 'the App Store' : 'Google Play'} · the same plan works on the web`;
}

export const NOTICE_COPY = {
  pending: { title: 'Waiting for your UPI app to confirm', body: "Keep reading meanwhile. We’ll open everything the moment it clears; no restart." },
  failed: { title: "The payment didn’t go through. You weren’t charged." },
  storePending: { title: 'Your store is confirming the purchase', body: "Keep reading meanwhile. Everything opens the moment it’s confirmed; no restart." },
  otherAccount: { title: "This store account’s plan belongs to another SkillRx account", body: 'Sign in with that number, or buy with a different store account.' },
  storeActive: { title: 'Your plan from the App Store or Google Play already renews. Everything is open.', body: "Manage it in your store’s subscriptions." },
} as const;
