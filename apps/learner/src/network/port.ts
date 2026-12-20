/**
 * Whether this device can reach SkillRx right now (board "States", Offline). The app's one seam onto the platform's
 * network status: the web adapter (status.ts) follows the browser's online and offline events; the native one
 * (status.native.ts) has no network library in release 1 (no dev build), so it infers from the app's own calls.
 */
export interface NetworkStatus {
  online(): boolean;
  /** Called on every change; returns the unsubscribe. */
  subscribe(listener: () => void): () => void;
  /** Wraps the app's fetch so every call tells the status what it found (used where status is inferred). */
  observe(f: typeof fetch): typeof fetch;
  /**
   * A whole call's outcome, told once when it ends (the api-client's `onNetwork`): heard or not. Used in place of
   * `observe` for the app's client, whose reads are retried, so one failed try of a read a retry recovers never shows
   * the device as offline (RCA build 4).
   */
  report(heard: boolean): void;
  /** A cheap call to try while offline, so an inferred status notices the way back (the API's health check). */
  setProbe(probe: () => Promise<unknown>): void;
}
