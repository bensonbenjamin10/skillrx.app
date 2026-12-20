# engagement

Owns the `engagement` Postgres schema: Rx's daily reminder (R1-13) and the nudges around it (R1-211 to R1-214, the
lean plan Benson approved 17 Dec 2026: project files `skillrx/engagement/plan.md`). Spine step 9 → 10: "Rx reminds you at your time", and the reminder opens Today. Engagement decides **what**
to send and **when**; messaging delivers (`docs/domains/messaging.md`). Decision: [ADR-0006](../adr/ADR-0006-reminders-tick-in-process.md).

## Tables

| Table | Columns | Notes |
| --- | --- | --- |
| `engagement.reminders` | `id`, `doctor_id`, `reading_day` (date), `due_at`, `claimed_at`, `status` (`claimed` · `sending` · `sent` · `failed` · `skipped`), `code`, `push_outcome`, `whatsapp_outcome`, `settled_at`, `kind` (`reminder` · `comeback` · `win`), `opened_at`, `studied_at`, `push_receipt`, `whatsapp_receipt` | One row per doctor and reading day on which a nudge came due; unique `(doctor_id, reading_day)`, which is also the "one message a day" rule across kinds. The row's `id` is the **message id** every link carries; `opened_at` is the first open from it; `studied_at` her first study seen within 6 hours after it (stamped by the tick). `doctor_id` is identity's id, no foreign key. Generated migration 0020 (with path's `profiles_reminder_idx (timezone, reminder_time)`); 0021 adds `sending` and path's `profiles.reminder_set_at`; 0061 adds `kind`, `opened_at`, `studied_at` and `reminders_settled_idx` (and learning's `recall_answers_doctor_at_idx` for the last-study lookup); 0062 adds `push_receipt` and `whatsapp_receipt` (with messaging's `deliveries`). |
| `engagement.nudge_settings` | `doctor_id` (PK), `paused_until`, `comeback`, `wins`, `last_open_at`, `reminder_off_at`, `comeback_off_at`, `wins_off_at`, `whatsapp_stopped_at`, `updated_at` | One row per doctor, made on the first write (R1-211, migration 0061; the four `_at` stamps R1-212, migration 0063). No row: not paused, every nudge on, never seen opening the app. `comeback` and `wins` are read from R1-213. An `_off_at` is when she switched that kind off in Me → Notifications, cleared when she turns it back on; `whatsapp_stopped_at` is her STOP (a reply, or Twilio refusing a reminder with 21610), cleared only by START. |

| `engagement.waitlist` | `id`, `phone_key`, `phone_sealed`, `specialty_id`, `consent_version` (date), `created_at`, `notified_at` | The website's "Tell me when it opens" list (ADR-0022). One row per number and specialty; unique `(phone_key, specialty_id)`. Not a doctor's row. Generated migration 0043. |
| `engagement.waitlist_counts` | `day` (date), `kind` (`address` · `all` · `leave`), `key`, `count` | The list's requests per India day: joins per address (a hash keyed by JWT_SECRET and the day) and in all, leaves per address. Primary key `(day, kind, key)`. Migration 0043. |

The reminder's time and channels are set through path (`PUT /v1/path/reminder`). Engagement's own routes are the
app's open (below, "Nudges") and the admin report; the waitlist's two routes are at the end.

## The flow

A doctor sets 9 pm on First win (push and/or WhatsApp) → at 9 pm in their zone, if Today still holds something
(the topic, or recall cards), Rx sends "Dr Asha, today: 6 cards (2 min) and Infective endocarditis · 18 min" → a tap
opens Today in the app (push: `data.url = /today`, `data.m` = the message id; WhatsApp: `<LEARNER_WEB_URL>/today?m=<id>`),
and the app tells the server which message opened it. Once per reading day.

## The tick (`RemindersService.tick(now)`)

`ReminderScheduler` calls it every 60 s while `REMINDERS_ENABLED` is on (env; default **off**, so staging and local
send nothing until it is turned on). Each tick runs under the advisory lock (`pg_try_advisory_xact_lock(1301, 1)`): a
replica that does not get it skips the minute. With its own trace id (`reminders-<uuid>`):

1. **Who is due** (`domain/schedule.ts`, pure). Path's `ReminderAudienceService` lists the zones of finished doctors
   with a reminder time and at least one channel on, then the doctors in each zone whose time is one of the zone's
   wall-clock minutes over the last two hours, plus any minutes the clocks jumped over in that window (the
   spring-forward hour, so a 02:30 reminder on that night is found at all). The rule (`dueTimes` / `planDue`) runs
   once per zone and distinct time, never per doctor (thousands share 21:00; Intl formatters are made once per zone):
   the zone's reading day at `now` (contracts `readingDate`, the day turns at 4 am), the reminder's instant that day
   (a time before 4 am falls on the next calendar date: it belongs to the night that ends the reading day; across
   daylight saving a time the clocks skip is read on the old offset, so New York's 02:30 on the spring-forward night
   fires at 03:30 EDT, and a doubled time fires the first time), and due when that instant passed less than **2
   hours** ago. KNOWN LIMIT (review of PR 83, L2): where the clocks jump from 3:00 to 4:00 (Athens, Helsinki, Kyiv),
   the skipped hour ends at the day's turn, so a reminder set for 3:00 to 3:59 falls after its reading day's end
   and is not sent on that one night a year. So a missed minute (server down, deploy) is sent late, at most 2 hours, and never after the reading day
   ends. **A time set after it had passed today waits for tomorrow:** a due instant earlier than path's
   `reminder_set_at` (written when the time is set, or the zone changes) is not sent, so setting 9 pm at 9:05 pm never
   fires within the minute.
1b. **Not inside a pause** (R1-211). A doctor whose `paused_until` is after the reminder's due instant is dropped
   before anything is claimed (`NudgeGate.unpaused`), like a closing account, so Resume inside the late window still
   sends that day's reminder.
2. **Not twice.** Doctors whose reading day already has a row are dropped (looked up per reading day in chunks of 5000
   ids, under any bind-parameter limit); the rest, earliest first, at most **3000 a tick**, in chunks of 100. No chunk
   starts after 45 s into the tick (`TICK_BUDGET_MS`) or once the process is shutting down. Anything left is logged as
   `REMINDER_BACKLOG` at **error** level with the counts (`due`, `attempted`, `left`, `elapsedMs`) and waits for the next
   minute, inside the 2-hour window. Expect a cluster at the picker's quick picks (most doctors at 21:00 India): see
   ADR-0006 for the throughput reasoning.
3. **Claim before any vendor.** One statement per chunk: `insert … on conflict (doctor_id, reading_day) do update set
   claimed_at = now where status = 'claimed' and claimed_at < now − 5 min returning id`. Only the rows it made (or took
   over) go on. Two replicas, two ticks or a restart cannot send twice. Just before the first vendor call the chunk's
   rows move to **`sending`** (`where status = 'claimed' and claimed_at = <this tick's claim>`, the claim's fence; a row
   another tick took over is not sent). So a crash leaves either `claimed` (never reached a vendor: a later tick inside
   the late window claims it again once it is 5 minutes stale) or `sending` (a vendor may have it: never retried, a
   missed reminder beats a doubled one).
3b. **Days away; not after 7** (R1-211, lean plan rule 4; R1-213; `domain/away.ts`, `NudgeGate.awayDays`). The chunk's
   nudge settings are read once (`NudgeGate.settingsOf`; a failure fails the tick, so a STOP is never guessed). For the
   claimed rows, the moment each doctor was last seen is the latest of her last app open (`nudge_settings.last_open_at`),
   when she set the reminder (path's `reminder_set_at`) and, only for a doctor not seen in the app for 3 days, her last
   study (learning's
   `StudyActivityService.lastActive`: a position save, a finish, listening, an active lesson's step, an answer or a
   recall card rated). Her days away are the reading days after that one, today included, not
   counting days she set off (path's `DaysOffService`, read only when the plain count reaches 3); counted only from 3,
   the first day a rule looks at. Her reading day counts, so "day 3" can come about two days after she was last seen,
   by her reminder time. More than 7:
   `skipped AWAY`, nothing sent. Opening the app (or studying) ends it: the next reminder goes. Never seen at all is not
   away. A failure in this check is logged (`NUDGE_AWAY_FAILED`) and nobody is treated as away: the tick goes on.
4. **Something to do, or a win?** The doctor's real Today and the win of the day before her reading day (path's
   `TodayService.forNudge(doctorId, readingDay, now)`, one plan laid over one read of her whole book): its topic when
   `status` is `ready`, and recall cards still to rate (`recall.cards`). A day the doctor set off (Your weeks,
   ADR-0018: Today's `day.minutes` is 0) has nothing asked, even with cards waiting. Then the day's one nudge
   (`domain/nudge.ts` `nudgeOf`, below): the reminder, the comeback push or a win alone. None: `skipped
   NOTHING_TO_DO`, nothing sent. The row's `kind` is written as it moves to `sending` (one transaction).
5. **Send on the chosen channels.** Push only when the doctor chose it (and messaging finds a device); WhatsApp only
   for the daily reminder, when chosen and not stopped (to the doctor's phone from identity's
   `DirectoryService.contactOf`). Reminder off (path clears the time and channels) means the doctor is never listed.
6. **Record the outcome** (`domain/outcome.ts`): `sent REMINDER_SENT` when any channel took it; `skipped NO_CHANNEL` when
   no chosen channel could be tried (`NO_DEVICE`, `WHATSAPP_NOT_CONFIGURED`, `NO_PHONE`); else `failed REMINDER_FAILED`;
   each channel's own code beside it. Logged per doctor with that code and the tick's trace id.

### The lock and deploys

The tick's lock transaction sets `statement_timeout = 20s` and `idle_in_transaction_session_timeout = 300s` (`SET
LOCAL`): its connection is idle while the tick works on other pool connections, so the idle limit sits above the
longest tick, and a process that hangs holding the lock loses it to Postgres within five minutes. On shutdown the
scheduler clears its timers, tells a running tick to start no new chunk, and waits for it. **Owner / deploy setting:**
Railway's `RAILWAY_DEPLOYMENT_DRAINING_SECONDS` (about 30) gives that tick time to finish before the old container is
killed; it is not set from code.

### One reading day

Reminders, recall, the meter and Today's plan all count days by the **reading day**, which turns at **4 am** in the
doctor's zone (contracts `readingDate`, `DAY_START_HOUR`; the plan since R1-44; 4 am since 13 Dec 2026, D-56, 6 am before): a 23:30 reminder, the recall cards still due at 1 am
and the topics Today lays all belong to the evening before. The reminder reads Today at the moment it is sent, so its
words always match what Today shows.

## The words (`domain/message.ts`, the one place)

Short, kind, no guilt, only what Today holds:

- Push: title "Your time with Rx", body "Dr Asha, today: 6 cards (2 min) and Infective endocarditis · 18 min" (no
  name: "Today: …"; cards alone: "1 card (1 min)"; topic alone: "Infective endocarditis · 18 min").
- WhatsApp: the approved template (messaging.md) with `{{1}}` "Dr Asha" (or "Doctor"), `{{2}}` the same line, `{{3}}`
  the web link to Today.

## Nudges (R1-211)

**The rules** (lean plan): at most one message a reading day across every kind (the unique row); nothing inside a pause
(payment and account messages are not nudges and are not paused); the daily reminder stops after 7 days away until
she opens the app; every message opens one thing in one tap and carries its id; nothing for a closing account. Quiet
hours (10:30 pm to 7:00 am, her own reminder time exempt) never hold anything back: comeback and wins go at her own
reminder time too (R1-213, below). The pause and the comeback and wins switches are set from Me → Notifications
(R1-212).

**Comeback and wins (R1-213, D-97 "Comeback replaces, win joins")**, decided per day by `domain/nudge.ts` `nudgeOf`,
one message a day still. Both need a phone that push reaches (messaging's `reachableByPush`, one read per chunk):
without one the daily reminder goes as usual, on WhatsApp too when she chose it (PR 232 review M1).

- **Comeback**: on her reading day 3 or 7 away (step 3b), with comeback on, the comeback push goes **instead of** the
  reminder, never on WhatsApp: "Pick up where you are" / "One 14-minute note is ready: Diabetic ketoacidosis." (or
  "…, and 6 cards to recall.", or "6 cards to recall, about 2 min."). It claims nothing about the plan: Today may
  still say she is behind it (review M2; the plan's mockup said "nothing has piled up"). Nothing to do that day:
  nothing goes. Comeback off: the reminder as usual. Past day 7: `AWAY`, nothing until she opens the app. Row `kind`
  `comeback`.
- **Wins**: the win of the reading day before hers, read by path (`domain/wins.ts` `winOf`): a part of her book read
  whole, as the Library counts it (every chapter of the part has a note, its own or one covering it, and she finished
  all of them, the last that day; a part with a chapter still on the way is never done, review H1), before a 7-day or
  30-day streak reached that day (Today's streak rule). With wins on, it is a line at the head of the reminder push's
  body: "Part 2 done: Infectious diseases. Dr Asha, today: …" or "A 7-day streak. Dr Asha, today: …" (row `kind`
  `reminder`, so the report's `win` counts only wins that went alone); WhatsApp keeps the reminder alone. With nothing
  to do today, the win goes alone as a push: "Part 2 done: Infectious diseases" / "You read all 18 notes in it. Next:
  Acute kidney injury." (row `kind` `win`). Said the next day at her reminder time (one message a day; a part finished
  after the reminder still counts). A win on a day nothing could go (paused, away) is not kept for later.
- **Rx's line (R1-214, ADR-0030; `domain/line.ts`, `service/rx-lines.service.ts`)**: the reminder's and the
  comeback's push body may carry a line in Rx's voice. The model writes up to 8 templates per kind of day (24 shapes:
  reminder or comeback, with or without a name, topic, cards, streak; never a doctor's values), once a UTC day per
  process, in the background (`warm` at each tick, never awaited). The checker keeps a template only if every word is
  on the `WORDS` allowlist, it names each of the shape's facts exactly once and nothing else, and it fits 110
  characters; the server fills every fact. `NUDGE_AI_LINES`: `shadow` (default) writes and logs templates
  (`NUDGE_LINE_TEMPLATE` with words and id) and sends the fixed words; `on` sends lines; `off` asks nothing. Any gap
  (not written yet, failed, nothing kept, too long for the push) gives the fixed words. Each send logs `line` = the
  template id or `fixed`. A streak win in front means the line leaves the streak out.
- Both go only to a doctor with the daily reminder set (its time is when they go); with the reminder off, path keeps
  no time and nothing goes.

| Route | Who | Body / query | Answer |
| --- | --- | --- | --- |
| `POST /v1/engagement/opens` | doctor | `{message?: uuid}` | 204. Records `last_open_at` (never moved back), and marks `opened_at` on that message the first time, only when it is hers and is `sending` or `sent` (its link is out from `sending`); any other id changes nothing and answers the same. The app calls it on each signed-in start and return to the foreground (at most every 10 minutes), on a push tap with `data.m`, and on the web with the link's `?m=` (then taken off the address) |
| `GET /v1/engagement/notifications` | doctor | | Me → Notifications (R1-212): `{reminder: {time, timezone, push, whatsapp} \| null, comeback, wins, pausedUntil: iso \| null, whatsappStopped}`. The reminder is path's (`ReminderSettingsService`); a pause that has ended reads as null |
| `PUT /v1/engagement/notifications` | doctor | `{reminder?: Reminder \| {off: true}, comeback?, wins?}` (strict) | One save of the screen; answers as GET. The reminder is set through path (a finished profile only, as `PUT /v1/path/reminder`). Switching a kind off stamps its `_off_at`, on clears it. After a STOP, a save that asks for WhatsApp keeps it off (`whatsappStopped` stays true): only her START reply brings it back. Logged `NUDGE_SETTINGS_SAVED` |
| `POST /v1/engagement/pause` | doctor | `{for: 'day' \| 'week'}` | 200, as GET. `paused_until` = her reminder time, the first one at least 24 hours or 7 days from now (that reminder is the first to come again: the gate lets a reminder due at the pause's end through); with no reminder, 24 hours or 7 days on, rounded up to the hour in her zone (`domain/pause.ts`, design pass P1; `NUDGE_PAUSED` with `until`). A save that moves her reminder while paused moves the end to the new time on the day it was to end; a zone change from the profile does not (review M1, recorded) |
| `DELETE /v1/engagement/pause` | doctor | | 200, as GET. Resume now (`NUDGE_RESUMED`) |
| `GET /v1/admin/engagement/nudges` | admin | `?days=` 1 to 90 (7) | Counted in the database over the whole window, per kind (`reminder`, `comeback`, `win`): `sent`, `byPush`, `byWhatsapp`, `pushDelivered` (Expo passed it to Apple or Google), `whatsappDelivered` (WhatsApp delivered it to her number), `opened`, `studiedWithin6h`, `recent` (sent under 6 hours ago, still counting), `failed`, `skipped` by code (a skipped day is a row too: `NOTHING_TO_DO`, `AWAY`, `NO_CHANNEL`; a paused day leaves no row and is not counted), `switchedOff` (doctors who switched that kind off in the window and are still off); top-level `whatsappStopped` (STOP replies in the window, not undone); `from`, `to`. The connector's `nudge_report` |

**How we know it works.** "Studied within 6 hours": at the end of every tick, `StudiedStamps.sweep` takes the sent
messages whose 6 hours are still open and unstamped (oldest first, at most 5,000) and stamps `studied_at` with the
doctor's latest study moment when it falls in `[sent, sent + 6 h)`. Read while the window is open, so a later read of
the same note (which overwrites its saved place) cannot hide it. A failure is logged (`NUDGE_STUDIED_FAILED`) and tried
again the next minute.

**Receipts (part 2).** Then `ReceiptStamps.sweep` asks messaging to read Expo's receipts (`DeliveryReceiptsService.sweep`,
at most every 5 minutes) and takes the settled deliveries not yet handed back (at most 2,000 a tick): each stamps
`push_receipt` or `whatsapp_receipt` on the message its `ref` names. `DELIVERED` wins over a failure (one of her phones
got it); otherwise the first failure heard stays. `NO_RECEIPT` is no answer in time (Expo 24 hours, WhatsApp 3 days).
Stamping is idempotent, so a hand-back that comes twice changes nothing. A failure is logged (`NUDGE_RECEIPTS_FAILED`):
the stamping is tried again the next minute, the read of Expo's receipts after 5. Code: `domain/away.ts`, `domain/report.ts`,
`service/receipt-stamps.service.ts`,
`service/nudge-gate.service.ts`, `service/opens.service.ts`, `service/nudge-report.service.ts`, `service/studied.service.ts`,
`repository/nudge-settings*.ts`, `repository/message-log*.ts`.

**STOP and START (R1-212).** A doctor who replies STOP (or STOPALL, UNSUBSCRIBE, CANCEL, END, QUIT, "Stop
promotions") to the WhatsApp reminder gets no more WhatsApp reminders: messaging's signed inbound webhook calls the
`WhatsAppReplies` port (`platform/whatsapp-replies.ts`), bound at the composition root to `WhatsAppRepliesService`,
which stamps `whatsapp_stopped_at` first, then turns path's `reminder_whatsapp` off (`NUDGE_WHATSAPP_STOPPED`). The
mark is the authority: while it stands the tick sends no WhatsApp reminder (`NudgeGate.settingsOf`), whatever
path's channel says (the old `PUT /v1/path/reminder` knows nothing of it), and Me → Notifications keeps WhatsApp off.
Only START (or UNSTOP) clears it, turning WhatsApp back on if a reminder is set (`NUDGE_WHATSAPP_STARTED`); Twilio
holds her opt-out until START too. A reminder Twilio refuses as opted out (21610, at send or in its status) is marked
the same way (`NUDGE_WHATSAPP_OPTED_OUT`), so an opt-out we never heard stops the next day's try. The push reminder is
untouched. A number with no account is ignored (`NUDGE_WHATSAPP_REPLY_UNKNOWN`). The app's way back is "Reply START"
(a link to the sender), not a switch. Not done (review L3, L5): no dedupe by `MessageSid` (STOP and START are
idempotent; a reordered pair keeps the later one Twilio delivered), and an upsert racing the account erasure on the
day it runs can leave a `nudge_settings` row for an erased id (no data about her in it). The app turns the reminder off
through this route, so `reminder_off_at` is stamped; the old path route does not stamp it. Code: `service/notifications.service.ts`, `service/whatsapp-replies.service.ts`,
`http/notifications.controller.ts`.

In the app (R1-212, `apps/learner/src/notifications/`, route `/notifications`; `/reminder` redirects there): one Save
sends the form; Pause and Resume act at once and a toast says until when. Push is asked for only at Save with app
notifications on; a device that cannot push (the web) sends her saved push choice back, so a save from a laptop never
turns her phone's reminder off. The STOP row is locked with "Reply START" as the way back. When no channel is left the
lede and a line under the channels say Rx can't reach her. Leaving with changes unsaved asks "Save your changes?".

## Invariants

- **Account deletion.** A doctor with an open request to delete the account gets no reminder: after step 1 the tick
  asks identity which of the due doctors have one (`DirectoryService.closingAmong`, one read per 5000 doctors) and drops
  them **before** step 2, so nothing is claimed and no row is written for them. Keep my account brings the reminders
  back from the next tick. `EngagementEraser` (`platform/erasure.ts`) deletes the doctor's `reminders` and
  `nudge_settings` rows on the day; engagement keeps nothing (`identity.md`, "Account deletion").

- One reminder per doctor per reading day, whatever the number of processes (unique claim; `sending` is never
  retried, a stale `claimed` row is taken over only before any vendor call).
- Nothing is sent to a doctor with nothing left today, with the reminder off, or on a channel they did not choose.
- Never more than 2 hours late, never into the next reading day.
- Engagement reads no other context's tables: path (audience, Today, days off), learning (study moments), identity
  (name, phone) and messaging (delivery) through their exported services.

## The website's waitlist (ADR-0022)

"Tell me when it opens", for a specialty whose notes are not live. A visitor on the public website (no account) types
an Indian mobile and ticks one line ("Send me one WhatsApp message when it opens"); the website's server sends it.

| Route | Body | Answer |
| --- | --- | --- |
| `POST /v1/public/waitlist` | `{phone, specialtyId, consent: true, consentVersion, ip}` | `{state: 'listed'}`, whether new or already listed (joining again renews the row) |
| `POST /v1/public/waitlist/leave` | `{phone, ip}` | `{state: 'left'}`, whether or not it was listed |

- **Who may call.** Only the website's server, with `x-website-key` (`platform/website-key.guard.ts`, the demo's own
  guard). Off (503 DEPENDENCY_UNAVAILABLE) unless `WAITLIST_ENABLED=true` and `WAITLIST_KEY` is set; env refuses to
  boot with the first and not the second. Never cached.
- **What is kept.** The number's keyed hash (HMAC-SHA-256) and the number encrypted (AES-256-GCM), both under keys
  derived from `WAITLIST_KEY` (`PhoneSealer` port, `adapters/crypto/aes-gcm-phone-sealer.ts`; the seal is bound to the
  hash); the specialty; the consent wording's date; when.
  No address, cookie or visitor id. Logs carry the specialty and row counts, never a number. A changed `WAITLIST_KEY`
  finds nothing under the old hashes: leaving, and account deletion's `forgetPhone`, then miss the old rows, so re-key
  them when the key changes (or the 18-month purge takes them).
- **Shares of an India day.** 10 joins per address (IPv4, or IPv6 /48) and `WAITLIST_PER_DAY` (1,000) joins in all,
  counted exactly in one transaction (as the demo's counts); 30 leaves per address, a share of their own. No address,
  nothing kept. Over a share: 429 RATE_LIMITED with `retryAfterSeconds` to the India midnight and `cap` (`visitor`:
  the address's, `shared`: the day's). The log warns at four fifths of the day's joins (`WAITLIST_FILLING`).
- **Keeping.** An hourly clock (`WAITLIST_PURGE_ENABLED`, on) deletes counts of days gone by, rows listed 548 days
  ago, and rows whose message went 7 days ago. Account deletion takes the doctor's number off every list as the erasure
  begins (`WaitlistService.forgetPhone`, bound as `PHONE_ERASERS`; `identity.md`, "Account deletion"), whether or not
  the list is switched on; a number listed again afterwards is a new request and stays.
- **Not built yet.** The opening message: when a specialty opens, one WhatsApp message per listed number through
  messaging's port with an approved template, then `notified_at`. Code: `http/waitlist.controller.ts`,
  `service/waitlist.service.ts`, `service/waitlist.scheduler.ts`, `repository/waitlist*.ts`, `domain/waitlist.ts`.
