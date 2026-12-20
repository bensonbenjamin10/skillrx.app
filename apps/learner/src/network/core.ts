/** A tiny observable online flag: the shared part of both network adapters, pure so it can be tested. */
export function createFlag(initial: boolean) {
  let value = initial;
  const listeners = new Set<() => void>();
  return {
    get: () => value,
    set(next: boolean) {
      if (next === value) return;
      value = next;
      for (const l of [...listeners]) l();
    },
    subscribe(l: () => void) {
      listeners.add(l);
      return () => void listeners.delete(l);
    },
  };
}

/**
 * Wraps fetch so each call reports what it found: any answer from the server means online; a call that never got
 * one (no network, a timeout) means offline. The call's own result or error is passed through unchanged.
 */
export function observedFetch(f: typeof fetch, report: (online: boolean) => void): typeof fetch {
  return async (input, init) => {
    try {
      const res = await f(input, init);
      report(true);
      return res;
    } catch (e) {
      report(false);
      throw e;
    }
  };
}

/** True exactly when the flag went from offline to online: the moment to retry what failed for want of a network. */
export const cameBack = (was: boolean, now: boolean): boolean => !was && now;

/**
 * How the app's fetch reaches a status that infers the network from calls (RCA build 4). `app`: the app's client, whose
 * reads are retried, tells the status once per call, after its retries (`onNetwork`), never per fetch, so a dropped try
 * the next one recovers never flashes offline. `once`: calls that try once (the session manager, the offline probe)
 * tell it per fetch, which is the whole call there, so the probe still notices the way back.
 */
export function networkWiring(status: { observe(f: typeof fetch): typeof fetch; report(heard: boolean): void }, f: typeof fetch) {
  return { app: { fetch: f, onNetwork: status.report }, once: { fetch: status.observe(f) } };
}
