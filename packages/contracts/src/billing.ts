import { z } from 'zod';
import { ContentId, Slug } from './content-blocks';
import { adminGrantRoutes } from './admin-grants';
import { checkoutRoutes } from './checkout';
import { route } from './route';

/**
 * The reading meter (spine step 12). The server is the only authority: it counts reading time from the reader's beats,
 * decides the state, and refuses progress past the limit. The app only shows what it is told.
 *
 * - `free`: free reading time left, more than the last-minutes threshold. The reader shows no meter.
 * - `lastFive`: the last few free minutes (canon 07: the meter appears in the reader only then).
 * - `limit`: today's free time is used up. The doctor finishes the block they are in (`stopBlockId`), then the plans.
 * - `unlimited`: an active plan; nothing is counted.
 * - `exempt`: this topic is never metered (the taster); nothing is counted.
 */
export const MeterState = z.enum(['free', 'lastFive', 'limit', 'unlimited', 'exempt']);
export type MeterState = z.infer<typeof MeterState>;

export const Meter = z.object({
  state: MeterState,
  /** Today's free reading, in seconds (the sum of today's allowance credits). 0 when unlimited. */
  allowanceSeconds: z.number().int().nonnegative(),
  usedSeconds: z.number().int().nonnegative(),
  remainingSeconds: z.number().int().nonnegative(),
  /** `lastFive` starts when this many seconds or fewer are left. */
  lastMinutesSeconds: z.number().int().nonnegative(),
  /** When free time comes back (the start of the doctor's next reading day, in their zone). Null when unlimited. */
  resetsAt: z.iso.datetime().nullable(),
  /** The doctor's zone the day is cut in (path's profile; India when they never sent one). */
  timezone: z.string(),
});
export type Meter = z.infer<typeof Meter>;

/**
 * The meter for one topic. `stopBlockId`: at the limit, the block the doctor was in when free time ran out in this
 * topic. While the limit holds, the server accepts a reading position or an answer only up to the later of that block
 * and the place the doctor had already reached in the topic (learning's saved position); anything further is refused
 * with 402 METER_LIMIT. Null when free time did not run out in this topic.
 */
export const TopicMeter = Meter.extend({
  topicSlug: Slug,
  stopBlockId: ContentId.nullable(),
  /**
   * Listen (R1-25 P4): the seconds of counted time left before the last minutes start, so the app knows when to say
   * the spoken warning once (0 once they have started; the device keeps the "said" flag). Null when nothing is counted
   * (a plan, or the taster).
   */
  warnInSeconds: z.number().int().nonnegative().nullable(),
  /**
   * Where listening stops at the limit (server plan v2 M4): at the end of the `block` playing, the same rule as reading,
   * or at the end of its `section`. One switch on the server. `stopBlockId` is always the block (reading stops there);
   * with `section`, listening plays on to the end of `stopBlockId`'s section, and a listen-place save there is accepted.
   */
  listenStop: z.enum(['block', 'section']),
});
export type TopicMeter = z.infer<typeof TopicMeter>;

/** A beat is at most this long: the reader sends one about every 30 s of active reading. */
export const MAX_BEAT_SECONDS = 60;

/**
 * Active reading time in a topic, sent by the reader while the note is open, in front of the doctor and recently
 * scrolled or tapped. `beatId` is made by the app (a uuid): a retried beat is counted once. `blockId`: the block on the
 * reading line now. The server clamps `seconds` to {@link MAX_BEAT_SECONDS} and to the wall-clock time since the
 * doctor's previous beat, so two devices or a fast client cannot count faster than real time.
 */
export const MeterBeatBody = z
  .object({
    beatId: z.uuid(),
    topicSlug: Slug,
    blockId: ContentId,
    seconds: z.number().int().min(1).max(MAX_BEAT_SECONDS),
    /**
     * `listen` (R1-25 P4): a beat sent every 30 s while Listen plays, screen on or off; `blockId` is the block of the
     * sentence playing. Counted by clock time like reading (same clamp, cursor and lock, so reading and listening at
     * once never count twice); at the limit the stop follows `TopicMeter.listenStop`. Left out: `read`.
     */
    mode: z.enum(['read', 'listen']).optional(),
  })
  .strict();
export type MeterBeatBody = z.infer<typeof MeterBeatBody>;

/** An offline listening span is at most this long; the app closes a span and starts another past it. */
export const MAX_LISTEN_SPAN_SECONDS = 900;
/** At most this many spans in one request. */
export const MAX_LISTEN_SPANS = 50;

/**
 * Listening done offline from a downloaded note (R1-25 P4, server plan §4 and v2 M3), sent when the device is back.
 * `spanId` is made by the app (a uuid): a span sent again is counted once. `startedAt` is on the device's clock and
 * `sentAt` is the device's clock as it sends, so the server puts each span on its own clock (as position saves do).
 * The server charges each span to the reading day that holds its start, never past that day's allowance, never for
 * time that has not passed, never twice for the same minutes (spans may not overlap), and drops spans older than
 * 7 days. Offline, the device enforces the last allowance it knew; the server counts what it can and caps it.
 */
export const ListenSpan = z
  .object({ spanId: z.uuid(), topicSlug: Slug, blockId: ContentId, startedAt: z.iso.datetime(), seconds: z.number().int().min(1).max(MAX_LISTEN_SPAN_SECONDS) })
  .strict();
export type ListenSpan = z.infer<typeof ListenSpan>;

export const ListenedBody = z
  .object({ spans: z.array(ListenSpan).min(1).max(MAX_LISTEN_SPANS), sentAt: z.iso.datetime() })
  .strict()
  .refine((b) => new Set(b.spans.map((s) => s.spanId)).size === b.spans.length, { message: 'each span once', path: ['spans'] });
export type ListenedBody = z.infer<typeof ListenedBody>;

/**
 * What happened to one span. `counted`: charged (`countedSeconds` may be less than sent: `reason` says why);
 * `replayed`: this id was already counted (`countedSeconds` as it was then); `exempt`: the taster, or a plan open when
 * it started (nothing counted, nothing kept); `dropped`: nothing counted (`reason`).
 */
export const ListenSpanOutcome = z.object({
  spanId: z.uuid(),
  outcome: z.enum(['counted', 'replayed', 'exempt', 'dropped']),
  countedSeconds: z.number().int().nonnegative(),
  reason: z.enum(['future', 'too_old', 'not_live', 'no_day', 'too_many', 'overlap', 'over_allowance']).nullable(),
});
export type ListenSpanOutcome = z.infer<typeof ListenSpanOutcome>;

/** The spans' outcomes in the order sent, and the meter after them. */
export const ListenedResponse = z.object({ spans: z.array(ListenSpanOutcome), meter: Meter });
export type ListenedResponse = z.infer<typeof ListenedResponse>;

export const MeterResponse = z.object({ meter: Meter });
export type MeterResponse = z.infer<typeof MeterResponse>;
export const TopicMeterResponse = z.object({ meter: TopicMeter });
export type TopicMeterResponse = z.infer<typeof TopicMeterResponse>;

export const PlanPeriod = z.enum(['month', 'year']);
export type PlanPeriod = z.infer<typeof PlanPeriod>;

/** A plan as offered. Prices are whole rupees, configured on the server (placeholders until the store products exist). */
export const Plan = z.object({
  id: z.string().min(1).max(40),
  name: z.string(),
  period: PlanPeriod,
  priceInr: z.number().int().positive(),
  /** The price spread per month and per day (rounded), for "₹333 a month, billed yearly" and "about ₹11 a day". */
  perMonthInr: z.number().int().positive(),
  perDayInr: z.number().int().positive(),
  /** The plan to suggest first (Yearly: "Best value"). */
  recommended: z.boolean(),
  note: z.string(),
});
export type Plan = z.infer<typeof Plan>;

export const PlansResponse = z.object({
  plans: z.array(Plan),
  /** What every plan opens, one line each. */
  benefits: z.array(z.string()),
  /**
   * True when web checkout is configured on the server (R1-09: real gateway keys, or the local dev gateway). False:
   * the app shows the plans and says checkout opens soon, honestly.
   */
  checkoutAvailable: z.boolean(),
  /**
   * True when the server can hear of store purchases (RevenueCat's webhook secret is set). False: the app does not
   * offer the store, so no doctor pays for a plan the server could never open (ADR-0007).
   */
  storeAvailable: z.boolean(),
  /**
   * Today's free reading, in minutes, for "That's today's 15 free minutes". 0 when the server is configured with no free
   * reading (FREE_READING_MINUTES=0, which the billing config allows): the app then words it without a number.
   */
  freeMinutesPerDay: z.number().int().nonnegative(),
});
export type PlansResponse = z.infer<typeof PlansResponse>;

/**
 * The plans as the public website shows them, with no sign-in: the configured prices and what a plan opens, also
 * while checkout is not open (`checkoutAvailable: false`: the site shows the prices and offers no payment). It says
 * nothing about any doctor and nothing about the stores.
 */
export const PublicPlansResponse = PlansResponse.omit({ storeAvailable: true });
export type PublicPlansResponse = z.infer<typeof PublicPlansResponse>;

const SlugOnly = z.object({ slug: Slug }).strict();

export const billingRoutes = {
  meter: route({ method: 'GET', path: '/v1/meter', response: MeterResponse, auth: true }),
  topicMeter: route({ method: 'GET', path: '/v1/meter/topics/:slug', params: SlugOnly, response: TopicMeterResponse, auth: true }),
  beat: route({ method: 'POST', path: '/v1/meter/consume', body: MeterBeatBody, response: TopicMeterResponse, auth: true }),
  /** Offline listening, counted later (R1-25 P4). */
  listened: route({ method: 'POST', path: '/v1/meter/listened', body: ListenedBody, response: ListenedResponse, auth: true }),
  plans: route({ method: 'GET', path: '/v1/plans', response: PlansResponse, auth: true }),
  /** No sign-in: for the public website. May be cached for five minutes. */
  publicPlans: route({ method: 'GET', path: '/v1/public/plans', response: PublicPlansResponse }),
  ...checkoutRoutes,
  ...adminGrantRoutes,
} as const;
