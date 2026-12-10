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
