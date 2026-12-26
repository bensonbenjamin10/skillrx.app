/**
 * Why the doctor on this device changed: she signed out herself (`asked`; `accountGone` when her account is deleted or set
 * to be), the server ended her session (`ended`), or a
 * doctor signed in (`signedIn`, with who). Most caches forget on every one of them; a queue of her own unsent work may
 * keep it for her until her account goes or another doctor signs in (ink, R1-168).
 */
export type SignOutWhy = { kind: 'asked'; accountGone?: boolean } | { kind: 'ended' } | { kind: 'signedIn'; doctorId: string };

/**
 * What must be forgotten when a doctor signs out: per-doctor caches register here at module load, and the session
 * runs them on every sign-out (asked for, or the server ending the session) and sign-in, so nothing of one doctor
 * outlives it.
 */
const forgetters = new Set<(why: SignOutWhy) => void>();

export function forgetOnSignOut(forget: (why: SignOutWhy) => void): void {
  forgetters.add(forget);
}

export function forgetSignedOutDoctor(why: SignOutWhy): void {
  for (const f of forgetters) f(why);
}

/** Work of hers that has not reached the server yet: sent while she is still signed in, before an asked-for sign-out. */
const senders = new Set<() => Promise<unknown>>();

export function sendBeforeSignOut(send: () => Promise<unknown>): void {
  senders.add(send);
}

/** Resolves once every sender has sent or put away what it can; a failure never holds up the sign-out. */
export const sendUnsent = async (): Promise<void> => void (await Promise.allSettled([...senders].map((f) => f())));
