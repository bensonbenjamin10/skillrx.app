/**
 * A plan was bought or restored on this device (the checkout finished): anything showing the doctor's plan reads it
 * again (Me's "Your plan", R1-180). A count, so a reader keys its read to it.
 */
let count = 0;
const listeners = new Set<() => void>();

export const planChanged = {
  get: (): number => count,
  bump() {
    count += 1;
    for (const l of listeners) l();
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => void listeners.delete(l);
  },
};
