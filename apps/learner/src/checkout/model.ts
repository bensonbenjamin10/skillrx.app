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
  const title = `You're on ${e.planName ?? 'a plan'}. Everything is open.`;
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
