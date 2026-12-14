import { DAY_START_HOUR, RX_ASKS_PER_DAY } from '@skillrx/contracts';
import { z } from 'zod';
import { LISTEN_STOP } from '../domain/meter';

/**
 * The meter and the plans, as data (Benson, 11 Dec 2026): 15 free minutes of reading a day, the meter shown in the
 * last 5, the reading day starting at 4 am in the doctor's zone (D-56; the board "Limit" was drawn with 6 am, and the
 * app words the hour from `resetsAt`), and two plans at placeholder prices. Changed by a commit (reviewed like code)
 * or, for the free minutes, by the FREE_READING_MINUTES env var; never by a constant inside the logic. Each day's allowance is written to the
 * credit ledger when the day opens, so a change applies from the next day and never rewrites one already counted.
 */
export const BillingConfig = z.object({
  meter: z.object({
    freeMinutesPerDay: z.number().int().min(0).max(24 * 60),
    lastMinutes: z.number().int().min(0).max(60),
    /** The hour (0–23) in the doctor's zone at which a new reading day starts. */
    dayStartsAtHour: z.number().int().min(0).max(23),
    /** Where listening stops at the limit (domain/meter.ts `LISTEN_STOP`, the switch; R1-25 P4). */
    listenStop: z.enum(['block', 'section']),
  }),
  plans: z
    .array(
      z.object({
        id: z.string().regex(/^[a-z][a-z0-9-]*$/),
        name: z.string().min(1),
        period: z.enum(['month', 'year']),
        priceInr: z.number().int().positive(),
        recommended: z.boolean(),
        note: z.string(),
        /** The store products (App Store, Google Play) that are this plan; a store event names one. Placeholders until the products exist. */
        storeProductIds: z.array(z.string().min(1)),
      }),
    )
    .min(1),
  benefits: z.array(z.string().min(1)),
  /** The paid cards' lines on the public website's Plans page (its own approved board). */
  publicBenefits: z.array(z.string().min(1)),
  /** The name and line the web checkout shows. */
  checkout: z.object({ name: z.string().min(1), description: z.string().min(1) }),
});
export type BillingConfig = z.infer<typeof BillingConfig>;

export const DEFAULT_BILLING_CONFIG: BillingConfig = BillingConfig.parse({
  // One reading day for the meter, recall, the reminder and the plan: the hour is the contracts' own.
  meter: { freeMinutesPerDay: 15, lastMinutes: 5, dayStartsAtHour: DAY_START_HOUR, listenStop: LISTEN_STOP },
  plans: [
    { id: 'yearly', name: 'Yearly', period: 'year', priceInr: 3999, recommended: true, note: 'Best value', storeProductIds: ['skillrx_yearly'] },
    { id: 'monthly', name: 'Monthly', period: 'month', priceInr: 499, recommended: false, note: 'Cancel any time', storeProductIds: ['skillrx_monthly'] },
  ],
  // Only what a doctor gets today. Mocks and live sessions are not built, and Ask Rx is free within its daily count, so
  // neither is listed in the app's plans sheet. The final wording is Benson's.
  benefits: ['Unlimited notes and questions', 'Every explanation', 'Phone, tablet and web'],
  // The website's Plans board (approved by Benson, 13 Dec 2026, 22:41 IST) words them for a reader who has not seen
  // the app: no "unlimited" while few notes are live, and Ask Rx named because the Free card beside it names it too,
  // with the same count (it is the same on every plan).
  publicBenefits: ['No daily reading limit', 'Every note and question', `Ask Rx, ${RX_ASKS_PER_DAY} answers a day`, 'Phone, tablet and web'],
  checkout: { name: 'SkillRx', description: 'Unlimited reading on phone, tablet and web' },
});

/** The configuration with the env's free minutes, when set. */
export function billingConfig(freeMinutes: number | undefined): BillingConfig {
  if (freeMinutes === undefined) return DEFAULT_BILLING_CONFIG;
  return BillingConfig.parse({ ...DEFAULT_BILLING_CONFIG, meter: { ...DEFAULT_BILLING_CONFIG.meter, freeMinutesPerDay: freeMinutes } });
}

export const BILLING_CONFIG = Symbol('BILLING_CONFIG');
