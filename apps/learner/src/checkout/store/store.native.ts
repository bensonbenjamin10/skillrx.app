import type { PlanPeriod } from '@skillrx/contracts';
import { Platform } from 'react-native';
import Purchases, { PACKAGE_TYPE, PURCHASES_ERROR_CODE } from 'react-native-purchases';
import type { StoreOutcome, StorePurchases } from './port';

/**
 * RevenueCat adapter for App Store / Google Play (ADR-0007): the only file in the app that imports its SDK
 * (`check:vendors`). Public SDK keys per store come from the build (`EXPO_PUBLIC_REVENUECAT_IOS_KEY`,
 * `EXPO_PUBLIC_REVENUECAT_ANDROID_KEY`); without one, store purchase is off and the plans say so. The offering's
 * annual and monthly packages are the Yearly and Monthly plans; their store product ids are listed in billing's plan
 * configuration on the server, which maps the webhook's product to the plan.
 */
const KEY = Platform.select({
  ios: process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY,
  android: process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY,
});

const PACKAGE_FOR: Record<PlanPeriod, PACKAGE_TYPE> = { year: PACKAGE_TYPE.ANNUAL, month: PACKAGE_TYPE.MONTHLY };

let configuredFor: string | null = null;

/** Configured once per app run; a different doctor signing in on the same device switches the store's user. */
async function as(doctorId: string): Promise<void> {
  if (configuredFor === doctorId) return;
  if (configuredFor === null) Purchases.configure({ apiKey: KEY as string, appUserID: doctorId });
  else await Purchases.logIn(doctorId);
  configuredFor = doctorId;
}

function outcomeOf(e: unknown): StoreOutcome {
  const code = (e as { code?: string } | null)?.code;
  if (code === PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR) return 'cancelled';
  if (code === PURCHASES_ERROR_CODE.PAYMENT_PENDING_ERROR) return 'pending';
  console.warn('STORE_PURCHASE_FAILED', code ?? 'unknown');
  return 'failed';
}

export const store: StorePurchases = {
  supported: !!KEY,
  async purchase(period, doctorId) {
    try {
      await as(doctorId);
      const offering = (await Purchases.getOfferings()).current;
      const pkg = offering?.availablePackages.find((p) => p.packageType === PACKAGE_FOR[period]);
      if (!pkg) {
        console.warn('STORE_PACKAGE_MISSING', period);
        return 'failed';
      }
      await Purchases.purchasePackage(pkg);
      return 'purchased';
    } catch (e) {
      return outcomeOf(e);
    }
  },
};
