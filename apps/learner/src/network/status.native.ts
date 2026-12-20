import { createFlag, observedFetch } from './core';
import type { NetworkStatus } from './port';

const PROBE_MS = 15_000;
const flag = createFlag(true);
let probe: (() => Promise<unknown>) | null = null;
let timer: ReturnType<typeof setInterval> | null = null;

// No network library on native in release 1 (it needs a dev build): offline is inferred from the app's own calls, and
// while offline a cheap probe runs every 15 s so the app notices the way back without the doctor doing anything.
flag.subscribe(() => {
  if (!flag.get() && probe && !timer) timer = setInterval(() => void probe?.().catch(() => undefined), PROBE_MS);
  if (flag.get() && timer) {
    clearInterval(timer);
    timer = null;
  }
});

export const network: NetworkStatus = {
  online: flag.get,
  subscribe: flag.subscribe,
  observe: (f) => observedFetch(f, flag.set),
  report: flag.set,
  setProbe: (p) => {
    probe = p;
  },
};
