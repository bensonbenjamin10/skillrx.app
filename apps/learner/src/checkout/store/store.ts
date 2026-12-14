import type { StorePurchases } from './port';

/** Web: no store. Plans are bought through web checkout (gateway.ts), at the server's prices. */
export const store: StorePurchases = {
  supported: false,
  identify: () => Promise.resolve(),
  prices: () => Promise.resolve({ kind: 'noProduct' }),
  purchase: () => Promise.resolve('failed'),
  restore: () => Promise.resolve('failed'),
};
