/**
 * What must be forgotten when a doctor signs out: per-doctor caches register here at module load, and the session
 * runs them on every sign-out (asked for, or the server ending the session), so nothing of one doctor outlives it.
 */
const forgetters = new Set<() => void>();

export function forgetOnSignOut(forget: () => void): void {
  forgetters.add(forget);
}

export function forgetSignedOutDoctor(): void {
  for (const f of forgetters) f();
}
