# billing

Owns the `billing` Postgres schema: plans, the reading meter and its allowance ledger, web checkouts, payment and store
events, and entitlements. Spine step 12 (meter and limit) from R1-08; step 13 (subscribe) from R1-09 (ADR-0005). The server is the only authority on the
meter and on access: the app shows what it is told.

## Configuration (data, not constants)

`services/core/src/modules/billing/service/config.ts` (zod-checked, changed by a commit):

| Key | Value | Notes |
| --- | --- | --- |
| `meter.freeMinutesPerDay` | 15 | Benson, 11 Dec 2026. Env `FREE_READING_MINUTES` overrides it without a code change. 0 is allowed (no free reading: the meter is at its limit from the first beat), and `GET /v1/plans` says 0; the app then words the limit and the plans without a number. |
| `meter.lastMinutes` | 5 | `lastFive` starts at this many minutes left (canon 07: the meter shows in the reader only then). |
| `meter.listenStop` | `block` (`domain/meter.ts` `LISTEN_STOP`, the one-line switch) | Where **listening** stops at the limit (R1-25 P4, server plan v2 M4): `block`, the end of the block playing, the same rule as reading; or `section`, the end of its section (the approved design E8). A question to Benson is open (plan v2.10, 1); block is the default because a section end can give several free minutes. Applies only to listen beats, listen spans and listen-place saves (`mode: 'listen'`). |
| `meter.dayStartsAtHour` | 4 (contracts `DAY_START_HOUR`, shared with recall, the reminder and the plan) | A reading day runs 4 am to 4 am in the doctor's zone (4 am since 13 Dec 2026, Benson, D-56; 6 am before. The board "Limit" draws "free time comes back tomorrow at 6 am": the app words the hour from the server's `resetsAt`). A day already open when the hour changed runs to its own end; the next starts there and ends at 4 am (`nextDay`), so no doctor gets a second day. |
| `plans` | Yearly ₹3,999 (recommended, "Best value"), Monthly ₹499 | Placeholder prices (Benson, R1-09). Web checkout charges exactly this. Each plan lists its `storeProductIds` (placeholders `skillrx_yearly`, `skillrx_monthly`): a store event names one. |
| `checkout` | name "SkillRx", a description line | What the web checkout shows. |

`checkoutAvailable` (on `GET /v1/plans`) is not configuration: it is true only when a web gateway is bound (Razorpay
keys set, or the local dev gateway), so the app never offers a checkout that cannot open.

Each day's allowance is written to the credit ledger when the day opens, so a change applies from each doctor's next
day and never rewrites a day already counted.

## Tables

Generated migration `0011`. `doctor_id` is identity's id and `topic_slug` content's slug, carried without foreign keys.

| Table | Columns | Notes |
| --- | --- | --- |
| `billing.meter_days` | `id`, `doctor_id`, `local_date`, `timezone`, `starts_at`, `ends_at`, `used_seconds`, `last_beat_at`, `created_at` | One reading day per doctor; unique (`doctor_id`, `starts_at`). `last_beat_at` is the counting cursor: the end of what was counted, or where the current session began (R1-181). |
| `billing.meter_credits` | `id`, `day_id` → `meter_days`, `doctor_id`, `source`, `seconds`, `created_at` | The allowance ledger. Allowance = sum of the day's credits. Source `free_daily` only (one per day, partial unique index); a future rule adds a source, never a rewrite. |
| `billing.meter_beats` | `id` (the app's uuid), `doctor_id`, `day_id`, `topic_slug`, `block_id`, `claimed_seconds`, `counted_seconds`, `received_at`, `mode` (`read` · `listen`, migration `0056`) | Every counted (or limit-time) beat, once per id. Taster and plan beats are not stored, nor the time charged by a position save or an answer (it moves the day's `used_seconds` and cursor only). |
| `billing.meter_listen_spans` | `id` (the app's span uuid), `doctor_id`, `day_id` → `meter_days`, `topic_slug`, `block_id`, `started_at` (server clock), `seconds` (as accepted, ≤ 900), `counted_seconds`, `received_at` | Offline listening sent later (R1-25 P4, generated migration `0056`), once per id. Taster and plan spans are not kept. Indexed by (`doctor_id`, `started_at`) for the overlap check. |
| `billing.meter_stops` | (`day_id`, `topic_slug`) pk, `doctor_id`, `block_id`, `block_index`, `created_at` | Where free time ran out in a topic on a day. |
| `billing.entitlements` | `id`, `doctor_id`, `plan`, `status` (`active` · `cancelled` · `expired` · `refunded`), `period_start`, `period_end`, `source` (`store` · `web` · `grant`), `external_ref`, `store` (`app_store` · `play_store` · null), `will_renew`, `last_event_at`, `created_at`, `updated_at` | One row per purchase: unique (`source`, `external_ref`) = the web order, or the store's original transaction (its renewals extend the row). **Open** (unlimited reading) while `status` is `active` or `cancelled` (cancelled = will not renew) and `period_start <= now < period_end` (a web plan queued after another is not open before it starts). `last_event_at`: the last store event applied. `anchor_day`: a web plan's day of the month (31 Jan → 28 Feb → 31 Mar); null for store plans. `store`: for a store plan, which store it was bought in, as its events say (kept from the purchase when a later event does not say); null for web and support plans and for store plans whose events never said. Generated migrations `0016`, `0017` (`anchor_day`) and `0037` (`store`). |
| `billing.grant_audit` | `id`, `at`, `action` (`grant` · `revoke`), `doctor_id`, `admin_id`, `entitlement_id`, `plan`, `period_start`, `period_end`, `reason`, `trace_id` | Billing's own admin audit (R1-185): one row per plan an admin granted, and one per grant an admin ended, written in the transaction that writes the entitlement. `reason` is the admin's words. Erased with the doctor's account (`BillingEraser`); the grant's `entitlements` row is kept like every plan. Generated migration `0060`. |
| `billing.checkouts` | `order_id` (pk, the gateway's), `doctor_id`, `plan`, `amount_paise`, `currency`, `provider`, `status` (`open` · `pending` · `paid` · `failed` · `refunded`), `payment_id` (unique), `created_at`, `updated_at` | One per web checkout, at the plan's price. Moves to `paid` once, under the doctor's lock, in the transaction that writes the entitlement. Migration `0016`. |
| `billing.payment_events` | `id`, `provider` (`razorpay` · `revenuecat`), `event_id`, `type`, `doctor_id`, `ref`, `outcome`, `payload` (jsonb), `received_at` | Every webhook event, unique (`provider`, `event_id`): recorded and applied once, in the same transaction. `outcome` says what it did (`granted`, `already`, `extended`, `cancelled`, `ended`, `stale`, `ignored`, `no_doctor`, `unknown_order`, `partial_refund`, `other_payment`, `sandbox`, `unknown_product`, `transferred`, `nothing_to_transfer`, `erased`, `already_other`). **`payload` is not the vendor's body.** It is the adapter's summary of the event, a fixed set of fields named one by one: for the gateway the event, its time, the order, payment, refund and dispute ids, amounts, currency, statuses, the kind of instrument (`method`: upi, card), and a dispute's reason, phase and answer-by day; for the store the event, environment, store, product, the two transaction ids, period type, family sharing, times, price, currency and reasons, and for a transfer only how many app users it moved between. Never a contact, email, UPI id, card, bank, acquirer reference, notes, app user id, alias, attribute or country. This record is kept after the doctor's account is deleted; what then remains about the person is `doctor_id` (here, on `checkouts` and on `entitlements`): a random id that names nobody in SkillRx any more, and that the gateway (in the order's notes) and the store (as its app user id) also hold in their own records. So the kept record is pseudonymous, not anonymous; the privacy text says so. Migration `0016`. |

## Endpoints

| Route | Auth | Does |
| --- | --- | --- |
| `GET /v1/meter` | bearer | `{ meter: { state, allowanceSeconds, usedSeconds, remainingSeconds, lastMinutesSeconds, resetsAt, timezone } }`. A day not yet opened reads as unused. `state`: `free` · `lastFive` · `limit` · `unlimited`. |
| `GET /v1/meter/topics/:slug` | bearer | The same plus `topicSlug`, `stopBlockId`, `warnInSeconds` (counted seconds before the last minutes start, 0 once they have, null for the taster or a plan: when Listen says its spoken warning, once a reading day, the device keeping the "said" flag) and `listenStop` (`block` · `section`, the configured rule), and `state: 'exempt'` for the taster. 404 for a topic that is not live. |
| `POST /v1/meter/consume` `{beatId, topicSlug, blockId, seconds ≤ 60, mode?}` | bearer | One beat of active reading, or of listening with `mode: 'listen'` (below). Returns the topic meter after it. 404 unknown topic; 400 a block not in the live note; 409 a beat id another doctor used. |
| `POST /v1/meter/listened` `{spans: [{spanId, topicSlug, blockId, startedAt, seconds ≤ 900}] (1–50), sentAt}` | bearer | Offline listening, counted when the device is back (R1-25 P4, below). `{ spans: [{ spanId, outcome: counted · replayed · exempt · dropped, countedSeconds, reason }], meter }`, in the order sent. `reason`: `overlap` or `over_allowance` (counted less), `future`, `too_old`, `not_live`, `no_day`, `too_many` (dropped). 400 a repeated span id, more than 50, a span over 900 s, unknown fields; 409 `CONFLICT` a span id another doctor used (nothing of the request is kept). |
| `GET /v1/plans` | bearer | `{ plans: [{ id, name, period, priceInr, perMonthInr, perDayInr, recommended, note }], benefits, checkoutAvailable, freeMinutesPerDay }`. |
| `GET /v1/public/plans` | none | The same body without `storeAvailable` and with the website's own `benefits`, for the public website (`website-plan-v2` §8): the configured prices and what a plan opens, also while checkout is not open. Configuration only: no table is read and nothing is said about any doctor or the stores. `cache-control: public, max-age=300` (a failure is `no-store`, as every error is). The website fetches it on its own server, never from the browser: the website's origin is not in `CORS_ORIGINS` for good, and an edge cache would not keep one copy per origin. The prices and benefits are the configured ones, so placeholders stay placeholders until `service/config.ts` holds the launch prices (D-20) and the benefits name only what has shipped. |
| `GET /v1/billing/entitlement` | bearer | `{ entitlement: { active, plan, planName, periodEnd, source, willRenew }, pending, yourPlan }`. `pending`: a web payment reported in progress in the last 30 min and no plan yet. `yourPlan` (Me's "Your plan" row, R1-180, D-83) is the delete screen's `plan` answer, whole (`domain/account-plan.ts`: a renewing store plan first, else the web plans as one answer paid to the last one's end, else the running plan that lasts longest), so the row never mixes facts from two plans; `entitlement` stays the open plan, which decides access. |
| `POST /v1/billing/checkout` `{planId}` | bearer | Creates a gateway order at the plan's price: `{ checkout: { provider, orderId, planId, planName, amountPaise, currency, keyId, scriptUrl, name, description, dev } }`. The doctor's open order for the same plan at the same price, created in the last 30 min, is reused (no new order). 404 unknown plan; 409 `STORE_PLAN_ACTIVE` while a store plan is open and renewing (it would charge twice); 429 `RATE_LIMITED` after 10 new checkouts in an hour; 503 `CHECKOUT_UNAVAILABLE` without a gateway; 401 `UNAUTHENTICATED` for a token whose account is gone (no order is made). Unknown fields (an amount) are refused. |
| `POST /v1/billing/checkout/verify` `{orderId, paymentId, signature}` | bearer | The checkout's signed result. A valid signature is not payment: the server reads the payment from the gateway, and grants only a **captured** payment of this order at its price; an authorised one is captured first (`POST /payments/:id/capture` with the server's amount). A capture that fails, or a gateway that cannot be reached, leaves the order `pending` (`pending: true`), finished by the webhook or the status check. Idempotent (a second call, or the webhook, finds the order paid). 400 `PAYMENT_INVALID` for a forged or altered signature (nothing granted); 404 another doctor's order. Returns the entitlement. |
| `GET /v1/billing/checkout/:orderId` | bearer | `{ status: open · pending · paid · failed, entitlement }`. While not paid here, asks the gateway: a captured payment is granted now (a late or missing webhook), an authorised one is captured then granted (or stays `pending` if the capture fails), a payment in progress is `pending` (UPI). |
| `POST /v1/admin/plan-grants/preview` `{phone}` | admin | The account behind a number as typed (`typedPhoneToE164` in identity: any spacing, India's 10 digits, or `+`/`00` and the country code), via identity's `DirectoryService.findByTypedPhone`: `{ doctorId, displayName, phoneLast4, grantsEnabled, closing, plans: [{ id, name, period, defaultEndsAt }], entitlement, yourPlan, grants: [{ id, plan, planName, periodStart, periodEnd }] }`. Writes nothing; never creates an account. 404 no account has it; 400 not a mobile number. The connector's `grant_plan`, `revoke_grant`, `show_doctor_plan` read it. |
| `POST /v1/admin/doctors/:id/plan-grants` `{grantId, plan, endsAt, reason}` | admin | R1-185: an entitlement with source `grant`, `external_ref` = `grantId` (a repeat for the same account and plan answers `already`, nothing changes; the same `grantId` for another account or plan is 409 `CONFLICT`, path `grantId`, nothing granted, log `BILLING_GRANT_ID_REUSED`), from now to `endsAt`, plus its `grant_audit` row, under the doctor's plan lock. `{ outcome, ended, entitlement, yourPlan }`. 403 `GRANTS_OFF` where grants are off; 404 no such account or plan; 400 an end not in the future or more than `GRANT_MAX_DAYS` (731) ahead, a reason under 3 characters; 409 `ACCOUNT_CLOSING`. |
| `POST /v1/admin/doctors/:id/plan-grants/revoke` `{reason}` | admin | Ends every open grant of the account now (`expired`, `period_end` cut to now; one set to start later ends before it starts), one `grant_audit` row each, and moves web plans queued on from a grant earlier by what was cut (as a refund does), never into a plan still running beside the grant (a web plan bought before it moves its successor to that plan's end; PR 217 review, M1). Paid plans are not touched. `outcome: revoked` with `ended`, or `none`. Works with grants off too, so a grant is never stuck. |
| `POST /v1/billing/webhooks/razorpay` | signature | Raw-body HMAC (`X-Razorpay-Signature`, `RAZORPAY_WEBHOOK_SECRET`), once per `X-Razorpay-Event-Id`. `payment.captured`, `order.paid` grant; `payment.failed` marks the checkout failed (never a paid one). `refund.processed` ends the plan only when its payment is the order's paying payment (`checkouts.payment_id`) and the payment is refunded in full (`amount_refunded >= amount`); a partial refund is `partial_refund`, a refund of another payment of the order `other_payment`, and neither changes access. `payment.dispute.lost` ends the plan its payment bought; a dispute opened (`created`), won or closed, and `refund.created`, are recorded and ignored. Ending a plan moves the web plans queued on from it without a gap earlier by what was cut (never into the period of another open plan, of any source), each anchored on its new end's day. Others are recorded and ignored. 401 on a bad signature. |
| `POST /v1/billing/webhooks/revenuecat` | shared secret | Authorization = `REVENUECAT_WEBHOOK_SECRET` (or `Bearer` it). `app_user_id` is our doctor id. Purchase, renewal, product change, uncancellation open the plan to `expiration_at_ms` (never shorter); cancellation keeps it to the period end, without renewal; cancellation by customer support (a refund) and expiration end it now; billing issue changes nothing. An event older than the last applied is `stale`; an anonymous app user id is recorded as `no_doctor`; a product not in the plans configuration opens nothing (`unknown_product`). With `APP_ENV=production` a `SANDBOX` event is recorded as `sandbox` and applied nowhere (staging and local apply them). `TRANSFER` moves the store plans of the `transferred_from` doctors to the first `transferred_to` doctor, under every doctor's lock, and sets their `last_event_at` to the transfer's time (no other event changes a store plan's doctor) (ids that are not our doctor uuids are ignored; none on a side is `no_doctor`). 401 without the secret. |

`benefits` (the app's plans sheet) names only what a doctor gets today: unlimited notes and questions, every
explanation, and phone, tablet and web. Mocks and live sessions join the list when they ship. Ask Rx is never on
it: it is free for every doctor within its daily count (Benson, 13 Dec 2026; `learning.md`, Ask Rx). The final
wording is Benson's.

`GET /v1/public/plans` carries its own list (`publicBenefits`), the paid cards of the website's Plans board
(approved by Benson, 13 Dec 2026, 22:41 IST): "No daily reading limit", "Every note and question", "Ask Rx, 30
answers a day" (the count is `RX_ASKS_PER_DAY`), "Phone, tablet and web". The site's Free card names Ask Rx with the
same count, so the paid card does too: a reader must not think a plan loses it. "Unlimited" is not said there
while few notes are live. The plans' `note` ("Best value", "Cancel any time") is the app's and is not shown on the
site: the site says a web payment is paid once and does not renew.

**Beats, and progress the server charges itself.** The position save is learning's (last write wins, debounced,
sent on scroll); reading time is billing's and must be counted whether or not the doctor scrolls past a block. The
reader sends a beat about every 30 s of *active* reading (the note in front of the doctor, moved in the last two
minutes). Canon 01's `consume(doctorId, meterKey, amount, refId)` is this call: the meter key is reading time, the
amount the beat's seconds, the ref the beat id. **The beat is not trusted to arrive** (review round 1, H1): every
position save and every new answer in a metered topic is charged too, through the same `countCharge` against the
same cursor under the same lock (`MeterService.chargeProgress`, with no claimed duration: within a session it counts
the real time since the cursor, at most 60 s; at a session start nothing, below). Whichever arrives first takes the
time; the other only fills the gap, so nothing is counted twice, and a client that blocks `/v1/meter/consume` still
reaches the limit as it saves its place or answers.

## Invariants

- **Counted once, never faster than the clock.** A beat id already recorded changes nothing. Within a session (below)
  a charge counts at most 60 s (a beat at most its claim) and never more than the real time since the doctor's
  counting cursor (the end of what was last counted, or a minute ago if older); the cursor moves by exactly what was
  counted (`domain/meter.ts` `countCharge`), so a beat claiming less than that time leaves the rest for the next save
  (tiny beats cannot wipe what a save would charge). The cursor never moves back. All of a doctor's charges run under
  one advisory lock (namespace 1101), so two devices or parallel requests cannot double count. The day's usage never
  passes its allowance.
- **Only real time at a session start (R1-181).** A session is a run of charges (beats, saves, answers, listen-place
  saves, offline spans that counted something: a span wholly overlapped by counted time does not move the cursor, so
  it neither starts nor extends a session) with no gap longer than `SESSION_GAP_SECONDS` (2 min, `domain/meter.ts`)
  since the cursor; a reading day's first charge also starts one. At a session start nothing before it is counted: a
  **beat** counts only its own claimed seconds back from now (at most 60), a **save or answer** (no claimed duration)
  counts 0; either way the cursor moves to now (`meter_days.last_beat_at` is written even when 0 was counted), so the
  session's next charge counts from its real start. Before R1-181 a save opened every session with a full 60 s, and a
  short beat after a pause left up to 57 s for the next save: on a 2-minute free day, listening stopped after about
  63 s. **Why 2 minutes:** a live reader or listener beats every 30 s (reading is active while the note moved in the
  last two minutes), so any gap over 2 min is a pause, and the first charge after it counts nothing (a listener who
  pauses five minutes and resumes is not charged for the pause; review M1, which found 10 min still charged up to
  60 s for every 1 to 10 minute pause). A pause of up to 2 min still lets the next charge count up to 60 s of it.
  The gap is a server constant, not a setting: Benson can change it, and the bypass bound below moves with it.
  **The bypass bound.** A client that never beats and spaces every save and answer more than 2 min apart counts
  nothing: it records at most one step of progress (a place or an answer) per 2 min, thirty an hour, for free. That
  needs a modified client: the stock reader beats every 30 s and saves its place as the doctor scrolls. Any charge
  within 2 min of the last counts real time, so a reader with beats blocked still reaches the limit through saves
  alone (unit test). Text is not what the meter guards (the note is served whole for offline reading, above);
  progress is, and a client spacing it two minutes apart gains little. The order of a session's first two charges
  also matters, in the doctor's favour: a save sent just before a session-start beat makes the beat count only the
  seconds since the save, so a modified client can avoid at most one beat’s claim (60 s) per session start, which
  is within this bound.
- **Counted from the day's start.** No charge counts time before the day's `starts_at` (a beat at 4:00:20 counts 20
  s, not a minute; the previous day's cursor is never today's).
- **Reading days in the doctor's zone, at least 20 h long.** The zone is path's (`DoctorZoneService`, India when the
  device never sent one). A day is fixed when it opens (`starts_at`, `ends_at`); a new one starts no earlier than the
  last one ended, and ends at the start hour in the (new) zone but **at least 20 h after it starts**, running on to
  the following 4 am when the next one is closer (`domain/day.ts` `nextDay`, `MIN_DAY_HOURS`). So day starts are at
  least 20 h apart: hopping the profile's zone earns at most one free credit per 20 h (unit test: ten days of hourly
  hops), and a traveller from Delhi to New York gets one long day, then New York days.
- **Exempt and unlimited are not counted.** The taster (`TasterService.isTaster`) is `exempt`; a doctor with an
  active entitlement is `unlimited`. Neither writes a day or a beat.
- **The limit ends at a block boundary, never past what was reached.** The charge (beat, save or answer) that uses up
  the allowance records a stop: the block it names, but **never more than one block past the furthest block learning
  holds as reached** in that topic (`domain/meter.ts` `stopIndex`; a beat naming the note's last block opens nothing
  further). Learning keeps the furthest block reached (`learning.md`): it never moves back on a scroll up, and for a
  metered doctor it moves forward at most one block per 10 s of wall time (a minute banked at most), so a save far
  ahead is recorded as the place but not as reached. **The server rule:** at the limit, in a metered topic, learning
  records a reading position or an answer only at or before the later of the stop block (or its stored index if a
  later version dropped it) and the furthest block reached; anything further is refused with **402 `METER_LIMIT`**. A metered topic opened after
  the limit has no stop, so nothing new in it is recorded. The topic itself still opens (`GET /v1/topics/:slug` and the
  learning state are never refused): reading already open is never taken away, and the note's full payload is served
  for offline reading (R1-04), so what the server holds back is progress — positions, answers and with them finishes
  — not text a modified client already has.
- Three ports, owned by no context (`services/core/src/platform/reading.ts`), bound in `app.module.ts`:
  `READING_GATE` (learning asks before it records progress; billing's `ReadingAccessService` charges and answers,
  telling learning whether the doctor is metered), `READING_PLACES` (billing asks learning's `ReadingPlaceService`
  for the furthest block reached, to cap a beat's stop) and `READING_ALLOWANCE` (path asks `ReadingAccessService`
  what a doctor may read in a day: `{ entitled, freeMinutesPerDay }`. "Your weeks", ADR-0018, uses it so a doctor on
  free reading cannot set a day longer than they can read, and such a day is laid at their limit: `path.md`, "Your
  weeks"; and `metering(doctorId)`, R1-186: one read of the doctor's plan, then a predicate per note by the gate's own
  rule, none metered with a plan, else all but the taster, which the Library puts on every row as `metered`:
  `path.md`, "The Library at full-book scale"). No context imports another for these; billing reads path's core
  module (zone, taster) and content's `AnswerKeyService` (block order).
- **Listening (R1-25 P4; server plan §4, v2 M3 and M4; ADR-0028).** Listening counts by clock time, the same as reading:
  - **Listen beats.** The app sends a beat with `mode: 'listen'` every 30 s while audio plays, screen on or off (the
    reader's "moved in the last two minutes" rule does not apply; that is the app's). `blockId` is the block of the
    sentence playing. Same `countCharge`, cursor and lock (1101), so reading and listening at once never count twice;
    kept with `mode` and `counted_from` (where its counted time began, so offline spans can see it) on `meter_beats`.
    The topic meter's `warnInSeconds` says when the last minutes start, so the app says its one spoken warning then;
    `stopBlockId` (at the limit) is the stop block: the last block to play under `block`, the block whose section end is
    the last to play under `section`.
  - **Where listening stops** (`meter.listenStop`, M4). The stop **kept** in `meter_stops` is always the block rule's
    (`stopIndex`), whoever crossed the limit (PR 192 review L1), so reading never inherits the section rule through it.
    The listen rule is applied when the stop is read for listening. `block` (default): the stop block, as reading.
    `section`: `stopIndexListen`, the end of the section of the block `stopIndex` gives, so reach still bounds which section
    (sections are content's level-1 headings, `LiveAnswerKey.sectionIds`; blocks before the first are a section of
    their own, `sectionEnds`). A listen-place save (R1-25 P5, `learning.md` Listening) passes `mode: 'listen'` and `sectionIds` in its
    `ReadingStep`, and the gate applies `mayRecordAtListen`: with the section rule a listener may finish the section of
    the stop, whoever recorded it. Reading saves, answers and read beats keep the block rule whatever the switch says
    (tested: a listen beat crosses under `section`, then a reading save past the block gets 402).
    Both rules are unit-tested at 1× and 2× speed (`domain/meter.test.ts`): with blocks longer than the reach clock the
    block rule stops where audio plays; with short blocks at 2× reach is the bound (one block past it).
  - **Reach while listening.** The stop is capped by learning's furthest block reached, which moves only with saves.
    Listen-place saves (R1-25 P5) move reach by the same reach clock, so a doctor who only listens moves it too
    (`learning.md`, Listening). Offline spans still move no reach: the next online listen-place save does.
  - **Offline spans** (`POST /v1/meter/listened`, `ListenedService`). The device, offline, plays downloaded notes and
    stops at the last allowance it knew (the honest limit: the server cannot see it happen); when back it sends spans.
    Each span is put on the server's clock (`startedAt` moved by the device's skew, `now − sentAt`, as position saves
    are); a span that starts after the device's own `sentAt` is `future`; its seconds are cut to the time that has
    really passed (a span still running counts only up to now); one older than 7 days is `too_old`. "Taster or plan" is
    judged **at the span's start** (`exempt`, not kept): a plan bought later refunds nothing. The plan is judged by its
    **dates**, not its status now (`Entitlements.openAt`, PR 192 review M2): `active`, `cancelled` or `expired` with
    `period_start ≤ start < period_end` covers it, because an expiry cuts `period_end` to the real end; so a store plan
    that lapsed while the doctor was offline still shelters what was listened inside it. A `refunded` plan covers
    nothing (the money came back). A span covered at its start is exempt whole, even if the plan ended partway through
    it (at most 900 s; review L5, accepted). "Now" (the meter, beats) still uses `active`. A note that is not live
    is `not_live`. The rest are charged under the meter's lock (1101), in one transaction, in order of their start:
    - a span id already kept is `replayed` (its counted seconds as then); another doctor's id is 409 and nothing is
      kept;
    - **the day**: the stored day that holds the start; else the day `domain/day.ts` `dayContaining` fits there (opened
      with its free credit): after the last day, the day a beat at that time would have opened (`nextDay`); in a gap,
      the zone's day clipped to its neighbours, **only if its start is at least 20 h after the previous day's start and
      before the next one's**, so a back-dated day never gives a second credit inside 20 h; otherwise `no_day`. The
      doctor's zone now is used. Tests: zone change between days, a DST day (23 h), a gap, a day overlapping both
      neighbours;
    - at most 200 spans a day (`too_many`);
    - **never twice for the same minutes**: time another of the doctor's spans, or a beat, already counted counts once
      (`overlap`; beats by `counted_from` + `counted_seconds`, PR 192 review M1), and **never past the day's
      allowance** (`over_allowance`); the rest is dropped. Position-save and answer charges keep no interval (they are
      not stored), so a span may still overlap those (at most a beat's 60 s each, capped by the allowance);
    - the day's `used_seconds` grows and its cursor moves to the span's end (never back), so a beat just after a span
      does not count the same minutes again;
    - a span that uses up **today** (the day running now) records the stop in its topic at the span's block (the block
      rule, capped by reach); for a past day the allowance cap alone applies.
    Known limits (PR 192 review, recorded): a span is charged whole to the day that holds its start, so a span across
    the day boundary charges up to 15 min of the new day to the old one (L2: under-charges, never over); a request of
    50 spans is about 7 queries a span under the doctor's lock, with no request rate limit (L4: only the doctor's own
    meter waits); a span overlapping a kept span that counted 0 still loses that overlap (L7: only a buggy client).
    Two doctors racing the same span id get 409, not 500 (L3: insert `on conflict do nothing`, then the request rolls
    back).
  - Logged: `METER_OFFLINE_OVER` (spans counted in part: overlap or allowance), `METER_OFFLINE_SPAN_DROPPED` (with the
    reasons), `METER_SPAN_ID_REUSED` (409), `METER_LIMIT_REACHED` (a span used up today).
- Logged: `METER_LIMIT_REACHED` (a beat used up the day), `METER_LIMIT` (a refusal), `METER_BEAT_ID_REUSED`.
- **Subscribing (R1-09, ADR-0005).** Nothing is granted on the app's word: only a signature checked with our secret
  (the checkout's result or the gateway's webhook) or the gateway's own record of the order. An order is granted once:
  the first proof flips `checkouts.status` to `paid` and writes the entitlement in one transaction under the doctor's
  advisory lock (namespace 1102); every later proof answers as already paid. Only a **captured** payment grants (review round 1, M3).
  A web plan runs one calendar period (`domain/subscription.ts` `addPeriod`, on the queue's anchor day, clamped to the
  month's end) from now, or from the end of the doctor's queue of plans if later (paying early queues a plan, which is
  not open before its start). The meter reads any open entitlement as `unlimited`, so learning's gate accepts
  progress past the stop at once, and the reader's next meter read lifts the limit without a restart. A full refund of the paying payment, or a lost dispute, ends the
  plan now (never before it started) and moves plans queued after it earlier. Store events are applied once, in order of their own time.
- **Review round 2 (PR #13).** An order is paid by one payment: a proof of another payment of an order already `paid`
  or `refunded` answers `already` and is never captured (L1). A refund moves only the web plans that follow on from
  the refunded one without a gap (each starting where the one before ended), and never into the period of an open
  store or support plan that covers the time cut (the chain starts no earlier than its end) (L4); each plan moved, and
  the refunded one, takes the day of its new end as `anchor_day`. A new web plan keeps the tail's `anchor_day` only
  while the tail ends on it (clamped to the month); otherwise it anchors on the tail's end day, so it is always one
  whole period (M1: A 1 Jan–1 Feb, B 1 Feb–1 Mar, A refunded 20 Jan → B 20 Jan–17 Feb → C 17 Feb–17 Mar). Only
  `TRANSFER` moves a store plan between doctors: a store event never rewrites `doctor_id`, and a transfer sets the
  plan's `last_event_at` to the transfer's time, so an older event for the old doctor is `stale` (L3). Logged:
  `PAYMENT_ALREADY_SETTLED`.
- **Account deletion, what billing erases.** `BillingEraser` (`platform/erasure.ts`) deletes the doctor's reading days
  (`meter_days`) with their credits, beats, offline listening spans and stops, under the meter's per-doctor lock so that a beat arriving
  meanwhile waits instead of failing the erasure. `entitlements`, `checkouts` and `payment_events` are kept, as
  the next bullet says (`identity.md`, "Account deletion").
- **An account that is gone (account deletion, part 1).** An access token is checked without the database and lives 15
  minutes, an order can be paid long after it was opened, and a store goes on charging until the person cancels
  there. So billing asks identity (`DirectoryService.exists`) before it takes money or opens a plan:
  - `POST /v1/billing/checkout` makes no order (401).
  - A payment only **authorised** is never captured by us (the checkout's result and the status check), and the order
    stays as it was. The gateway returns an authorised payment that nobody captures after its own window, so the
    payer's money is held until then. **Before release:** read that window in the Razorpay account, and whether the
    account captures automatically (then every payment arrives captured, and the next rule applies).
  - A payment already **captured** (automatic capture, or the gateway's webhook) marks the order `paid`, because the
    money did arrive, and opens **no** plan; the event's outcome is `erased` and `PAYMENT_FOR_ERASED_DOCTOR` (an
    error) names the order and the payment so that support refunds it. The refund's webhook then finds the order by
    its payment and marks it `refunded`. Another captured payment of an order already paid, for any doctor, is
    `already_other` and `PAYMENT_SECOND_CAPTURE` (an error): a second charge to refund.
  - A store event is applied whoever holds the subscription, also for an id that is no doctor: the row is the record
    of what the store charges, it opens nothing for anybody (nobody can sign in as that id again), and it is what a
    transfer moves. A subscription first written for such an id has the outcome `erased` instead of `granted`, and
    every charge for one (purchase, renewal, product change, uncancellation) is logged (`PAYMENT_FOR_ERASED_DOCTOR`,
    a warning). Whose it is, is the doctor who holds the row (a transfer may have moved it), else the event's.
  - A `TRANSFER` to an id that is no doctor moves nothing (`erased`). From an account that is gone to a living doctor
    it is applied: the person signed up again with the same number, restored their purchases and still pays the store.
    This is why a purchase that arrives after the account ended is still written (PR #71 review M1): refused, the
    transfer would have nothing to move, and the person would pay the store with no plan until the next renewal.
  The check is read before the transaction, outside the plan lock. An account that ends in the instant between the
  check and the write still gets its plan row, which nobody can use (signing up again gives a new id); the check is
  read once more after a grant, so that payment is logged for a refund as well.
  Rows of `payment_events` written before this held the vendor's body. None exists outside a developer's machine
  (staging held 0 rows on 13 Dec 2026, counted before and again at this change's deploy, and there is no production
  yet), so nothing is rewritten.
- **An account that is closing (account deletion, part 2).** While a request to delete the account is open,
  `POST /v1/billing/checkout` answers `ACCOUNT_CLOSING` (409), "This account is set to be deleted. Keep the account to
  buy a plan." (`DirectoryService.closing`, asked after the check that the doctor exists). A payment only
  **authorised** on an order opened before the ask is not captured by us while the request stands
  (`PAYMENT_FOR_CLOSING_ACCOUNT`, a warning); if the doctor keeps the account, the status check captures it then,
  while the gateway still holds it. One the gateway **captured** itself opens its plan as usual: the money came, the
  account still exists and can be kept. A plan already running works until the day. The delete screen says what happens to it before the doctor asks: identity reads the running
  plan through the `ACCOUNT_PLAN` port (`platform/account-plan.ts`, bound to `AccountPlanService`), which answers one
  plan from the paid rows that run now or later (`domain/account-plan.ts`), the one whose money is at stake: a store
  plan that is running and renews wins, since it is the one the person must cancel in the store; else a web plan,
  running or still to start, wins over a grant and over a store plan cancelled in the store, since its time left is
  what the doctor loses (web plans queued one after another are one answer with the last paid-until day); else the
  running plan that lasts longest. A plan still running when the account goes is
  logged by identity (`ERASED_WITH_PLAN`). Time left on a web plan is not refunded (ADR-0019).
- Ports, bound at the composition root (`adapters/payments.provider.ts`): `PAYMENTS` (Razorpay when `RAZORPAY_KEY_ID`
  and `RAZORPAY_KEY_SECRET` are set, placeholders counting as unset; the local dev gateway with `DEV_CHECKOUT=true` and
  `APP_ENV=local`; else null) and `STORE_ENTITLEMENTS` (RevenueCat when `REVENUECAT_WEBHOOK_SECRET` is set; else null and
  the store webhook refuses everything). Logged: `CHECKOUT_CREATED`, `ENTITLEMENT_GRANTED`, `PAYMENT_SIGNATURE_INVALID`,
  `PAYMENT_WEBHOOK`, `PAYMENT_WEBHOOK_REFUSED`, `STORE_WEBHOOK`, `STORE_WEBHOOK_REFUSED`, `STORE_PRODUCT_UNKNOWN`,
  `RAZORPAY_ERROR`, `RAZORPAY_WEBHOOK_UNSET`, `DEV_CHECKOUT_ACTIVE`, `PAYMENT_MISMATCH`, `PAYMENT_CAPTURE_FAILED`, `CHECKOUT_RATE_LIMITED`, `PAYMENT_FOR_ERASED_DOCTOR`, `PAYMENT_SECOND_CAPTURE`, `PAYMENT_FOR_CLOSING_ACCOUNT`.
  `env.ts` refuses to boot with `APP_ENV=production` and a `rzp_test_` key id.

**Admin plan grants (R1-185).** For testing where no gateway is configured (Benson asked 16 Dec 2026 to be
premium on staging), an admin gives an account a plan through the connector (`ops.md`, `grant_plan`). A grant is an
ordinary entitlement with source `grant`: `active`, `paidAhead`, the meter, reading access and "Your plan" read it as a
paid plan, and a web purchase during it queues after it (the queue's tail counts every source). Grants are allowed
where `ADMIN_GRANTS_ENABLED` says so: unset, everywhere but `APP_ENV=production`; `true` or `false` outright. Off, the
grant route answers `GRANTS_OFF` (log `BILLING_GRANT_REFUSED`); ending a grant always works. Logs
`BILLING_GRANT_CREATED` and `BILLING_GRANT_REVOKED` name the doctor by id and the number by its last four digits only.

Decisions (PR 217 review, m2 and m3, 16 Dec 2026):

- **A grant pushes a later web purchase back.** The queue's tail counts every source, so a web plan bought while a
  grant is open starts when the grant ends, up to `GRANT_MAX_DAYS` later; the checkout does not say so. Accepted: grants
  are for testing on staging, and the `grant_plan` card says that a purchase meanwhile starts after the grant ends.
  A support grant in production should be short, or revoked before the doctor buys (revoking moves the purchase up).
- **Grants are off in production by default.** With `APP_ENV=production` they are on only with
  `ADMIN_GRANTS_ENABLED=true`, and the server then logs `BILLING_GRANTS_ON_IN_PRODUCTION` (warn) once at boot. The
  connector's consent page says "off in production unless the server sets ADMIN_GRANTS_ENABLED".

## Clients

The reader (`apps/learner/src/meter/`) loads the topic meter with the note, sends beats (`useReadingMeter`), shows
the neutral pill only in `lastFive` (board "Last 5 free minutes", never amber), and at `limit` shows the note up to the
later of the stop block and the furthest block the server holds as reached (learning's `furthestBlockId`, kept
current from each position save's response: the server's own rule, so nothing shown is refused). Crossing into the
limit it first saves the block on the reading line and waits, so the server holds it. A **402 `METER_LIMIT`** on a
save or an answer is the limit, never a failure to retry: the pick goes back, the meter is read again and the plans
open. The warm-up is hidden when nothing in the note is open. The top bar reads "Back at 4 am" and stays (ADR-0035 §4).
The meter is read again at `resetsAt` and whenever the app or tab comes back to the front, so the reader leaves the
limit after 4 am without a reload. Any touch in the note or the explanation (answers, algorithm steps, tabs) counts
as reading, like a scroll. After the last open block: "You finished this block. Your free
time ends here." and the plans (board "Limit" as a bottom sheet on phones; "Plans, web" as a centred dialog on tablet
and web, the one `Sheet` primitive from `sheetLayoutFor` in the layout seam). **Subscribe (R1-09):** on the web, "Continue with Yearly" asks
the server for a checkout and opens it through the app's checkout port (`apps/learner/src/checkout/`: `gateway.ts`
loads the script URL the server sent, only when it is https on `checkout.razorpay.com`, or confirms through the dev gateway); a success goes to verify, then the meter is
read again (now `unlimited`: the whole note opens, no restart), the plans close and the Subscribed banner shows "You're
on Yearly. Everything is open." with "renews …" for a renewing store plan or "paid until …" for a web plan. Closing the
checkout asks the server about the order: nothing paid is a cancellation (no error); a payment in progress shows "Waiting
for your UPI app to confirm" with "Checking · 0:42", checked every 3 s while the doctor keeps reading; a failure shows
"The payment didn't go through. You weren't charged." with Try again and Use another method. A verify that answers
`pending` (paid, not yet captured) shows the same waiting state. A doctor whose store plan renews is told "Your plan
from the App Store or Google Play already renews. Everything is open." (409 `STORE_PLAN_ACTIVE`). On iPhone and
Android a plan is bought through the store (ADR-0007; `checkout/store/`, RevenueCat behind the app's `StorePurchases`
port). **Store purchase on the plans (R1-160, boards "Store purchase", D-83):** in the apps the prices and the per-month
line are the store's own (the RevenueCat offering's ANNUAL and MONTHLY products, `checkout/storeWords.ts`); plan names
and the "Best value" badge stay the server's, and the web keeps the server's prices. The plans draw at once and only the
prices wait (bones, "Getting prices from the App Store…"), at most 4 s, then "Couldn't reach the App Store" with Try
again and no buy button. Under the button: the pay line, the renewal line at the store's price ("Yearly renews every
year at ₹3,999 until you cancel. Cancel in your App Store subscriptions …"; Google Play words on Android), then Terms of
use · Privacy; the web adds "Bought in the app? Sign in here with the same number and it opens here too." "Restore
purchases" sits beside "Back to Today" / "Not now" in the apps: "Checking the App Store…" (buying waits); found: "Found
your plan. Opening it…" with the running check, while the app reads `GET /v1/billing/entitlement` exactly as after a
purchase (the server, told by RevenueCat's webhook or TRANSFER, is the only authority), then the Subscribed banner;
if the server has not opened it after 30 s, the built "Your store is confirming the purchase" words with Try again
(restore again), buying and Restore work again, and the app keeps checking every 30 s; nothing: "No SkillRx plan on
this Apple ID" (Google account on Android); failed: "Couldn't check the App Store" with Try again; a store plan that
belongs to another SkillRx account: the same compact notice with no Try again, the buy button and pay lines staying
below it (Restore again from the link). A plan moved from another SkillRx number says nothing extra. Restore purchases
is not offered to a doctor with an open plan of any kind (store, web or grant; "Not now" stays). A plan the store does
not sell is left out of the plans in the apps, however late the store's prices arrive. The
per-month line is the store's own per-month string; only without one is it worked out (en-IN, the store's currency,
whole units from 100). In the apps the plans also read `GET /v1/billing/entitlement`: a doctor whose open plan is a web
plan or a grant sees "Yearly · paid until 11 Dec 2027" in place of the store's buy button (the store cannot be refused,
and its plan would start at once over the year already paid; review H1 of R1-160). With no store keys, no store product, or
`storeAvailable: false`, the plans show at the server's prices with no buy button, only a line saying plans can't be
bought in the app yet ("Buying a plan in the app opens soon." at the limit; "Checkout opens soon" is never a button,
R1-179, D-89). **Her own dates lead the plans** when they are opened to browse (R1-301; path.md, `GET /v1/path/finishes`): on warm
paper, what free reading comes to for her, the road from today with her exam's flag, the day free reading ends her notes
and the day more time a day would (30, 45 or 60 minutes; only that page moves). Under it the two plans as rows, one line
of what a plan opens, and the button. Where free reading ends before the exam the page says it is enough, "Stay on free
reading" leads and the plan button is outlined. A plan started here saves the time she chose as her daily time once the
plan is open, never before, and the page says so by the button; a restore changes nothing. While
a payment is on its way the page holds the time sent with it. Her daily time stays as it was when the page she bought
from is gone before a pending payment opens the plan (the app closed, or Your weeks or Plan with Rx left), when web
checking stops after 15 minutes, or when the save fails; she can set it in Change my goal. When her dates cannot be read within 4 s, or
there are none, the plans stand alone as before; the limit sheet never shows them. **Me, "Your plan"** (first of Me's settings, `/me`): "Free · 15 minutes a day · see plans"
(opens the plans), "Yearly · renews 11 Dec 2027 · App Store" or "open until …" once cancelled (opens the store's
subscriptions page on that store's own device; on the web or the other platform it names the store and opens nothing),
"Yearly · paid until 11 Dec 2027" for a web plan (on the web opens the plans to pay early; in the apps, like a grant's
"open until …", it is information only, with no chevron). A plan bought or restored from Me's plans shows the
Subscribed banner and Today reads its meter again. Me reads yourPlan from billing since R1-180: the row is one read
of `GET /v1/billing/entitlement`'s `yourPlan` (the delete screen's own plan answer, naming the store and the queued
paid-until), each time Me opens and again after a purchase or restore on the device; only a doctor with no plan also
reads `GET /v1/plans`, for the free minutes. `GET /v1/account/deletion` is the delete screen's read alone.
**Store listing** (App Store Connect and Play Console, D-83): product names "SkillRx Yearly", "SkillRx Monthly";
descriptions "Unlimited reading on phone, tablet and web, for a year." and "Unlimited reading on phone, tablet and web,
month by month." (the repo keeps no store metadata files; these are entered in the consoles). Today shows "Free reading today · N of 15 min left ·
Plans" (board "Today"), hidden with a plan. At the limit (R1-179, boards "Daily limit", D-89) the sheet leads with "Recall N cards now · free" (filled, with
"Recall never uses your free minutes." and "or read on with a plan" above the plans; `src/meter/LimitRecall.tsx`) when
Today's `recall` has cards still to rate, and the plan button is outlined; with none due the plan button leads where
the store sells; the benefits checklist is left out; "Back to Today" stays the foot link. Recall closes the sheet and
opens recall, which never asks the meter. **The app at the limit** (all from `GET /v1/meter`, state `limit` and
`resetsAt`, `src/meter/limitView.ts`): a part's notes list says it once in a grey panel ("Today’s 15 free minutes are
used. Notes open again at 4 am. Your place is saved." with "Recall N cards · free" and "See plans"), each note row's
chevron becomes a grey clock chip with the reset time on the device's clock, and a tap on a note opens the limit sheet
over the list without loading the note (two columns: the preview's Open becomes "Opens at 4 am. Today’s 15 free minutes
are used." with Recall filled and See plans outlined). Only a note billing meters is held: each Library row of Home
and of a part carries `metered` (R1-186), so the taster, and every note for a doctor with a plan or a grant, always
opens. In the note, the top bar reads "Back at 4 am" under
the note's name, and the stop is a grey block (board ReaderPhoneLimit): "You finished this section", "Free reading is back at 4 am. Your place
is saved.", then Recall 8 cards and See plans. A heading with nothing open under it is not drawn last (`openBlocks`). The list
reads the meter and Today's count together each time it comes into focus and changes once both have answered (its
first frame starts from the last meter any screen read while it still holds, kept in memory per doctor; until then it
shows its loading shapes and a tap waits), so no chip is drawn and then taken away; the callers hand the sheet the count
they already have, so its first frame is final (review H1, H2). The web says "Buying a plan here opens soon.". **Which
notes the Library holds (review M2, closed by R1-186):** a note is held only while the meter says `limit` and its row
says `metered` (never from `metered` alone). The app keeps each row's flag as Home or a part loads, per doctor for the
run (`src/library/limit/meteredNotes.ts`, forgotten at sign-out and on a goal switch); the ways in whose data carry no
flag (Find's hits, Saved) use the flag of a row already loaded for that slug, and a slug no row has named is held: the
app never promises free reading, and the reader still stops server-side. The taster is the exception: `/v1/today`
flags it (`TodayTopic.taster`), the limit screens read Today, and its slug is kept as not metered, so it opens at the
limit from every way in, loaded or not (R1-179 review MED-1). A meter that leaves `unlimited` (a plan or a grant ended)
forgets every flag kept under it but the taster's, so a part not loaded again is held (MED-2). Flags are kept only from
a load still wanted, never from one that lands after sign-out (LOW-1). A plan bought from a Library screen reads the
meter and the rows again; every focus reloads them too (so a grant shows on the next visit). **Known client gap (recorded):** the
server opens more than the Library shows: in every note the part the doctor already reached (`TopicMeter`), while the Library holds a note already read or part-read too, as the boards draw
it (deviation 2, D-89; Benson to confirm). Every way into a note from the Library tab goes through the same gate: a part's
rows, preview and Find, and also Library Home's Continue card, Find (rows, hits, the chapter card, the two-column
preview's Open), the stand pane's notes and the empty view's "today's note", and Saved's "Open in note" (R1-179
follow-up). At the limit the sheet opens at once and the note never loads; a tap made before the meter, Today's count
and the plans read ahead have answered waits for them (at most `LIMIT_HOLD_MS` for the plans). Home lists parts, so it
draws no panel.

## Not here yet

UPI AutoPay renewals (ADR-0005); the "You read N topics and answered N
questions today" line; earning minutes (canon 07: not agreed; only the credit ledger's shape exists); an admin route to
change the configuration.
