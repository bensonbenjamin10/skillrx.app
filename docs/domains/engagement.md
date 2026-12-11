# engagement

Owns the `engagement` Postgres schema: Rx's daily reminder (R1-13) and, later, the buddy's nudges and streak
messages. Spine step 9 → 10: "Rx reminds you at your time", and the reminder opens Today. Engagement decides **what**
to send and **when**; messaging delivers (`docs/domains/messaging.md`). Decision: [ADR-0006](../adr/ADR-0006-reminders-tick-in-process.md).

## Tables

| Table | Columns | Notes |
| --- | --- | --- |
| `engagement.reminders` | `id`, `doctor_id`, `reading_day` (date), `due_at`, `claimed_at`, `status` (`claimed` · `sent` · `failed` · `skipped`), `code`, `push_outcome`, `whatsapp_outcome`, `settled_at` | One row per doctor and reading day on which the reminder came due; unique `(doctor_id, reading_day)`. `doctor_id` is identity's id, no foreign key. Generated migration 0020 (with path's `profiles_reminder_idx (timezone, reminder_time)`). |

No endpoints: the doctor sets the reminder through path (`PUT /v1/path/reminder`).

## The flow

A doctor sets 9 pm on First win (push and/or WhatsApp) → at 9 pm in their zone, if Today still holds something
(the topic, or recall cards), Rx sends "Dr Asha, today: 6 cards (2 min) and Infective endocarditis · 18 min" → a tap
opens Today in the app (push: `data.url = /today`; WhatsApp: `<LEARNER_WEB_URL>/today`). Once per reading day.

## The tick (`RemindersService.tick(now)`)

`ReminderScheduler` calls it every 60 s while `REMINDERS_ENABLED` is on (env; default **off**, so staging and local
send nothing until it is turned on). Each tick runs under the advisory lock (`pg_try_advisory_xact_lock(1301, 1)`): a
replica that does not get it skips the minute. With its own trace id (`reminders-<uuid>`):

1. **Who is due** (`domain/schedule.ts`, pure). Path's `ReminderAudienceService` lists the zones of finished doctors
   with a reminder time and at least one channel on, then the doctors in each zone whose time is one of the zone's
   wall-clock minutes over the last two hours. For each, `dueReminder(now, time, zone)`: the doctor's reading day at
   `now` (contracts `readingDate`, the day turns at 6 am), the reminder's instant that day (a time before 6 am falls
   on the next calendar date: it belongs to the night that ends the reading day; across daylight saving a time the
   clocks skip fires just after the jump, a doubled time the first time), and due when that instant passed less than
   **2 hours** ago. So a missed minute (server down, deploy) is sent late, at most 2 hours, and never after the reading
   day ends.
2. **Not twice.** Doctors whose reading day already has a row are dropped; the rest, earliest first, at most 1000 a
   tick (`REMINDER_BACKLOG` when more), in chunks of 100.
3. **Claim before any vendor.** `insert … on conflict (doctor_id, reading_day) do nothing returning id`: only the call
   that made the row goes on. Two replicas, two ticks or a restart cannot send twice. A row left `claimed` (the process
   died mid-send) is never retried.
4. **Something to do?** The doctor's real Today (path's `TodayService.today(doctorId, now)`): its topic when `status`
   is `ready`, and recall cards still to rate (`recall.cards`). Neither: `skipped NOTHING_TO_DO`, nothing sent.
5. **Send on the chosen channels.** Push only when the doctor chose it (and messaging finds a device); WhatsApp only
   when chosen (to the doctor's phone from identity's `DirectoryService.contactOf`). Reminder off (path clears the time
   and channels) means the doctor is never listed.
6. **Record the outcome** (`domain/outcome.ts`): `sent REMINDER_SENT` when any channel took it; `skipped NO_CHANNEL` when
   no chosen channel could be tried (`NO_DEVICE`, `WHATSAPP_NOT_CONFIGURED`, `NO_PHONE`); else `failed REMINDER_FAILED`;
   each channel's own code beside it. Logged per doctor with that code and the tick's trace id.

## The words (`domain/message.ts`, the one place)

Short, kind, no guilt, only what Today holds:

- Push: title "Your time with Rx", body "Dr Asha, today: 6 cards (2 min) and Infective endocarditis · 18 min" (no
  name: "Today: …"; cards alone: "1 card (1 min)"; topic alone: "Infective endocarditis · 18 min").
- WhatsApp: the approved template (messaging.md) with `{{1}}` "Dr Asha" (or "Doctor"), `{{2}}` the same line, `{{3}}`
  the web link to Today.

## Invariants

- One reminder per doctor per reading day, whatever the number of processes (unique claim).
- Nothing is sent to a doctor with nothing left today, with the reminder off, or on a channel they did not choose.
- Never more than 2 hours late, never into the next reading day.
- Engagement reads no other context's tables: path (audience, Today), identity (name, phone) and messaging (delivery)
  through their exported services.
