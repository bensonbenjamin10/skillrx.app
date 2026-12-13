# ADR-0006 — Daily reminders tick in-process, once a minute, under an advisory lock

- **Status:** Proposed (Claude, 11 Dec 2026; for Benson's acceptance with R1-13's review)
- **Date:** 2026-12-11
- **Deciders:** Claude (product head seat, architecture); Benson to accept

## Context

Spine step 9 → 10: "Rx reminds you at your time". Each doctor picks a time ("HH:MM") in their own zone and the channels
(push, WhatsApp) on First win or Me → Reminder (`path.profiles`). Something must notice, every minute, whose time has
come, and send exactly one reminder per doctor per reading day (contracts `readingDate`: the day turns at 4 am; 6 am until 13 Dec 2026, D-56), even
with several replicas of `core`, a restart in the middle of a send, or the server down at the time.

Two ways to get the clock: Railway's cron (a separate service started on a schedule) or a timer inside `core`.

## Decision

1. **An in-process interval in `core`** (`engagement`'s `ReminderScheduler`): every 60 s, while `REMINDERS_ENABLED` is
   on (default off, so staging sends only when turned on).
2. **One sender at a time:** each tick runs inside a transaction holding `pg_try_advisory_xact_lock(1301, 1)`. A replica
   that does not get it skips that minute. A crashed holder's lock goes with its connection. A tick still running
   when the next is due is not overlapped.
3. **Exactly once is the claim, not the lock:** before any vendor is called, the doctor's reminder for the reading day
   is claimed by an insert on `engagement.reminders (doctor_id, reading_day)` (unique), one statement per chunk of
   100. Only the rows that statement made send. Just before the first vendor call they move to **`sending`**, fenced
   by their `claimed_at`. The outcome (`sent` / `failed` / `skipped` + typed codes per channel) is written after.
   - A row left **`sending`** (the process died with a vendor call possibly made) is never retried: a missed reminder
     beats a doubled one.
   - A row left **`claimed`** never reached a vendor (the process died while reading Today, or a deploy cut the tick).
     Once it is 5 minutes stale, a later tick inside the late window claims it again (`on conflict do update … where
     status = 'claimed' and claimed_at < now − 5 min`); the original process, if somehow alive, then fails the
     `sending` fence and sends nothing. (Review round 1 found the first version dropped these reminders for good.)
   - The lock transaction sets `statement_timeout = 20s` and `idle_in_transaction_session_timeout = 300s`, so a hung
     holder loses the lock within five minutes. On shutdown the scheduler starts no new chunk and waits for the running
     one; Railway's `RAILWAY_DEPLOYMENT_DRAINING_SECONDS` (about 30, an owner/deploy setting, not set from code) gives
     it time.
4. **Late, but not too late:** a reminder whose time passed while no tick ran is sent up to 2 hours late, and never
   after its reading day ends (4 am). A time the doctor set after it had already passed today is not "late": it starts
   tomorrow (`profiles.reminder_set_at`). The audience lookup asks for the minutes the clocks skipped too, so a time in
   the spring-forward hour still fires (read on the old offset: 02:30 fires at 03:30 the new time), unless that puts it
   after its reading day's end (a 3:00 to 3:59 time where the clocks jump from 3:00 to 4:00: not sent that night).
5. **Nothing to do, no reminder:** the doctor's real Today decides (topic offered and/or recall cards due); a doctor done
   for today gets a `skipped NOTHING_TO_DO` row instead.

## Consequences

- No second service, no pasted copy of code to keep in step, no extra deploy; the scheduler ships and rolls back with
  `core`, and is tested by calling `RemindersService.tick(now)` with any clock.
- A tick holds one pool connection for its duration, plus up to 4 for its work.
- **Throughput and the 21:00 cluster.** The picker's quick picks (kept as they are: a product decision) put most doctors
  on the same minute, 21:00 India. A tick is bounded by count (at most **3000** reminders, chunks of 100, 4 in
  parallel) and by time (no chunk starts after 45 s, or after shutdown begins). A push-only chunk is one claim
  statement, ~25 rounds of 4 Today reads and one Expo batch: a second or two, so ~3000 a minute on push. WhatsApp's
  per-message calls are slower and the time budget ends those ticks first. The due rule runs once per zone and
  distinct time (not per doctor), and the handled lookup is split per reading day into chunks of 5000 ids, so neither
  grows into a CPU stall or a query past the bind-parameter limit. A larger backlog spills into the next minutes,
  inside the 2-hour window, logged as `REMINDER_BACKLOG` at error level with counts: 3000 a minute clears ~50k in under
  20 minutes on push. Revisit (a queue or a worker, or spreading the cluster) when that log shows up in production.
- Every replica runs the timer; only one sends. Scaling `core` changes nothing.
- Delivery is "accepted by the provider" (Expo ticket ok, Twilio 201). Expo receipts and Twilio status callbacks are not
  read in release 1.

## Alternatives considered

- **Railway cron:** rejected. Its shortest schedule is 5 minutes (a 9:00 reminder could arrive at 9:04), it is one more
  service to configure and deploy, and it would still need the same claim table for exactly-once.
- **A queue (pg-boss, BullMQ):** rejected for now: a new dependency and store for one job a minute.
- **Re-sending any row left unsettled:** rejected: a row that reached a vendor may have been delivered; only rows that
  provably never did (`claimed`, not `sending`) are taken over.
- **Session-level advisory lock held by a leader:** rejected: needs a dedicated connection outside the pool and leader
  hand-over; the per-tick try-lock is simpler and self-healing.
