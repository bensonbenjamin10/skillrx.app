# billing

Owns the `billing` Postgres schema: plans, the reading meter and its allowance ledger, and entitlements. Spine step 12
(meter and limit) from R1-08; step 13 (subscribe) writes entitlements in R1-09. The server is the only authority on the
meter and on access: the app shows what it is told.

## Configuration (data, not constants)

`services/core/src/modules/billing/service/config.ts` (zod-checked, changed by a commit):

| Key | Value | Notes |
| --- | --- | --- |
| `meter.freeMinutesPerDay` | 15 | Benson, 11 Dec 2026. Env `FREE_READING_MINUTES` overrides it without a code change. |
| `meter.lastMinutes` | 5 | `lastFive` starts at this many minutes left (canon 07: the meter shows in the reader only then). |
| `meter.dayStartsAtHour` | 6 | A reading day runs 6 am to 6 am in the doctor's zone (board "Limit": "free time comes back tomorrow at 6 am"). |
| `plans` | Yearly ₹3,999 (recommended, "Best value"), Monthly ₹499 | Placeholder prices until the store products exist (R1-09). |
| `checkoutAvailable` | false | Until R1-09; the app shows "Checkout opens soon". |

Each day's allowance is written to the credit ledger when the day opens, so a change applies from each doctor's next
day and never rewrites a day already counted.

## Tables

Generated migration `0011`. `doctor_id` is identity's id and `topic_slug` content's slug, carried without foreign keys.

| Table | Columns | Notes |
| --- | --- | --- |
| `billing.meter_days` | `id`, `doctor_id`, `local_date`, `timezone`, `starts_at`, `ends_at`, `used_seconds`, `last_beat_at`, `created_at` | One reading day per doctor; unique (`doctor_id`, `starts_at`). `last_beat_at` is the counting cursor. |
| `billing.meter_credits` | `id`, `day_id` → `meter_days`, `doctor_id`, `source`, `seconds`, `created_at` | The allowance ledger. Allowance = sum of the day's credits. Source `free_daily` only (one per day, partial unique index); a future rule adds a source, never a rewrite. |
| `billing.meter_beats` | `id` (the app's uuid), `doctor_id`, `day_id`, `topic_slug`, `block_id`, `claimed_seconds`, `counted_seconds`, `received_at` | Every counted (or limit-time) beat, once per id. Taster and plan beats are not stored, nor the time charged by a position save or an answer (it moves the day's `used_seconds` and cursor only). |
| `billing.meter_stops` | (`day_id`, `topic_slug`) pk, `doctor_id`, `block_id`, `block_index`, `created_at` | Where free time ran out in a topic on a day. |
| `billing.entitlements` | `id`, `doctor_id`, `plan`, `status` (`active` · `cancelled` · `expired` · `refunded`), `period_end`, `source` (`store` · `web` · `grant`), `created_at`, `updated_at` | Unlimited reading while `status = 'active'` and `period_end > now`. Nothing in the product writes it yet (R1-09). |

## Endpoints

| Route | Auth | Does |
| --- | --- | --- |
| `GET /v1/meter` | bearer | `{ meter: { state, allowanceSeconds, usedSeconds, remainingSeconds, lastMinutesSeconds, resetsAt, timezone } }`. A day not yet opened reads as unused. `state`: `free` · `lastFive` · `limit` · `unlimited`. |
| `GET /v1/meter/topics/:slug` | bearer | The same plus `topicSlug` and `stopBlockId`, and `state: 'exempt'` for the taster. 404 for a topic that is not live. |
| `POST /v1/meter/consume` `{beatId, topicSlug, blockId, seconds ≤ 60}` | bearer | One beat of active reading (below). Returns the topic meter after it. 404 unknown topic; 400 a block not in the live note; 409 a beat id another doctor used. |
| `GET /v1/plans` | bearer | `{ plans: [{ id, name, period, priceInr, perMonthInr, perDayInr, recommended, note }], benefits, checkoutAvailable, freeMinutesPerDay }`. |

**Beats, and progress the server charges itself.** The position save is learning's (last write wins, debounced,
sent on scroll); reading time is billing's and must be counted whether or not the doctor scrolls past a block. The
reader sends a beat about every 30 s of *active* reading (the note in front of the doctor, moved in the last two
minutes). Canon 01's `consume(doctorId, meterKey, amount, refId)` is this call: the meter key is reading time, the
amount the beat's seconds, the ref the beat id. **The beat is not trusted to arrive** (review round 1, H1): every
position save and every new answer in a metered topic is charged too, through the same `clampBeat` against the same
cursor under the same lock (`MeterService.chargeProgress`, claimed as a full beat, so it counts the real time since
the cursor, at most 60 s). Whichever arrives first takes the time; the other only fills the gap, so nothing is
counted twice, and a client that blocks `/v1/meter/consume` still reaches the limit as it saves its place or answers.

## Invariants

- **Counted once, never faster than the clock.** A beat id already recorded changes nothing. A beat counts at most
  60 s and never more than the real time since the doctor's counting cursor (the end of what was last counted, or a
  minute ago if older); the cursor moves by exactly what was counted (`domain/meter.ts` `clampBeat`). All of a
  doctor's beats run under one advisory lock (namespace 1101), so two devices or parallel requests cannot double
  count. The day's usage never passes its allowance.
- **Counted from the day's start.** A day's first charge counts from no earlier than the day's `starts_at` (a beat at
  6:00:20 counts 20 s, not a minute).
- **Reading days in the doctor's zone, at least 20 h long.** The zone is path's (`DoctorZoneService`, India when the
  device never sent one). A day is fixed when it opens (`starts_at`, `ends_at`); a new one starts no earlier than the
  last one ended, and ends at the start hour in the (new) zone but **at least 20 h after it starts**, running on to
  the following 6 am when the next one is closer (`domain/day.ts` `nextDay`, `MIN_DAY_HOURS`). So day starts are at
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
- Two ports, owned by neither context (`services/core/src/platform/reading.ts`), bound in `app.module.ts`:
  `READING_GATE` (learning asks before it records progress; billing's `ReadingAccessService` charges and answers,
  telling learning whether the doctor is metered) and `READING_PLACES` (billing asks learning's `ReadingPlaceService`
  for the furthest block reached, to cap a beat's stop). Neither context imports the other; billing reads path's core
  module (zone, taster) and content's `AnswerKeyService` (block order).
- Logged: `METER_LIMIT_REACHED` (a beat used up the day), `METER_LIMIT` (a refusal), `METER_BEAT_ID_REUSED`.

## Clients

The reader (`apps/learner/src/meter/`) loads the topic meter with the note, sends beats (`useReadingMeter`), shows
the neutral pill only in `lastFive` (board "Last 5 free minutes", never amber), and at `limit` shows the note up to the
later of the stop block and the furthest block the server holds as reached (learning's `furthestBlockId`, kept
current from each position save's response: the server's own rule, so nothing shown is refused). Crossing into the
limit it first saves the block on the reading line and waits, so the server holds it. A **402 `METER_LIMIT`** on a
save or an answer is the limit, never a failure to retry: the pick goes back, the meter is read again and the plans
open. The warm-up is hidden when nothing in the note is open. The top bar reads "0 min free left" (board "Limit").
The meter is read again at `resetsAt` and whenever the app or tab comes back to the front, so the reader leaves the
limit after 6 am without a reload. Any touch in the note or the explanation (answers, algorithm steps, tabs) counts
as reading, like a scroll. After the last open block: "You finished this block. Your free
time ends here." and the plans (board "Limit" as a bottom sheet on phones; "Plans, web" as a centred dialog on tablet
and web, from `dialogLayoutFor` in the layout seam). Checkout is R1-09: the main button reads "Checkout opens soon"
and is disabled, with a line saying plans can't be bought yet. Today shows "Free reading today · N of 15 min left ·
Plans" (board "Today"), hidden with a plan.

## Not here yet

Store purchase, restore and the entitlement webhook (R1-09, `StorePort` / RevenueCat); web checkout (D-20); the "Do
your due cards now · free" action on the limit sheet (cards and recall exist since R1-07, server side, and are never metered: `/v1/recall/*` never asks the meter; the action waits for the Recall screens); the "You read N topics and answered N
questions today" line; earning minutes (canon 07: not agreed; only the credit ledger's shape exists); an admin route to
change the configuration.
