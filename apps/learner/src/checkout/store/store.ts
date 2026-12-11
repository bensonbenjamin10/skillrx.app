import type { StorePurchases } from './port';

/** Web: no store. Plans are bought through web checkout (gateway.ts). */
export const store: StorePurchases = { supported: false, identify: () => Promise.resolve(), purchase: () => Promise.resolve('failed') };
