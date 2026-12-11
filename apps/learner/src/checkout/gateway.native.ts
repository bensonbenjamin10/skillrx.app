import type { CheckoutGateway } from './port';

/**
 * Native (iOS, Android): no purchase in the app yet. Store rules require App Store / Google Play billing for a digital
 * plan, through RevenueCat (ADR-0001, ADR-0005); its native SDK is not in this app yet (LEDGER R1-09: it needs a dev
 * build and the store products). Until then the plans say checkout opens soon; a plan bought on the web works here.
 */
export const gateway: CheckoutGateway = {
  supported: false,
  pay: () => Promise.resolve({ kind: 'dismissed' }),
};
