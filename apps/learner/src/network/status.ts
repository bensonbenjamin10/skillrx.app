import { createFlag } from './core';
import type { NetworkStatus } from './port';

const nav = typeof navigator !== 'undefined' ? navigator : undefined;
const flag = createFlag(nav?.onLine ?? true);
if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  window.addEventListener('online', () => flag.set(true));
  window.addEventListener('offline', () => flag.set(false));
}

/**
 * The web: the browser knows when the device has no network. A call that fails while the browser says online is the
 * server being unreachable, not the doctor being offline, so calls do not move the flag here.
 */
export const network: NetworkStatus = {
  online: flag.get,
  subscribe: flag.subscribe,
  observe: (f) => f,
  report: () => undefined,
  setProbe: () => undefined,
};
