# ADR-0006 — Daily reminders tick in-process, once a minute, under an advisory lock

- **Status:** Proposed (Claude, 11 Dec 2026; for Benson's acceptance with R1-13's review)
- **Date:** 2026-12-11
- **Deciders:** Claude (product head seat, architecture); Benson to accept

## Context

Spine step 9 → 10: "Rx reminds you at your time". Each doctor picks a time ("HH:MM") in their own zone and the channels
(push, WhatsApp) on First win or Me → Reminder (`path.profiles`). Something must notice, every minute, whose time has
come, and send exactly one reminder per doctor per reading day (contracts `readingDate`: the day turns at 6 am), even
with several replicas of `core`, a restart in the middle of a send, or the server down at the time.

Two ways to get the clock: Railway's cron (a separate service started on a schedule) or a timer inside `core`.

## Decision

1. **An in-process interval in `core`** (`engagement`'s `ReminderScheduler`): every 60 s, while `REMINDERS_ENABLED` is
   on (default off, so staging sends only when turned on).
2. **One sender at a time:** each tick runs inside a transaction holding `pg_try_advisory_xact_lock(1301, 1)`. A replica
   that does not get it skips that minute. A crashed holder's lock goes with its connection. A tick still running
   when the next is due is not overlapped.
3. **Exactly once is the claim, not the lock:** before any vendor is called, the doctor's reminder for the reading day
   is claimed by `insert … on conflict do nothing` on `engagement.reminders (doctor_id, reading_day)` (unique). Only the
   insert that made the row sends. The outcome (`sent` / `failed` / `skipped` + typed codes per channel) is written
   after. A row left `claimed` (the process died mid-send) is never retried: a missed reminder beats a doubled one.
4. **Late, but not too late:** a reminder whose time passed while no tick ran is sent up to 2 hours late, and never
   after its reading day ends (6 am).
5. **Nothing to do, no reminder:** the doctor's real Today decides (topic offered and/or recall cards due); a doctor done
   for today gets a `skipped NOTHING_TO_DO` row instead.

## Consequences

- No second service, no pasted copy of code to keep in step, no extra deploy; the scheduler ships and rolls back with
  `core`, and is tested by calling `RemindersService.tick(now)` with any clock.
- A tick holds one pool connection for its duration (bounded: at most 1000 reminders per tick, in chunks of 100).
  Throughput is roughly one chunk every few seconds; a larger backlog spills into the next minutes (`REMINDER_BACKLOG`
  is logged), inside the 2-hour window. Revisit (queue or a worker) past ~50k reminders at one minute.
- Every replica runs the timer; only one sends. Scaling `core` changes nothing.
- Delivery is "accepted by the provider" (Expo ticket ok, Twilio 201). Expo receipts and Twilio status callbacks are not
  read in release 1.

## Alternatives considered

- **Railway cron:** rejected. Its shortest schedule is 5 minutes (a 9:00 reminder could arrive at 9:04), it is one more
  service to configure and deploy, and it would still need the same claim table for exactly-once.
- **A queue (pg-boss, BullMQ):** rejected for now: a new dependency and store for one job a minute.
- **Session-level advisory lock held by a leader:** rejected: needs a dedicated connection outside the pool and leader
  hand-over; the per-tick try-lock is simpler and self-healing.
