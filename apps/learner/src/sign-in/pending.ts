import { CodeChannel } from '@skillrx/contracts';
import { forgetOnSignOut } from '../session/signedOut';
import { tabKeep } from '../session/tabKeep';

/**
 * A code that is on its way: kept between the two sign-in screens in memory, so the number never sits in a URL. On the
 * web this tab also keeps it while the code still works, so a phone's browser that drops the page while she reads the
 * code in WhatsApp opens the code screen again; it goes once she is in, or starts sign-in afresh.
 */
export interface PendingSignIn {
  phone: string;
  channel: CodeChannel;
  resendAfterSeconds: number;
  alternatives: CodeChannel[];
  delayed: boolean;
}

/** How long a code works (Twilio Verify). */
const CODE_LIVES_S = 10 * 60;
/** Exported for its test. */
export function isPending(v: unknown): v is PendingSignIn {
  const p = v as Partial<PendingSignIn> | null;
  return (
    !!p && typeof p.phone === 'string' && /^\+91\d{10}$/.test(p.phone) && CodeChannel.safeParse(p.channel).success && typeof p.resendAfterSeconds === 'number' &&
    Array.isArray(p.alternatives) && p.alternatives.every((c) => CodeChannel.safeParse(c).success) && typeof p.delayed === 'boolean'
  );
}
const tab = tabKeep<PendingSignIn>('skillrx.signin.code.v1', CODE_LIVES_S, isPending);
const kept = tab.read();

// The wait before a new code can be sent has gone on while the page was away.
let pending: PendingSignIn | null = kept && { ...kept.value, delayed: false, resendAfterSeconds: Math.max(0, Math.ceil(kept.value.resendAfterSeconds - kept.age)) };

export const setPendingSignIn = (p: PendingSignIn | null): void => {
  pending = p;
  tab.write(p);
};
export const pendingSignIn = (): PendingSignIn | null => pending;
forgetOnSignOut(() => setPendingSignIn(null));

/**
 * Where to go once sign-in finishes, when a page sent the doctor to sign in (the /connect-ai consent page). In memory
 * only, like the number: a reload falls back to Welcome, which is safe.
 */
let after: string | null = null;
export const setAfterSignIn = (href: string | null): void => {
  after = href;
};
/** Read once: the next sign-in goes back there, later ones go to Welcome. */
export const takeAfterSignIn = (): string | null => {
  const href = after;
  after = null;
  return href;
};
