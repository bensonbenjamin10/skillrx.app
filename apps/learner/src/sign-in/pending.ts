import type { CodeChannel } from '@skillrx/contracts';

/** A code that is on its way: kept in memory between the two sign-in screens, so the number never sits in a URL. */
export interface PendingSignIn {
  phone: string;
  channel: CodeChannel;
  resendAfterSeconds: number;
  alternatives: CodeChannel[];
  delayed: boolean;
}

let pending: PendingSignIn | null = null;

export const setPendingSignIn = (p: PendingSignIn | null): void => {
  pending = p;
};
export const pendingSignIn = (): PendingSignIn | null => pending;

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
