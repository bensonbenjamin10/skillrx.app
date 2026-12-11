import type { CheckoutGateway } from './port';

/**
 * Native (iOS, Android): no web checkout. Store rules require App Store / Google Play billing for a digital plan, which
 * the app takes through its store port instead (`store/store.native.ts`, RevenueCat, ADR-0007).
 */
export const gateway: CheckoutGateway = {
  supported: false,
  pay: () => Promise.resolve({ kind: 'dismissed' }),
};
