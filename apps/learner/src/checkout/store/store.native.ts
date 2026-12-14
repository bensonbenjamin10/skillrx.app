import type { PlanPeriod } from '@skillrx/contracts';
import { Platform } from 'react-native';
import Purchases, { PACKAGE_TYPE, PURCHASES_ERROR_CODE } from 'react-native-purchases';
import type { RestoreOutcome, StorePrice, StorePrices, StoreOutcome, StorePurchases } from './port';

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

let configured = false;
let current: string | null = null;

/**
 * Configured once per app run, as the signed-in doctor, as soon as one is known (so the SDK finishes purchases left
 * pending on an earlier launch); a different doctor switches the store's user, sign-out returns it to anonymous.
 */
async function switchTo(doctorId: string | null): Promise<void> {
  if (!KEY || current === doctorId) return;
  if (!configured) {
    if (!doctorId) return;
    Purchases.configure({ apiKey: KEY, appUserID: doctorId });
    configured = true;
  } else if (doctorId) await Purchases.logIn(doctorId);
  else await Purchases.logOut();
  current = doctorId;
}

/** One store identity change at a time, in order: a quick sign-out then sign-in never ends anonymous. */
let queue: Promise<void> = Promise.resolve();
function as(doctorId: string | null): Promise<void> {
  const next = queue.then(() => switchTo(doctorId));
  queue = next.catch(() => undefined);
  return next;
}

/** The current offering's package for a plan's period (ANNUAL = Yearly, MONTHLY = Monthly). */
async function packageFor(period: PlanPeriod) {
  const offering = (await Purchases.getOfferings()).current;
  return offering?.availablePackages.find((p) => p.packageType === PACKAGE_FOR[period]) ?? null;
}

function outcomeOf(e: unknown): StoreOutcome {
  const code = (e as { code?: string } | null)?.code;
  if (code === PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR) return 'cancelled';
  if (code === PURCHASES_ERROR_CODE.PAYMENT_PENDING_ERROR) return 'pending';
  if (code === PURCHASES_ERROR_CODE.RECEIPT_ALREADY_IN_USE_ERROR) return 'otherAccount';
  console.warn('STORE_PURCHASE_FAILED', code ?? 'unknown');
  return 'failed';
}

export const store: StorePurchases = {
  supported: !!KEY,
  async identify(doctorId) {
    try {
      await as(doctorId);
    } catch (e) {
      console.warn('STORE_IDENTIFY_FAILED', (e as { code?: string } | null)?.code ?? 'unknown');
    }
  },
  async prices(doctorId) {
    if (!KEY) return { kind: 'noProduct' };
    try {
      await as(doctorId);
      const found: Partial<Record<PlanPeriod, StorePrice>> = {};
      for (const period of ['year', 'month'] as const) {
        const product = (await packageFor(period))?.product;
        if (product) found[period] = { priceString: product.priceString, amount: product.price, currency: product.currencyCode, perMonthString: product.pricePerMonthString ?? null };
      }
      if (!found.year && !found.month) {
        console.warn('STORE_PRODUCTS_MISSING');
        return { kind: 'noProduct' } satisfies StorePrices;
      }
      return { kind: 'prices', prices: found };
    } catch (e) {
      console.warn('STORE_PRICES_FAILED', (e as { code?: string } | null)?.code ?? 'unknown');
      return { kind: 'unreachable' };
    }
  },
  async restore(doctorId): Promise<RestoreOutcome> {
    try {
      await as(doctorId);
      const info = await Purchases.restorePurchases();
      return Object.keys(info.entitlements.active).length > 0 || info.activeSubscriptions.length > 0 ? 'found' : 'nothing';
    } catch (e) {
      const code = (e as { code?: string } | null)?.code;
      if (code === PURCHASES_ERROR_CODE.RECEIPT_ALREADY_IN_USE_ERROR) return 'otherAccount';
      console.warn('STORE_RESTORE_FAILED', code ?? 'unknown');
      return 'failed';
    }
  },
  async purchase(period, doctorId) {
    try {
      await as(doctorId);
      const pkg = await packageFor(period);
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
