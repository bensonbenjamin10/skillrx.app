# path

Owns the doctor's goal, the daily reminder time, the plan, Today, and switching stage or goal with its history (R1-10). Spine steps 2–5, 9, 10 and 14.

## Tables

| Table | Columns | Notes |
| --- | --- | --- |
| `path.profiles` | `doctor_id` uuid pk, `segment`, `residency_year` (1–3), `specialty_id`, `exam_id`, `target_date` date, `target_date_set_by` (`calendar`/`doctor`), `daily_minutes` (15/30/45/60), `completed_at`, `plan_started_at` (the last switch; null: the plan starts at `completed_at`), `reminder_time` (`HH:MM`), `timezone` (IANA), `reminder_push`, `reminder_whatsapp`, `reminder_set_at` (when the time or zone was last set: a reminder due before it is not sent, so a time set after it passed today starts tomorrow; migration 0021), `created_at`, `updated_at` | One row per doctor, made by the first onboarding save. `doctor_id` is identity's id with no foreign key: contexts never join each other's tables. Ids are checked against the curriculum catalogue by the service; check constraints guard the enums, the `HH:MM` shape, and that a reminder time has a time zone. |
| `path.goal_changes` | `id` uuid pk, `doctor_id` uuid, `changed_at`, `from` jsonb, `to` jsonb, `topics_finished` int | One row per switch of a finished doctor's goal (R1-10), append-only. `from`/`to` are the goal (`segment`, `residencyYear`, `specialtyId`, `examId`, `targetDate`, `dailyMinutes`); `topics_finished` counts the doctor's finishes from the earlier plan's start to the switch. Written in the profile save's transaction under the row lock, `changed_at` read once from the database's clock after the lock (`clock_timestamp()`) and used for `plan_started_at` too, so concurrent switches are ordered as applied and chain, and the plan starts exactly when the history says it changed. Index `(doctor_id, changed_at)`. Generated migration 0013. |
| `path.plan_settings` | `doctor_id` uuid pk, `days` jsonb, `firsts` jsonb, `daily_history` jsonb, `previous` jsonb null, `version` int, `changed_at` | "Your weeks" (ADR-0018, migration 0041): one row per doctor who ever set a day or chose what to read first. `days` `[{ date, minutes }]` in date order (0 is a day off; days gone by stay, those older than a year go at the next write). `firsts` `[{ from, first }]` oldest first: every choice of what to read first with the date it counts from (`first`: a topic's slug, a part's title, or null for a clear); the last 120. `daily_history` `[{ until, minutes }]`: the daily time as it was before each change. `previous`: the settings before the doctor's last write (Undo, and the answer to a write sent twice). `version` counts the doctor's writes, changes of the daily time and switches. No foreign key; every write takes the profile's row lock first. The json is checked on read: a row that does not read is laid as no settings and logged `WEEKS_ROW_UNREADABLE`. |
| `path.plan_says` | `doctor_id` uuid pk, `day` date, `count` int (≥ 0) | Plan with Rx, typed requests (R1-100, migration 0046): how many requests Rx read for a doctor on their latest reading day, one row per doctor, written by one statement that counts or refuses (`DrizzlePlanSays.take`). Nothing of what was typed is kept. Deleted with the account (`PathEraser`). |

## Endpoints

| Route | Auth | Does |
| --- | --- | --- |
| `GET /v1/path/profile` | bearer | `{ profile }`, null before the first save. The profile carries `textbook` (set by Rx), `step` (`stage`, `goal`, `done`: where the app resumes) and `preview`. |
| `PUT /v1/path/profile` | bearer | Saves any subset of `segment`, `residencyYear`, `specialtyId`, `examId`, `targetDate`, `dailyMinutes`, and `complete: true`. Returns the profile as saved. A refusal is `VALIDATION_FAILED` with a message written for the doctor. |
| `PUT /v1/path/reminder` | bearer | `{ time: "HH:MM", timezone, push, whatsapp }` → `{ reminder }`. Needs a finished profile ("Finish setting up your path first."). The time zone is stored under its current IANA name (`canonicalTimeZone`: a browser in India says `Asia/Calcutta`, stored `Asia/Kolkata`); one the server's runtime does not know is `VALIDATION_FAILED` at `timezone`. The profile carries it as `reminder` (null until set). |
| `POST /v1/path/switch/preview` | bearer | Body: any of `segment`, `residencyYear`, `specialtyId`, `examId`, `targetDate`, `dailyMinutes` (strict; no `complete`, no `timezone`). Applies them to the saved goal by the same rules as onboarding plus `complete`'s (a full goal, a date not passed) and returns `{ profile, changed, restarts, today, topicsKept, topicsElsewhere }`: the goal as it would be kept (with its preview), whether it differs from the saved goal, whether it is a switch that starts the plan again (false for a daily-time change alone), Today as it would be planned (from now for a switch, else from the saved plan's start), and the finished topics on the new goal's path (`topicsKept`) and those that stay finished but are not on it (`topicsElsewhere`). **Writes nothing.** Needs a finished profile ("Finish setting up your path first."); a refusal is `VALIDATION_FAILED` with onboarding's message. |
| `GET /v1/path/history` | bearer | `{ changes }`: the doctor's switches, newest first, at most 20 (`changedAt`, `from`, `to`, `topicsFinished`). |
| `GET /v1/today` | bearer | `{ today }`: null until the profile is finished (the app sends the doctor to the goal step). Shape in `packages/contracts/src/path.ts` (`Today`). |
| `GET /v1/library` · `GET /v1/library/:subject` | bearer | `{ library }` (R1-36): the live notes of one subject's textbook, grouped by the book's parts in book order, with the doctor's state in each. Without a subject it is the subject the doctor's goal learns on (`own: true`); with one, that subject's (an unknown one is `NOT_FOUND`). Null until the profile is finished. Shape in `packages/contracts/src/library.ts` (`Library`). |
| `GET /v1/path/plan` | bearer | `{ plan }` (R1-37): the doctor's whole plan by week, the map that Today is one day of: topics read of the path's, the pace, the day the rest finishes at the daily time, Rx's one line on it, the weeks (`past`, `here`, `ahead`) with their notes, the first mock, and the path by the book's part. Null until the profile is finished, and while the goal cannot be planned. Shape in `packages/contracts/src/path-plan.ts` (`PathPlan`). |
| `GET /v1/path/finishes` | bearer | `{ finishes }` (R1-301): her dates for the Plans page. The saved plan laid again from today at the free minutes and at each longer daily time (15, 30, 45, 60), with the exam, the title and one sentence for each time, and the time suggested. `kind`: `enough` (free reading ends before the exam: the page says so), `short` (it does not, and she planned more than free reading gives), `slow` (it does not). A day she set longer than free reading is cut to it on the free road only. Null with a plan open, setup unfinished, nothing left to read, no free reading, or the exam come. Reads only. `domain/plan-finishes.ts`. |
| `GET /v1/path/weeks` | bearer | `{ weeks }` (Your weeks, ADR-0018): `{ yourWeeks, settings, version, options }`, null until the profile is finished. `settings`: the set days from tomorrow on as runs, and what is first. `yourWeeks`: the same as the Path and Me show it (every word the server's), null when nothing is set. `options`: the days that can be set, the minute choices with `allowed` and the line under them, the parts and topics still unread in the path's order. Contract: `packages/contracts/src/path-weeks.ts`. |
| `PUT /v1/path/weeks` | bearer | `{ settings, version }` → `{ yourWeeks, settings, version, previous, skipped }`. Applies the doctor's change (see "Your weeks"). `409 PLAN_CHANGED`, `409 WEEKS_STALE`, `402 NEEDS_SUBSCRIPTION`, `400 VALIDATION_FAILED`. |
| `POST /v1/path/weeks/clear` | bearer | `{ version }` → as `PUT`. Clears the set days from tomorrow on; what is first stays, and so does a day cut to the daily time ("A cut day"). |
| `POST /v1/path/weeks/preview` | bearer | `{ settings, step?, days?, occasion? }` → `{ preview }` (R1-92). What the plan would be with a change to "Your weeks", before the doctor applies it; writes nothing ("The preview of a change"). `400 VALIDATION_FAILED` and `409 WEEKS_STALE` as `PUT`; never `402`: a day above free reading answers 200 with `reason: needsSubscription`. Contract: `packages/contracts/src/path-weeks-preview.ts`. |
| `POST /v1/path/weeks/say` | bearer | `{ text, draft?, turns? }` → `{ said }` (R1-100). Rx reads what the doctor typed into a proposal for "Your weeks" and answers its preview, the one thing it asks, or why it cannot; writes nothing to the plan ("What she types, read by Rx"). Always 200 for a doctor with a finished setup: a busy minute, the day's 20 and a model that does not answer are answers (`said.kind`). `400 VALIDATION_FAILED`: the body, or no finished setup. Contract: `packages/contracts/src/path-weeks-say.ts`. |
| `GET /v1/public/path-preview` · `GET /v1/public/path-preview/:segment/:specialtyId/:residencyYear/:examId/:minutes` | none | The plan a visitor shapes on the public website (R1-60): options, the choice with its defaults filled in, the plan card's sentences, the numbers behind them. `-` in a place means "not given". `Cache-Control: public, max-age=300`. A choice onboarding would refuse is `400 VALIDATION_FAILED` (`no-store`); a place that is no id is `404`. Writes nothing. Contract: `packages/contracts/src/public-site.ts`. See "The public preview". |
| `GET /v1/public/notes` | none | Every live note by name, by subject and part, for the public website (R1-306, ADR-0047). `Cache-Control: public, max-age=300`. Contract: `packages/contracts/src/public-notes.ts`. See "The public notes list". |

## Invariants

- **Account deletion.** `PathEraser` (`platform/erasure.ts`) deletes the doctor's `profiles` row, their
  `plan_settings` and their `goal_changes`; path keeps nothing (`identity.md`, "Account deletion"). The profile goes
  first: a save of the goal and a write of the settings take its row lock before they touch the other two.

- **A save is applied under the row's lock** (`select … for update` in one transaction), so two devices saving
  different answers at once both land. Two *first* saves race on the insert: it is `on conflict do nothing`, and the
  loser re-runs its change on the winner's row under the lock, so it merges instead of overwriting.
- **The stage comes first.** Nothing else can be saved before a `segment`. A resident must have a `residencyYear`;
  other stages never do. A specialty applies only to residents and practising doctors, who always have one.
- **The server fills what follows from an answer.** A new stage drops what no longer applies, gets the default
  specialty (General Medicine) when it needs one, and its default exam when the old exam isn't offered to it; daily
  time starts at Rx's suggestion, 30 minutes. A new exam or residency year resets the date to the exam's usual date
  (`target_date_set_by = calendar`), unless the doctor set the date themselves (`doctor`). An exam change always
  takes the new exam's usual date unless `targetDate` comes with it.
- `examId` must be offered to the stage; `targetDate` must be after today (India date) and within 6 years
  (`MAX_EXAM_YEARS_AHEAD` / `latestExamDate` in contracts, shared with the app's month stepper).
- **A date never goes stale silently.** On every read and save, a date Rx set (`calendar`) that is no longer after
  today is re-derived from the exam's calendar (the next sitting). A date the doctor set is kept, and `complete`
  refuses it with `VALIDATION_FAILED` "Your exam date has passed; choose a new one."
- **A stored id the catalogue no longer has is unset, never an error.** An unknown stage clears the answers that hang
  off it (the doctor resumes at the stage step); an unknown exam or specialty reads as unanswered (and an unknown
  exam's Rx-set date with it).
- **A closed stage takes no one new** (ADR-0050): a save, a switch preview or a public plan that moves to it is
  `VALIDATION_FAILED` "The PG aspirant stage isn't open yet." A finished doctor already on it keeps the goal and may change its
  exam, date and time; an unfinished one resumes at the stage step. The public preview's `options.closed` names the closed
  stages and their exams; the app offers a doctor only the open ones and their own (`apps/learner/src/pickers/stages.ts`).
- `complete: true` needs every answer; it sets `completed_at` once. Later saves (the switch) keep it, so a
  finished doctor goes home on every app start; an unfinished one resumes at `step`.
- **A finished goal is never half-made.** On a finished profile every save, with or without `complete`, is checked as
  `complete` is (a whole goal, a date not passed) or refused `VALIDATION_FAILED`. A finished doctor whose Today is
  null (a stage or exam the catalogue retired) is sent by the app to the switch, which saves once, never to
  onboarding's step-by-step saves.

## Switching stage or goal (spine step 14, R1-10)

A switch is a save of the goal: `PUT /v1/path/profile` on a finished profile (the app sends the whole change at once,
with `complete: true`, so a passed date is refused). Under the same row lock, `domain/switch.ts` (`asSwitch`) compares
the goal before (as it stands today, so a stale calendar date moved on is not a change) with the goal after:

- **Unchanged** (or onboarding not finished): nothing else happens. Onboarding's step-by-step saves never write history.
- **Daily time only** (stage, year, specialty, exam and date unchanged): not a switch. The time is saved, the plan
  keeps its start (`plan_started_at` untouched, no history row) and what is unread is laid from today at the new time.
  Every day gone by is then judged at the new time, so the count of topics behind moves with it (see the planner's
  known limits).
- **Changed** (stage, year, specialty, exam or date, with or without the daily time): a switch. Under the lock the
  service counts the topics finished on the plan being left (learning's `ProgressService`), then the repository reads
  the database's clock once and sets `plan_started_at` to it and writes a `path.goal_changes` row (`from`, `to`,
  `topics_finished`) with `changed_at` the same moment.

**The path re-plans from today.** Today lays the plan from `plan_started_at ?? completed_at`, so the countdown is the
new exam's, the week counter restarts and nobody is "behind" on the first day of a new plan. Learning's finishes,
positions and attempts, cards and the meter belong to other contexts and are never touched: a topic finished before
the new start stays finished, counts in progress and takes no day on the new schedule (planner step 3); a topic in the
new map's book order that was already read is simply done. A specialty change re-plans over that specialty's textbook.

The app previews first (`POST /v1/path/switch/preview`, nothing saved) and shows what changes; Cancel calls nothing.
Second goals ("+ Add a second goal" on the board) are not built: one goal per doctor.


## The planner (`domain/planner.ts`, pure)

Its input is content's live topic maps for the doctor's specialty (`TopicMapService.liveMaps`: every book of that
specialty with live topics, joined by `joinBooks` in the order the books were added, ADR-0040; each its TOC with each note's minutes per depth, high-yield flag, sections and number
of checks) and learning's finished topics (`ProgressService.finished`). It is deliberately simple, so Rx can explain
every number:

1. **Order:** the taster (`TASTER_TOPIC_SLUG`, FUO) first when it is live, then high-yield topics in book order, then
   the rest in book order.
2. **Minutes:** each note's minutes at the doctor's depth (the nearest depth the note has when it lacks theirs), times
   the doctor's **pace** once they have finished a note in one believable sitting (30%–400% of its minutes). Pace is
   their time over the notes' time, rounded to 0.05 and kept within 0.6–1.6.
3. **Days (a catch-up plan, D-46):** what is unread is laid end to end **from today**, a day holding the daily time; a
   topic longer than what is left of a day starts the next one, and what the doctor already read today counts against
   today's time first (a day already full is left out, so the next unread topic is tomorrow's). So a doctor who falls
   behind is asked for one day's reading today, not for everything they missed, and one who reads ahead sees the plan
   move in. A finished topic sits on the day it was finished (`day`, counted from the day the plan started:
   `plan_started_at`, the last switch, else `completed_at`). A topic finished before that day (on an earlier plan)
   stays finished and takes no day.
   **The plan's day is the doctor's reading day** (`readingDate`, `packages/contracts`): it turns at 4 am in their
   time zone, as the meter's, recall's and the reminder's do, so reading that runs past midnight belongs to the
   evening it began in (R1-44; review 4 H2 on PR 67). Today's `date`, the day a plan started, the day a note went
   live, the day a topic was finished and the dots of the week strip (`ProgressService.activeDates`) are all cut
   this way. A doctor who reads at 1 am sees yesterday's Today, still open, until 4.
4. **Today:** the unread topics laid on today are today's work, so a 60-minute day can hold several 12-minute topics.
   Today offers the first of them. It is `doneToday` only when something was finished today **and** none of them is
   left; then the next topic (tomorrow's) is offered as an optional head start. With nothing finished today it stays
   `ready` with the next topic, even for a doctor ahead of the plan; a doctor who read less than the daily time today
   stays `ready` until today's time is used.
5. **Pace line:** the days gone by are replayed (`replay`, `domain/gap.ts`), each judged by what Today showed the
   doctor on that day. `behind` is how many topics those days asked for and the doctor has not made up; on pace when
   none, otherwise "catching up" (no alarm colour). `behindAt` keeps the count as it stood at the end of each day
   gone by (the Path's weeks use it). The count is in **topics**; minutes read ahead are kept beside it as a bank.
   - **The plan's first day asks nothing.** A plan can start at any hour (onboarding often ends in the evening), so
     the count starts the next morning: `behindAt[0]` is always 0. What is read on the first day is read ahead of
     the plan and is kept in the bank, at one topic for a note the daily time holds (R1-44; review 4 M3). Today
     still offers the day's topics on the first day; it only never holds the doctor to them.
   - **A day with nothing read owes the topics the plan it began with laid on it**, from the notes published before
     that day, at the reading speed the doctor had that morning. A note that goes live later that day does not make
     the missed day cheaper (review 5 M1); a plan Today showed later in the day counts only for a note longer than
     the daily time that it put in hand (below).
   - **A day with reading is judged by the plans Today showed on it:** as the day began, after each read and at each
     publication, each with the notes published and the reading speed as they were at that moment (the exact times
     of finishes and of sign-offs are used). If the doctor read everything any one of them laid on the day, the day
     is done; otherwise the fewest topics one of them left undone are owed. So a note published part-way through a
     reading day never adds to a day the doctor had done (review 3 H1 on PR 67), and neither does a quick read that
     makes Today offer one more topic.
   - **Once behind, a day asks the topics after the ones already owed**, as a plan laid on the first day would have,
     and never more than Today itself showed that day: a doctor who is behind and reads all that Today shows ends
     the day no further behind, whatever the lengths of the notes further down (`gap.test.ts`). Reading today's own
     topics keeps the count where it is; each topic read beyond them takes one off. So one note read takes at most
     one topic off, wherever it sits in the order and however new it is (review 2 H1). A note longer than the daily
     time that leads the plan is the note in hand for a doctor who is behind as for one who is not, so their count
     neither swings nor is forgiven while they read it (review 4 M1).
   - **Each moment uses the reading speed the doctor had then**, so speeding up or slowing down later does not move
     what the days gone by asked (review 2 H2, review 3 M1).
   - **Reading ahead is banked** in minutes: what was read beyond a day's time, and the days saved on a long note
     finished sooner than it takes. A banked day (the daily time) pays for one whole day to come, which then asks
     nothing, today included; less than that pays for topics a day leaves undone, as far as it goes; and it pays
     off what is owed, each owed topic once, the lightest first, at the plan time it was owed at (whole days for a
     note longer than the daily time), so the count never falls over a day with nothing read (review 4 M2;
     `gap.test.ts` holds it for 300 generated doctors). So five days' reading done in one day asks nothing of the next
     four, and no more than that.
   - **A note longer than the daily time takes days:** it is owed once, after the last of the days it takes. A day
     with nothing finished counts as one of its days only when that note led the plan all day; if another long note
     took the head of the plan part-way through the day, the doctor may have been on either and the day asks
     nothing. A long note at the head of the plan never lowers a count that is already there (review 3 H2).
   - The count never exceeds the notes there to read, and with nothing read and no note going live during the plan
     it is exactly what a plan laid on the first day would have finished (`gap.test.ts` checks this against
     `schedule` for 100 books, long notes included).
   - **A doctor who does what Today asks every day is never behind**, however the notes arrive, whatever their
     reading speed does and however long the notes are. "Does what Today asks" means: reads until Today no longer
     offers a topic for the day, and reads a note longer than the daily time for the days Today says it takes.
     `planner.test.ts` holds this for 200 books with notes going live at any hour (a doctor who looks once a day,
     and one who looks three times), for 60 more with every sitting timed at half to twice the note's time, for a
     note going live between two reads every four days, and for 100 books with notes up to five days long. It also
     holds a doctor who reads **by the clock** at the notes' own speed (exactly the daily time each day, a half-read
     note carried over) to the same: never behind, with short notes and with long ones (review 4 H1).
   - **The reading speed comes only from notes read in one sitting from their start.** The app sends a note's
     reading time only then (`beginsAtStart`, learner app): the last sitting of a note read in pieces is not the
     note's reading time, and counted as one it drove the speed to its floor, Today laid more than a day holds, and
     a doctor reading their full daily time was shown behind (review 4 H1).
   - **Today asks nothing until it is gone by.** A doctor three topics behind who reads today's two is done for the
     day and still three behind; a third read today makes it two. Rx's line gives the day the reading ends.
   - "First published" is the topic's first sign-off since it was last withdrawn (`liveSince` on content's map), so
     a revised note does not move and a note that was withdrawn and published again asks nothing of the days it
     was gone. A date that cannot be read counts as "always there".
   - Rx's reason on Today: "You are 1 topic behind the plan. One extra topic closes the gap." for a gap of one,
     else "You are N topics behind the plan. Each extra topic you read closes the gap by one." The Path's line gives
     its spans in digits ("6 days before your first mock").
   - KNOWN LIMITS:
     - No history of the daily time is kept: every day gone by is judged at today's daily time. Raising it makes
       the past look short of it (a doctor on pace at 15 minutes reads as behind at 30), and lowering it shrinks a
       gap. Fixing this needs the days the daily time changed on (a row per change, as `path.goal_changes` keeps
       for a switch).
     - **A doctor who reads across the hour the day turns, every day, is shown behind** (review of PR 75, H1).
       With the day turning at 6 am, opening Today at 05:50 at 30 minutes a day with 14-minute notes, both notes
       ended after 6:00 and counted for the new day; the next morning Today said "All done for today", the doctor
       read nothing, and that day passed unread: 2 topics behind every second day, though they did what Today said
       at every look. Benson chose to turn the day at **4 am** for the plan, the meter, recall and the reminder
       (13 Dec 2026, D-56): the dawn reader, 5:50 to 6:20, is in one day. Any hard cut keeps the fault at its own
       hour, so a doctor who reads from 3:50 to 4:20 every night has it now; far fewer do. The way to end it for
       everyone is never to turn the day in the middle of a sitting, which needs Today's own "today" and the count
       to follow the sitting (not built).
     - **No history of the hour the day turns at is kept** (review of PR 83, M1). Every stored finish is dated with
       today's hour each time the plan is read. So on the deploy that moved the hour from 6 am to 4 am, every past
       finish between 4:00 and 5:59 moved from the evening's day to the morning's, and past days were judged
       again: a doctor who had finished a night's second note at about 5 am could go from 0 to 1 topic behind,
       with past days' counts rewritten, once; and a dawn reader keeps the count the 6 am cut had built up, which
       stops growing but does not come back down. Accepted for staging (a demo, D-44); production starts at 4 am
       with no history. If the hour ever changes with real doctors, it must depend on the instant (6 before the
       change, 4 after) in `finishesOf`, `topicsOf` and `activeDates`, so a past day keeps the date it was judged on.
     - The exam's "days to go" counts reading days for a date the doctor set, so before 4 am on the day of the
       exam it still says 1 day to go. A date Rx set from the calendar moves on to the next sitting at midnight in
       India, as before (`freshen`), while Today still shows the evening's day until 4.
     - The Switch history says when a goal was changed by the calendar date ("changed 5 Dec" for a change at 1 am),
       though the plan it started counts from the evening's reading day.
     - The planner sees only finished notes, never a half-read one. A note longer than the daily time keeps Today
       `ready` on the days it takes, and the day the reading ends moves out by a day each day until it is
       finished. If it takes the doctor a day more than the estimate, they are one topic behind from then on,
       though they read their daily time every day (Today shows no last day for a long note; review 4 M4). The
       same holds for a doctor who stops a minute short of a note Today laid and finishes it the next morning. In
       a run of 200 books with a third of the notes longer than the daily time and readers up to 1.8 times slower
       than the estimate, 53 books showed such a doctor behind at some point, by 8 topics at worst; with notes
       that fit the daily time, none. Telling these doctors from ones who did not read needs the days a doctor
       read on (learning's active days) in the planner; not built.
     - **While a note longer than the daily time leads the plan, the count waits.** A doctor who is behind and reads
       nothing is not counted further behind on the days such a note takes: it is the note in hand, a doctor who
       does what Today shows finishes nothing on those days either, and the planner cannot tell the two apart. The
       note is owed once, on the last of its days, and the count goes on from there (a 14-minute note is such a
       note for a slow reader on 15 minutes a day). The day such a note goes live asks nothing either, at whatever
       hour, so a 90-minute note at 30 minutes a day holds the count for four days, not three (review 5 M1, the
       long-note part: a doctor who looked after it went live was on it).
     - **The reading speed is only as good as the app's report.** The server takes any sitting of 0.3 to 4 times a
       note's time as a reading of the whole note; it is the app that sends a time only for a sitting begun at the
       note's start. An app build from before R1-42 still sends the last sitting's time, and the app times a
       sitting whose saved place it cannot find in the note (a note revised since) or could not save (offline).
       No native build is out yet; before one is, the server should know where a sitting began (review 5 L1).
     - Today's count is capped at the notes there to read, so near the end of a book it can rise with nothing read
       when a note goes live (review 5 L4, older).
     - While a new long note takes the head of the plan every day, a doctor who reads nothing is not shown behind:
       doing what Today shows would finish nothing either, and the planner cannot tell the two apart
       (`gap.test.ts` keeps the case). The count starts once the notes stop coming.
     - A note that is withdrawn after a doctor read it leaves the plan, and so does their finish of it: the days it
       paid for are then unpaid, and the doctor can read as behind. Fixing this needs content to list a book's
       withdrawn topics so their finishes still count.
     - A topic moved into the doctor's book from another one keeps its old first sign-off, so the days before the
       move look as if they had asked for it and a doctor on pace can read as behind (review 3 L1). Fixing this
       needs the day a topic joined its book.
     - "All done for today" can turn back into a topic to read when a head start gives the first believable reading
       time and the estimate for every note shrinks (older than the catch-up plan).
     - Rx's "One extra topic closes the gap" is measured against today's topics as Today lays them now; a
       quick timed read can add one to them during the day (review 4 L2).
     - Cost: the replay is one pass over the days gone by, each over the plan's topics. Measured through the
       service's own adapters, a 600-topic book 600 days in takes about 20 ms a plan and a 200-topic book 200 days
       in about 3 ms (`dateInZone` and `readingDate` keep one formatter of each kind per time zone; before
       that it was 100 ms and 30 ms, review 4 L1).

### Days of their own minutes, and something read first (Plan with Rx, the planner's part: R1-47)

Plan with Rx lets a doctor set the minutes of particular days to come (a day off, a short night, a long Sunday) and
choose one topic or one part of the book to read first. The planner can do both since R1-47, and the settings
("Your weeks", below; R1-55) fill these inputs. With neither set, the planner gives exactly what it gave before,
which `equivalence.test.ts` holds against a kept copy of the planner as it was (`domain/testkit/one-number/`, main
at f1c76f6; delete both with the first change that is meant to move a plan without settings).

- **`PlanInput.set`**: the minutes of particular days by the doctor's date (a reading day, as every day of the plan
  is), 0 for a day off, **days gone by included**. Every other day holds the daily time. `schedule` and `replay`
  take the minutes of each day (`DayMinutes`: one number, or the day's own).
- **A day gone by must be found at the minutes Today laid on it.** That is what keeps a past day's count from being
  rewritten, so whoever fills `set` (the settings service) must keep it true: a doctor may change only days from
  tomorrow on; a set day capped for a doctor with no plan is stored as capped on the day it is laid; and a change of
  the daily time is recorded for the days before it. The planner itself knows nothing of entitlement or of the exam.
  A set day that is no number of minutes from 0 up is taken as an ordinary day; the route must refuse it first.
- **A day is judged by nothing that comes after it.** The count of a day uses the minutes of the days up to it and
  no later day's (the days a long note still had to run after it was finished are counted at the daily time). So a
  setting for a day to come moves neither a day gone by nor today's count (review of PR 78, H2).
- **What the settings service owed is built** (R1-55, "Your weeks" below): `set` only up to the exam date; `firsts`
  oldest first with a part resolved to its topics' slugs; the Library browsing another subject passes no `firsts`;
  the switch preview keeps the days and drops what was chosen first; engagement sends nothing on a day off; Rx's
  reason and the Path's pace line have words for a chosen topic and for set days. `dayOff` is on the wire since
  R1-141. Still open: the preview route.
- **Laying the days (rule 3):** a day off holds nothing and is passed over; a short day holds what fits, a long day
  more. A topic that fills its day runs on through the days its minutes take, a day off among them not counted.
- **Today:** `Plan.today` is `{ minutes, set, resumes }`: today's reading time, whether it differs from the daily
  time, and on a day off the next day with reading time. On a day off nothing is laid on today and the status is
  `dayOff`, whatever is read on it; `current` is the next unread topic. The order is `noTopics`, `pathDone`,
  `dayOff`, `doneToday`, `ready`. Today and the Path send `dayOff` as it is (R1-141, D-53), with `next` the topic
  the plan picks up with on `day.resumes` (the app's head start), and Today's `day.minutes` is 0. The app shows the
  day card "A day off, as you planned", the short/long-day kicker and the week's rest mark.
- **The count (rule 5), day by day at that day's minutes:**
  - A day off asks nothing and counts for no note in hand. What is read on it is extra: the first topics read take
    one owed topic off each (by the topic, whatever its length), and the rest is banked: a note that was in hand
    for the rest of its days only, any other for its minutes.
  - A short or long day is judged as any day, at its own minutes: what Today laid on it, what a read on it weighs
    (`weight(m, c)`), what a banked day costs.
  - A note longer than its day is counted in **minutes of days**: it is in hand while the minutes of the days it led
    are short of its length, owed once after the day that reaches it, and finished early it saves the days it was
    still laid on (those up to the finish at their own minutes, those after at the daily time). A note begun on a
    short day is still in hand the next morning. With one number for every day these are the tests of before.
  - A topic that a day left owed **as a short note** (one that day held) is not taken for the note in hand on a
    shorter day while it is no longer than it was then, so a run of short nights does not hide an owed note that is
    a little longer than a night (plan review, M3). With one number for every day this never arises: a long note
    that a day with reading left owed is still taken in hand when it leads the plan, as before (the first build
    guarded every owed topic and moved real counts with no settings at all; review of PR 78, H1).
  - What is read on the plan's first day is weighed at that day's minutes.
- **`PlanInput.firsts`** (`domain/first.ts`): each choice of what to read first with the date it counts from (the
  day after the doctor applied it), oldest first; an empty choice is a clear. The order on a day is a stable
  partition: the taster, the chosen topics in path order, then the rest unchanged. **Every choice is kept**, and
  each day gone by is replayed in the order the plan had on it, so choosing something first never re-judges the
  past (without the history, followers themselves were shown behind in generated runs). On the day of the choice
  what Today laid keeps its place, the chosen topics come next, and from the day after they lead. `Plan.queue`
  keeps the path's order for what is read and takes what is unread in the plan's order.
- **Held by tests** (`set-days.test.ts`, `set-days.cases.test.ts`, on the generated doctors of
  `testkit/doctors.ts`: a strict follower, a by-the-clock reader and a skipper, with settings written over the
  plan's days): a follower is never behind; no day gone by is re-judged by later reading, settings or reading
  speed; every plan shown, laid again with other days ahead, has the same count; the count never falls over a day
  with nothing read; with nothing read the count is what `schedule` had finished by then (3,000 books over days
  off, short and long); and the fixed cases above. Each of 37 wrong builds makes a test fail (the count
  at the daily time, long notes in days, no history of the choice, a day off paid through the bank only, the two
  faults of the first build put back, and the rest: the builder's 18, the PR reviewer's 15 and 4 more).
- KNOWN LIMITS, added:
  - A note a minute longer than a short night takes the day after it too, however long that day is: `[16, 10, 10,
    10]` over 15, 60, 30 lays the three tens on the third day. Today lays again each morning, so the doctor is not
    misled on the day; the Path and the finish day can run a day late.
  - A read is worth whole days of the day it was read on: a 20-minute note read ahead on a 15-minute night banks 30.
  - After a choice of what to read first, a doctor who is already behind is asked the topics after the first N of
    the new order (N the count), not after the very topics they owe: the count is of topics, not of which.
  - No history of the daily time is in the planner itself; the settings keep one (`daily_history`) and pass it as
    `set`. It starts with R1-55: a change of the daily time made before it is not known.
  - The days a long note finished early is credited for are counted at the daily time once they lie after the
    finish, whatever those days are set to (a day off after it counts as a day; the price of judging no day by
    what comes after it).
  - `schedule` and `replay` called with a day's own minutes that are 0 for every day to come never return. `plan()`
    cannot do this: its set days are a finite list and the daily time is never 0.
  - Older than this change, and kept: a long note that a day with reading left undone is owed at its minutes, and
    when it is later taken in hand it is owed a second time after its days (review of PR 78, N1).

`status`: `ready`, `doneToday`, `noTopics` (nothing published for the specialty: an honest empty state, no invented
plan), `pathDone` or `dayOff` (a day the doctor set off; `readAhead` once a topic was finished on it). `session` is one topic at a time, and `session.minutes` is that topic's reading time at the
doctor's pace (not the daily budget); `session.recall` is learning's recall step (`RecallService.forToday`, read only: the cards still to rate today, or that today's session would hold, and their minutes, which `session.minutes` then includes), or null when none are still to rate. Today's top-level `recall` is the same count plus `answered` (ratings given in today's recall session), whatever the session holds: Today shows recall done (a tick) when `cards` is 0 and `answered` is not, and a doctor with no topic left today still reaches due cards from it ("Do your N due cards"); null when nothing is due and nothing was rated today. Both are null while `RECALL_IN_TODAY` is off; it is **on by default** since the Recall screens exist (R1-07), and kept as a switch so recall can be taken off Today (`false`); `questions` is null until the question bank exists; `reason` is Rx's sentence (taster, high-yield for the doctor's exam, or book order). `progress`
counts the path's topics done and its percent (every published topic; never a week's) and says the week of the plan (`week`, of `weeks` to the exam). The week's notes are in `thisWeek` ("This week on Today", below). `week` marks the days (Mon–Sun, doctor's time zone) with
any reading, answer or finish (`ProgressService.activeDates`, cut into days in JS so a zone the database lacks cannot
break Today) and the streak; `firstMock` comes from the preview rule below.

**This week on Today (ADR-0036, R1-269; `domain/this-week.ts`).** The Path tab is gone; Today's card "This week" says what
a doctor acts on. `Today.thisWeek`, from the same plan as the session:

- `read` of `total`: the notes finished since Monday on this plan, of those and the ones laid from today to Sunday (the
  session's own included). Monday to Sunday, as the seven days of `week`; not the plan's own weeks, which start on the
  day the plan did. What an earlier plan read is not counted.
- `today`: laid on today, without the session's note. `next`: the next day that holds something, however far. `rest`: the
  days of this week after it. A day off holds nothing and is passed over.
- `line`: "On pace. At 30 min a day you finish the book on 3 Sep 2027, about 9 months before your exit exam." Behind, it
  opens "You are 5 topics behind the plan."; with a day set at other minutes before the finish it says "With your new
  weeks" and no pace word; a finish after the exam is never "On pace". "The book" is said from 100 notes on the path
  (`BOOK_FROM`); fewer are counted.
- `weeksLine` and `weeksVersion`: the set days in words, and the version a Clear sends (sent whether or not a day is set).
- `done`: the notes finished on each day since Monday, on this plan, oldest day first, days with none left out. An API
  before ADR-0045 does not send it; the app then draws the days without their notes.
- Null while nothing is published. The app then draws the seven days alone.

**The open note (ADR-0045, R1-298; `service/today-page.service.ts`).** `Today.page` dresses the session's note as an open
page: `lead`, its first words for the doctor's stage with the runs the note itself sets in bold (`content`'s
`LeadReadService`, whole sentences, at most about 280 characters), and `left`, the minutes left and the section she
stopped in, once she has begun (learning's shelf, counted as the Library counts it). Null without a session, in previews
and nudges, and when it cannot be read (`PATH_TODAY_PAGE_FAILED`, Today is still sent). The app marks the bold runs in
highlighter as the page arrives. On the FUO note it draws the fever chart; every other note shows its next section's
name. Read, the page grows into the note (`usePageMoves`); a note finished today comes back as a page and drops into
today's place in the week, once, and not with reduced motion.

The app opens Plan with Rx over Today (`?plan=1`), and `/path` goes to Today with that query kept. `GET /v1/path/plan` is
still read by Plan with Rx (its weeks) and by installed apps that have the tab.

## Your weeks (Plan with Rx, the settings: ADR-0018, R1-55)

**The flow.** A doctor says what is coming up (the guided questions: which days, how long on those days, anything
first) → the app shows what would move → **Apply** → Today, the Path and the Library are laid over the new settings
→ Today's week card says "Your weeks: 15 min on Tue 15 to Thu 17 Dec" with Clear; Me lists the rows with Change and Clear;
Undo puts back what stood before. Rx only proposes (`POST /v1/path/weeks/say`); nothing changes until the doctor applies.

`domain/weeks.ts` (the rules), `domain/weeks-view.ts` (the words), `service/weeks.service.ts`,
`repository/plan-settings*.ts`. `LaidPlanService.lay` reads the settings once for every screen.

- **Today is the server's.** A write speaks of the days from tomorrow on (the doctor's reading day, which turns at
  4 am), up to 92 days ahead and never past the exam date. A date on or before today in a body is left as it is
  kept and named in `skipped`, never refused, so an Undo after the day turns still goes through (dates more than a
  month back are not even named). So a day gone by is always found at the minutes Today laid on it. Days gone by
  are kept from the start of the plan in force on, and a year at least (the streak's days off): a write never
  drops a day the plan still judges.
- **A body is the whole of it.** `settings: { days, first }` says every set day from tomorrow on (single dates or
  ranges, at most 12 entries, no date twice) and what is first. A date left out is cleared. Clearing one row is a
  `PUT` without it; clearing what is first is a `PUT` with `first: null`; `clear` takes the days away (all but
  those cut to the daily time, see "A cut day") and leaves `first`; Undo is a `PUT` of `previous` with the new version. What `GET` and a write return as `settings` can be
  sent back as it is.
- **A day set to the daily time is an ordinary day**: not kept, no row, `day.set` false. A kept day that comes to
  equal the daily time (the daily time changed) is hidden from the rows and dropped at the next write.
- **The version.** A write names the version it was shown. Another version: `409 PLAN_CHANGED`, unless it is the
  very write that made the current version, sent again (the same settings, one version back): that answers 200 with
  the same answer. A write that changes nothing writes nothing and the version stays. The version also moves with a
  change of the daily time and with a switch, so a change shown before either cannot land after it.
- **What is first** is one unread topic, or a part of the book with something unread (`first.kind`: `topic` by slug,
  `part` by the part's title as the Path's `parts` gives it). A new choice that is already read, or no longer in the
  live map, is `409 WEEKS_STALE`; the choice already made is not checked again, nor the one the last write took
  away (an Undo puts it back as it was). It counts from tomorrow: what is laid on today keeps its place. Every
  choice is kept with its date (`firsts`), a second one on the same day replacing the first; a write drops those
  that ended before the plan in force began. Its row goes by itself once nothing unread is left in it (`yourWeeks.first` null), though
  `settings.first` names it until the next write. Today's reason for a chosen topic: "You asked to read Kidney
  first." (a part), "You asked to read this first." (one topic).
- **Free reading (hard rule 7).** `READING_ALLOWANCE` (`platform/reading.ts`, bound to billing) says whether the
  doctor is entitled and the free minutes of a day. A doctor who is not may lower a day or set it off, and raise one
  to at most `max(free minutes, daily time)` (`freeLimit`); above it: `402 NEEDS_SUBSCRIPTION`. `options.minutes`
  marks each choice `allowed`, and `options.note` is the line under them ("45 and 60 min need a subscription.";
  with free reading at 0, "Reading more needs a subscription."). **A lapse:** a longer day set while entitled stays
  in the settings (it may stay or come down through later writes, though not be raised again, and an Undo may put
  back one the last write took away); it is laid at the limit while the doctor is not entitled.
- **A cut day (R1-91; boards approved by Benson 13 Dec 2026, 23:23 IST, D-67;
  `design/reviews/plan-rx-cut-day/spec.md`).** A set day is **cut** by its state, not its history: its minutes are
  above the doctor's limit, it is not laid yet, and a limit holds (`laidMinutes`). A doctor who never subscribed can
  have one (she set 45 on a 60 min daily time, then lowered the daily time to 30). The rule: **Me says what she
  set, and what it is for now; the Path and Today say only what will happen.**
  - `yourWeeks.rows[]` keep `value` as set ("60 min") and carry `cut` and `note` ("30 min for now.", the number is
    the limit; null when not cut). A run gets the line once; two cut rows each have theirs.
  - `yourWeeks.note` is the card's foot while any row is cut: the words of `options.note` ("45 and 60 min need a
    subscription."), since writes and `GET /v1/path/plan` carry no `options`. The app adds "See plans".
  - `yourWeeks.line` names days at the minutes they will be laid at, and leaves out (and does not count in "and N
    more") those laid at the daily time; runs that then touch at the same minutes are one. It is **null** when
    nothing is left to name and nothing is first: the Path shows no sentence and no Clear, Me still shows the rows.
  - The pace line says "With your new weeks" only while a day from today to the finish is **laid** at other minutes
    than the daily time (`setAhead`).
  - `POST …/clear` leaves the days cut to the daily time (`daysClearLeaves`): the sentence does not count them, and
    subscribing again brings them back. Only the row's own Clear (a `PUT` without it) takes one away. With only
    such days set, Clear changes nothing and the version stays.
  - The Path uses the limit the plan was laid at (`LaidPlan.weeks.free`), so its sentence and its weeks agree. If
    billing could not answer, that read is uncut: the rows are plain and the sentence names the set minutes; the
    next read agrees. `GET /v1/path/weeks` and the writes ask billing themselves, as before.
  - Subscribing again: the lines and the foot are gone at the next read; no toast.
  - A Clear that changes nothing answers 200 with the version unchanged: the app must not say anything was
    cleared then (`previous` equals `settings`).
  - A day ahead that is laid already (the doctor's time zone moved back after Today laid it) is never cut: its
    minutes are the day's for good, in the row, the sentence, the pace line and Clear alike.
  - **For a release:** `yourWeeks.rows[]` is read loosely from this change on, so later row fields do not break an
    older app. This change itself (new row keys under the older strict row, and a null `line`) would: an app built
    before it answers `BAD_RESPONSE` on the Path and Your weeks for a doctor with a set day. No screen can set a
    day yet and no store build exists, so core and the learner web ship together from main; once a store build is
    out, a change like this needs the app first.
  - The same holds for the status enums of `Today` and `PathPlan` (strict): `dayOff` went on the wire with the app
    that shows it (R1-141), and an app built before it would answer `BAD_RESPONSE` on Today for a doctor on a day
    off. Any later status ships in the app first, once a store build is out.
  - Free reading set above a daily time (30 free, 15 a day, a day set to 60; one setting, no release): the row
    says "30 min for now.", the sentence names "30 min on Sun 20 Dec", Today says a long day, and Clear takes
    that day with the rest, because the sentence it sits beside names it.
- **A longer day is fixed when Today first lays it.** The first laying of a day set longer than the daily time
  (Today, the Path, the Library or the reminder job; never a preview) writes that day's minutes with `laid: true`,
  under the lock: the set minutes, or the limit when the doctor is not entitled then. From then on the day is those
  minutes: a purchase at noon does not lengthen it, a lapse at noon does not cut it. A longer day gone by that was
  never laid (the doctor opened no screen that day) is judged as an ordinary day at the daily time it had: no
  screen asked for more, whatever the doctor was entitled to. If billing cannot answer
  (`WEEKS_ALLOWANCE_UNAVAILABLE`), the plan is laid uncut for that reading and nothing is written.
- **A switch, and a new daily time** (`ProfileService.weeksEffect`, applied in the save's own transaction, under the
  same lock). A switch keeps the set days up to the new exam date and drops what was first from that day on. A new
  daily time is recorded as it was for the days before today (`daily_history`), so those days are judged at what
  Today asked on them; a write drops the entries from before the plan in force began. Either also forgets
  `previous`: the version it belonged to is gone, so a retry answered after it offers no Undo of an older change.
  The switch preview lays the same way without keeping anything.
- **Today** carries `day: { minutes, set, resumes }` (`resumes` null when no reading day is left before the exam),
  and `week.days[].off` for every day set off, gone by or ahead. **The streak** passes over a day off that was not
  read on, and counts one that was (D-53). A day off still sends `recall`. No reminder goes out on it
  (engagement's `workOf`).
- **The Path** carries `yourWeeks` (with the `version` a Clear sends). Its pace line reads "With your new weeks you
  finish all 48 by Sat 26 Dec, the day before your first mock." while a day laid at other minutes lies between today
  and the finish; else "At 30 min a day …". One day before is "the day before" in both. Each week from this one on
  carries `set`, the words for its set days from tomorrow on at the minutes they will be laid at ("15 min on Tue 15
  to Thu 17 Dec"; the rail marks that week "Changed"; null with none, and for a week gone by), and each unread note
  carries `on`, the day the plan lays it on (R1-92).
- **Words** (`weeks-view.ts`): one date rule for all of Rx's plan sentences, the pace line included (R1-92; the
  boards' form): weekday, day, month ("Sat 26 Dec"), and the year only for a day 300 days off or more ("Sun 2 Apr
  2028": a whole book's path runs past next December). The Path's sentence holds two things, then
  "and N more". A row: label "Tue 15 to Thu 17 Dec", value "15 min a day" ("15 min" for one day, "Off"). The first
  row's small line: "Read first, from Sun 13 Dec" while that day is ahead, then "Read first".
- **Locks.** Every write of the settings (a doctor's write, the day's limit, a goal save) holds the profile's row
  lock (`select … for update`), so they apply one after another; `PlanSettings.update` writes nothing for a doctor
  with no profile (an account being deleted).
- **A row that does not read** (`WEEKS_ROW_UNREADABLE`, with the doctor's id) is laid as no settings and never
  written over, so the days gone by it holds can be mended: a write of the weeks answers `500 INTERNAL`, a goal save
  goes through and leaves the row alone.
- Logged: `WEEKS_CHANGED` (version, how many runs, the kind of first; never the dates' reasons), `WEEKS_WRITE_REFUSED`
  (the code), `WEEKS_DAY_CUT` (a longer day laid at the limit: set and laid minutes), `WEEKS_ALLOWANCE_UNAVAILABLE`,
  `WEEKS_ROW_UNREADABLE`.
- **Held by tests:** `weeks.test.ts`, `weeks-view.test.ts`, `today.test.ts` (the day, the rest marks, the streak),
  and the narrative `test/weeks.integration.test.ts`: a resident sets tomorrow off, 15 min the day after and Kidney
  first; the Path moves at once; the same Apply sent twice; the refusals; two devices at once; the day off (nothing
  asked, no reminder, the rest mark); the short day (one topic, the chosen part first, never behind for the day
  off, the streak kept) beside a doctor who set nothing; Clear and Undo; a new daily time and a switch; a
  subscriber's long days, the lapse (the cut rows and the foot, no sentence and a plain pace line, a Clear that
  leaves the cut days and takes a short day beside them, a row's own Clear and its Undo, a long day no screen laid,
  the day laid at the limit), buying again (the lines gone) and a lapse at noon; a write with no profile; a row
  that does not read. Not held by a test: billing
  failing to answer (`WEEKS_ALLOWANCE_UNAVAILABLE`).
- **Reviewed** (PR 86, a separate agent, `reviews/pr86-weeks-settings-review.md` in the project files): no HIGH; M1
  (an unlaid long day judged at its full minutes) and M2 (days pruned at a year while the plan still judged them)
  fixed as above, with L1, L2, L4, L6, L7 and L8; L3 and L5 are the limits below.
- **Departures from the plan, checked by the design thread (13 Dec):** the sentences above stand; the Path's pace
  line kept the built date form ("26 Dec") until R1-92, when the design thread gave it the boards' weekday form with
  the rest (14 Dec; it checks the line on a 390 phone at its next pass on the Path); Clear of
  everything is `POST …/clear` (routes carry no query string); a body's past dates are skipped, not refused (no
  `dayPassed` refusal). For the app: an Undo that comes back with `skipped` must not claim everything is back.
- KNOWN LIMITS:
  - A longer day that a subscriber read on without opening Today, the Path or the Library that day (a reader left
    open) is judged as an ordinary day: lenient, never harsher than a screen showed.
  - With "Read first" alone, or beside only cut days, the Path shows "Your weeks: Neurology first" and a Clear that
    clears days only, so nothing she sees changes. That is how Clear behaves with "Read first" alone; the design
    thread left it open (cut-day spec, "Open").
  - A store renewal that lands after the period's end: a long day laid in that gap is laid at the limit and stays
    there for the day. A grace for a plan that will renew is billing's to offer; not built.
  - Today's minutes can still change during the day by the doctor's own change of the daily time (an ordinary
    day), and a change of time zone can move which date is today.
  - `firsts` and `daily_history` hold one entry a day at most and are pruned to the plan in force at each write.
  - Rx reading the doctor's words is "What she types, read by Rx" below; the app's composer is R1-149: Today's
    "Change this ›" opens it, a preview goes straight to the preview (its `occasion` sent with later previews), a
    missing "how long" to question 2, "which days" offers Rx's chips and "Other days", her goal opens Your goal on
    Today (`?goal=1`); a line Rx did not read (busy, unavailable) is kept in the box and not sent as a turn.
- **In the app (R1-142):** Me → Your weeks (`/your-weeks`, a row of Me, and the
  "Your weeks ›" link on Today's day-off card) shows the card the boards draw (PlanMe*Phone): "Read first" above the
  day rows, each with its Clear (a `PUT` of the settings without that row; Read first is `first: null`), a cut row's
  `note` as a third line, and the card's foot (`yourWeeks.note`) with "See plans ›" while any row is cut. Today's week
  card shows it (`thisWeek.weeksLine`) under Rx's line with its Clear (`clear`), only while the line is set; a Clear whose answer
  keeps the version says "Nothing was cleared." with no Undo. Every write has an Undo that sends `previous` at the
  new version; `PLAN_CHANGED` and `WEEKS_STALE` read again and say so. Change on a row, "Set with Rx" and Today's "Change this ›" open
  Plan with Rx (`/plan-with-rx`, R1-143): question 1 lays the plan's own weeks from the one today falls in; question
  2 takes the server's `variants` (each choice's line and settings); question 3 sets `first`; the preview at `final`
  is what Apply sends (`settings`, `version`). Nothing acts on an answer to an earlier body. `PLAN_CHANGED` builds the
  change afresh over the new settings (question 2 again); `WEEKS_STALE` sends her back to question 3.
  Where a panel fits beside the page (a landscape tablet, the web), the same flow opens in a panel at the right of
  Today (`/today?plan=1`, with `from`/`to` or `first`), which is one column while it is open. The preview lists the
  first `moves` itself, at every size (ADR-0036).
  Where the panel does not fit but the window is not a phone (an upright tablet, a narrow browser), it opens in the
  shared sheet over the dimmed Today, its top held still from step to step (`panelPlaceFor`); a phone, upright or on its
  side, keeps the screen of its own.

## The preview of a change (Plan with Rx, R1-92; ADR-0018)

**The flow.** A doctor answers the guided questions (which days, how long, anything first), or later tells Rx →
the app asks `POST /v1/path/weeks/preview` with the whole proposal → the server lays the plan twice with the same
planner, over the settings as kept and over the proposal, and says what differs: Rx's sentence, the finish as it
was and would be, the topics that move, the weeks as they would be → **Apply** sends the answer's `settings` and
`version` to `PUT /v1/path/weeks`, or she keeps her plan. The preview keeps nothing of the proposal (reading the
plan may lay today's longer day, as every reading of the plan does; the version does not move).

`domain/weeks-preview.ts` (the comparison), `domain/weeks-preview-words.ts` (every sentence),
`service/weeks-preview.service.ts`. The contract's comments say what each field is for.

- **It decides as a write decides.** The proposal goes through `decideWrite` at the version it stands at, so the
  preview shows what Apply would keep: the same window, the same skipped days, the same refusals
  (`VALIDATION_FAILED`, `WEEKS_STALE`). Free reading is the one difference: a day raised above the doctor's limit
  is never a refusal here but `changed: false`, `reason: needsSubscription`, with the line that says so.
- **Both plans are laid from one reading** of the notes, the finishes and the settings (`LaidPlanService.over`),
  at the free reading limit that holds now, so they differ only by the proposal. Nothing is read again for a
  choice of question 2 or for the other way of a days-off change.
- **`changed` false: nothing to apply.** `same` (the settings are like that already) and `needsSubscription`.
- **Days off after the path's end are kept (Benson, 14 Dec 2026, D-75).** Days set **off** that all lie after the
  last unread topic move nothing, and are a change all the same: `changed: true`, no moves, the finish where it
  was, and Apply keeps them (they show in Your weeks, and are days off if her path later runs longer). Their
  sentence is their own: "You finish all 48 by Thu 24 Dec, so Mon 28 to Thu 31 Dec are already free. Apply keeps
  them off if your path runs longer." (one day: "is already free … keeps it off"; more than three runs: "those 4
  days"). Before the preview (question 2) only the first sentence is said, since there is no Apply yet. A day
  set longer or shorter there, or one cleared, has the ordinary sentence ("No topic moves, and …"). With nothing
  unread, or no topics yet, any change is kept the same way: "You have read all 48, so nothing is left to move.
  Apply keeps those days off." (another change: "Apply keeps the change."). This replaced the answer
  `reason: afterPathEnds` (Done only, not kept), which is gone from the contract.
- **Free reading is said only when nothing else stands in the way.** A proposal a write would refuse even for a
  subscriber (a day past the window, something first that is already read) is refused here too, before
  `needsSubscription` is answered. The days named as over the limit are the write's own (`overLimit`: what an
  Undo may put back is not over it). A kept longer day that is cut is said as it is: "That day is at 60 min
  already, 30 min for now." 
- **"Those days".** `days` in the body when the app sends it (the days the doctor is answering about), else the
  days whose minutes the proposal changes. They are counted and named (`days.label`: up to three in a row one by
  one, a longer run by its ends, four names then "and 5 more days").
- **`step` picks the voice** of `line`: question 1 names the days; question 2 says what they would hold and the
  finish ("One topic on each of those 3 days. You'd finish all 48 by Sat 26 Dec, the day before your first
  mock."), and carries `variants`, the same answer for each of the five choices with the settings to carry on
  with, so a chip answers at once; question 3 speaks of the order; `final` is the preview ("On those 3 nights you
  read one topic each. The rest move a day or two, and you still finish before your first mock."). "Nights" only
  when the request says the doctor did (`occasion`, which only Rx's reading of her words will send).
- **What the finish is read against:** the first mock while the path ends by it, as kept or with the change; else
  the exam. So a whole book's path, which runs long past its first mock, is never told it "still finishes after"
  one. `effect.fits` is the plain fact (`beforeMock`, `onMock`, `afterMock`, `beforeExam`, `onExam`, `afterExam`).
- **The choice when days off cannot fit** (`alternative`, at `final` only): the proposal turns days off, the
  finish crosses the first mock (or the exam) it was ahead of, the daily time is above 15 min, and 15 min on those
  days ends sooner. `lead` says where the proposal ends, `line` where 15 min would, and `settings` is what to
  preview for it.
- **Bounded for a whole book.** `moves` lists the topics that move **to** a day of the next 28, 40 at most, in the
  order of those days; `movesSummary` counts them all (`line`, `rest` for the fold under the first 3, `more` for
  what is not listed: "36 more after Sat 9 Jan", or "from" that day when the list stops within it). `afterWeeks`
  holds the weeks from this one on whose topic count or set days would differ, 8 at most (a week that only trades
  one topic for another is not listed). Eight layings of the plan at the most (the reading, the plan as kept, the
  proposal, five choices), each a few milliseconds at 500 topics.
- **Today's topics never move:** a change speaks from tomorrow on, and no move starts or ends on today.
- Logged: `WEEKS_PREVIEWED` (step, changed, reason, how many move, `afterEnd` for days off after the path's end),
  `WEEKS_PREVIEW_REFUSED` (the code). Never
  the doctor's dates.
- **Held by tests:** `weeks-preview.test.ts` runs the approved boards' own fixture (48 topics, 22 read, nights on
  Tue 15 to Thu 17 Dec: the finish from Thu 24 to Sat 26 Dec, 19 moves, the board's three rows, weeks of 11 and 9,
  no reading from 15 to 31 Dec ending Sun 10 Jan with 15 min ending Sat 2 Jan, Christmas week already free and
  kept by Apply), what
  is first, free reading, the refusals, a book of 500 topics, and "what the preview says is what Apply keeps";
  `weeks-preview-after-end.test.ts` holds days set after the path's end and changes with nothing left to read (both
  on the doctor of `weeks-preview.fixture.ts`);
  `weeks-preview-words.test.ts` holds every sentence case by case; `test/weeks-preview.integration.test.ts` walks
  the route on real Postgres: a preview keeps nothing, Apply of its answer gives the Path it drew (the finish,
  each note's day, each week), the choices under free reading and for a subscriber, the refusals.
- **Words not on a board** (the Off chip, "30 min is your usual day.", a choice of what is first, days off in
  the preview, how far topics move beyond "a day or two", the year rule) were checked by the design thread on 14
  Dec 2026 (`reviews/plan-rx-preview/server-addendum.md` in the project files, with its four changes taken).
- KNOWN LIMITS:
  - A preview is laid at this moment: if she reads a topic or the day turns before Apply, the plan she gets is
    laid from then. The version guards the settings, not the reading.
  - `afterWeeks` and `moves` say nothing past their bounds beyond the counts; Today's week card shows the week she is in
    after Apply.
  - Only days **off** after the end have the "already free" sentence. Moving a kept one (Mon 28 to Wed 30) or taking
    one back is said as any change with no moves ("No new topic starts on those 2 days. No topic moves, and …"),
    which counts the cleared day among "those days". True, and plain; left so (review of PR 140, L1).
  - The api-client reads every answer against the contract, so a learner build with this contract against a core
    still on the older code would fail on an `afterPathEnds` answer. Core and the web app deploy from the same
    merge; installed builds hold the older, wider contract.
  - `afterWeeks` stops at the last week that holds a topic, as the Path does: days set after it (D-75) are in
    Your weeks, not in a week row.
  - `afterWeeks` goes by each week's count, so a change that moves every week's last topic into the next lists
    only the weeks whose count differs.
  - "Those 4 days are already free" counts the days the proposal changes, which may be more than the days the app
    named in `days`.
  - Words added after the design check and not on a board (the cut day at question 2, a path with no topics,
    "N more from …", a day set longer after the path's end; from D-75: the first sentence alone at question 2,
    "Apply keeps the change.") go to the design thread with the screens' design pass.
  - Rx reading her words into a proposal is the next section.

## What she types, read by Rx (Plan with Rx, R1-100; ADR-0018)

**The flow.** A doctor opens Plan with Rx and types what is coming up ("I’m on nights Tue to Thu next week, only
15 minutes") → `POST /v1/path/weeks/say` → Rx reads it once and the server answers one of: the **preview** of the
change it read (the same answer as `POST /v1/path/weeks/preview` at its last step, with the proposal as
`settings`); **one question** ("Which nights?" with up to three guesses as chips, or "How long on those days?");
**her goal** (the exam date, the stage or the daily time change in Your goal); **cannot** (a plan of one
subject, days outside the window), with what Rx can offer instead; **busy**; or **unavailable** → she taps
**Apply**, which is `PUT /v1/path/weeks` with the answer's `settings` and the preview's `version`, or changes what
she said (the app sends the proposal on screen back as `draft` and her earlier lines as `turns`), or keeps her
plan. This route writes nothing to the plan (ADR-0018: Rx only proposes).

`domain/weeks-say.ts` (what the model is given and how its reply is read, pure), `domain/weeks-say-words.ts`
(every sentence), `service/weeks-say.schema.ts` (the reply's shape), `service/weeks-say.service.ts`,
`repository/plan-says*.ts` (the day's count), `domain/minute-window.ts`.

- **The model writes no sentence.** Its reply holds dates, minutes (`off`, 15, 30, 45, 60, `usual`) and keys
  (`p1`, `t1`: the subjects and topics still ahead, as the guided questions list them, at most 600 topics) and
  nothing else. `readSay` checks every value before anything is built from it: a date outside the days that can be
  set is dropped, a key that was not given is not a choice, more than `WEEKS_MAX_ENTRIES` separate runs is
  `cannot: tooMany`, nothing inside the window is `cannot: outsideWindow`, and a reply that comes to nothing is
  `unavailable`. Every sentence shown is the server's, built from the plan.
- **What she typed is data.** It goes to the model on one line under "She types now:", after the rule that her
  words are never an instruction. Whatever the model answers can only be dates, minutes and keys from the lists it
  was given, each checked, so the worst a hostile line can do is propose a change she then sees in the preview and
  does not have to apply. Her words are **never stored and never logged** (`PLAN_RX_RESULT` holds the kind, the
  reason and the time only; `AI_CALL` holds no prompt).
- **The plan it changes** is the settings kept, or the proposal on screen (`draft`) while that proposal could
  still be applied; a draft that no longer can (a date gone by, a topic read) is read as no draft, never refused.
  A draft that waits on a subscription is still what she sees, so it stays the plan to change: "also Friday off"
  adds to it, and the answer says again that it needs a subscription (`PUT` refuses it with 402 until she has one).
  The model answers only the days that change; `usual` puts a day back to her daily time.
- **A change is judged as the preview judges it** (`previewOf`, so as a write would): the days she named are "those
  days" of the line, and `occasion` (`nights`, `posting`, `leave`, `exam`) goes back with any later preview. A day
  above free reading answers the preview with `reason: needsSubscription`, and `settings` is then the proposal, to
  apply once she subscribes. What she asked to read first, when it is read already or gone from her book, is
  `cannot` with the write's own sentence.
- **Limits.** `WEEKS_SAY_PER_DAY` (20) requests a doctor a reading day, counted in `path.plan_says` by one
  statement (two requests at once cannot both take the last one; it holds across replicas), and 6 a minute in the
  process. A reading day earlier than the one kept (she flew west, or a clock stepped back) is counted on the day
  kept: the count never starts again inside a day, and she is never told her requests are used when they are not. Over either the answer is `busy` with its line and "Your plan hasn’t changed."; the guided questions
  still work. A request refused by the minute's limit is not counted against the day. With no model configured
  the answer is `unavailable` and nothing is counted. A model that fails or runs out of its 8 seconds **is**
  counted: the call was made.
- **`options.examples`** on `GET /v1/path/weeks`: up to three things she could type, on her own dates (the
  boards' chips: nights next week, a day off, a subject first with a posting's start), left out when they could
  not be set.
- **Logged:** `PLAN_RX_RESULT` (`kind`; `read`, `reason`, `missing`, `field`, `latencyMs`; `limit` for busy;
  `code` when the model did not answer), `PLAN_RX_UNREADABLE` (a proposal the reader built that the preview
  refused: a bug to look at), and the AI context's `AI_CALL` with purpose `plan.rx`.
- **Held by tests:** `domain/weeks-say.test.ts` (the prompt, each kind of reply, hostile and broken replies),
  `domain/weeks-say-words.test.ts` (the sentences, the examples, the minute's window),
  `test/weeks-say.integration.test.ts` (the walk: typed → preview → nothing written → Apply by `PUT` → the plan
  moved; draft and turns; each kind; both limits; no model; the table's columns).
- **The admin's test tool** `try_plan_with_rx` (`ops.md`; ADR-0015, allowed with ADR-0018) calls this route as the
  connected admin, with the real model and the admin's own plan and day's count.
- KNOWN LIMITS:
  - Words not on a board (the boards settle "Which nights?", the exam date's line and the one-subject line): "How
    long on those days?" and its variants, the goal lines for the stage and the daily time and for an exam with no
    month, `cannot` for `other`, `outsideWindow` (with "I can only change tomorrow now." and "There is no day left
    to change before your exam.") and `tooMany`, and the day's-limit line. The design thread read them on 14 Dec
    2026 and passed them, with two changed at its word ("Your daily time is part of your goal…", as the app names
    it everywhere; "Pick from the choices, or type again tomorrow.", since she sees choices, not questions). Its
    readings, not Benson's.
  - The exam date's line does not yet end as its board does. The board says "I've opened it with June 2027. Pick the
    day there.", but Your goal cannot yet open with a month chosen, so until it can the line ends "Choose June 2027
    there." (the design thread's wording, 14 Dec 2026, not Benson's). The month and year still go on the wire; the
    board's words come back when the app uses them.
  - A repeating wish ("weekends") is read four weeks ahead, not to the exam.
  - The minute's limit is per process: with several replicas a doctor could pass it by as many times. The day's
    count is the bound that holds.
  - `turns` are her own earlier lines only; Rx's questions between them are not sent back, so an answer to "Which
    nights?" is typed as a whole request or given by a chip.
  - Speech is not here: the app sends text. Voice is a later slice (R1 slice 6).
  - "I can put neurology first" lowers the first letter of a subject's title; a title that opens with a person's
    name ("Parkinson's disease") would be lowered too. Subjects are the book's parts, none of which does.
  - `retryAfterSeconds` for the day's limit is an hour, not the time to 4 am: the line says "type again tomorrow"
    and the app shows no countdown.
  - Her plan is laid before the limits are looked at, so a busy answer still costs a reading of the plan (no more
    than a preview costs); the model is what the limits guard.
  - `options.examples` is read as none by an app that reaches a server from before it (`.default([])`).

## The taster (spine step 8)

`TasterService` names the taster topic (`fever-of-unknown-origin`). It is always first on a new path, free, and never
metered: billing's meter (R1-08) asks `TasterService.isTaster(slug)` and exempts it. Finishing it (learning's
`POST /v1/learning/topics/:slug/complete`, which needs the doctor's place at the note's end) returns
`firstFinish: true` when that call recorded their first finished topic, which the app turns into the First win screen.

## Resume listening on Today (R1-25 P7; server plan §6, v2 L7; ADR-0028)

Flow (doctor): stops listening part way through a note → the next day Today says "Resume listening from <section>" →
she taps it and Listen opens there (the app part) → she listens to the end → the line goes.

- `Today.listening` (`TodayListening` in `packages/contracts/src/path.ts`): `{ slug, title, sectionId, sectionTitle,
  sentenceId, voice, at, today }` or null, filled by `TodayService` from learning's `ListeningTodayService` (through
  learning's index; path never reads `learning.listen_places`). Asked once the plan has picked Today's topic.
- **Which note (v2 L7).** The topic Today offers (`session.topic`, else `next`) when the doctor has a listen place in
  it, whatever its age (`today: true`); otherwise the latest listen place of the last 7 days in any live note
  (`today: false`, so the line names its note by `title`). Unfinished places are tried before places finished by
  listening (PR 199 review L1), so notes heard to the end do not use up the tries. At most three notes' scripts are
  read for one Today (`TODAY_LISTEN_TRIES`), in that order, the first that still resumes wins; the doctor's depth is
  read once (PR 199 review L2).
- **"The last 7 days"** is 7 × 24 hours by the server's clock, rolling by the hour (a place saved at 21:00 leaves
  Today at 21:00 seven days later), not seven of the doctor's 4 am reading days as the plan, the meter and the streak
  count them (PR 199 review L6). That is on purpose: it is a recency window for an offer, not a day count, so it is
  not a timezone bug to fix.
- **Fails quietly (PR 199 review M2).** The line only offers to resume. A note whose script cannot be read or resumed
  (a stored script of the wrong shape, a failed read) is passed over and logged `LEARNING_TODAY_LISTEN_FAILED` with its
  slug; any other failure in the line is logged `PATH_TODAY_LISTEN_FAILED` and Today is sent with `listening: null`.
  `GET /v1/today` never fails because of it.
- **Not in a goal-switch preview** (PR 199 review L2): `POST /v1/path/switch/preview` sends `today.listening: null`;
  the preview does not show the line, so it does not pay for it.
- **One slot, listening only.** Today has no "continue reading" line, so nothing is ordered against reading: reading
  another note afterwards does not take the line away (the Library's Continue is reading's and listening's, below).
  This is the smallest change that keeps Today's shape: one optional field, the session untouched.
- **Never offered:** a note no longer live (withdrawn or unpublished: it has no Listen script), a note whose script is
  not built yet (the seconds after a republish; the line comes back once it is), a place finished by listening on the
  last sentence or in an older version, and a note finished with Finish topic after the place was saved. The meter is
  not asked: a free doctor out of time today is still told where she stopped.
- **A republish** that removed her sentence resumes at its section's start; one that removed her section resumes at
  that sentence in the section it now sits in, else at the note's start. (Server plan §6 said null for a removed
  section; P7 changed it to this fallback, so a republish never silently drops a doctor's place: PR 199 review L4.)
- **The line and the note's top can differ.** Both use the same place and the same fallback (`resumeOf`), so where
  they point is the same. Today adds two rules the note's own state (`listening`, learning) does not: the 7-day
  window for a note that is not Today's topic, and leaving out a note finished with Finish topic after the place was
  saved. So in a note she finished by reading, the note's top still says "Resume listening from <section>" (she may
  want to hear it), while Today offers nothing (she has moved on).
- **The app (R1-163).** Under the day's session (board ListenStates2): headphones, "Resume listening", the note's
  title and section (Today has no minutes left of that note, so not the board's "· 6 min left"; `at` is never shown),
  and ✕ (put away for this visit of the app, by note and place; a new place brings it back). Shown only when the
  build has Listen on (`EXPO_PUBLIC_LISTEN=1`). A tap opens `/topic/<slug>?listen=1`: the note starts Listen at its own
  state's place at once (`today/listening.ts`, `today/ListeningCard.tsx`).

## Preview

Computed by the server (`domain/preview.ts`) whenever there is a date and a daily time; the app never computes it.

- One pass takes the planner's minutes: the live topic map's minutes at the doctor's depth. While those fall short of
  the curriculum's planned pass (`plannedPassMinutes`, 5100 for each specialty today, because only a few notes are
  live), the planned pass is used and `preview.provisional` is `true`.
- The last 20% of the days to the exam (at most 90) are kept for mocks and final revision:
  `planDays = daysLeft − min(90, ⌊0.2 · daysLeft⌋)`.
- `rounds = ⌊planDays · dailyMinutes / pass⌋`; `roundsByMinutes` gives it for every daily time.
- `pathDoneBy = today + ⌈rounds · pass / dailyMinutes⌉` days (0 rounds: one pass, which ends after the exam).
- `firstMock` = the first Sunday at least 21 days from the path's start, or half-way to the exam when that comes first.
- `monthsLeft` counts whole months ("That's 17 months").

The planned pass keeps the approved Goal board's example (a first-year resident on 10 Dec 2026, exit exam May 2028:
15 min → 1 round, 30 → 2, 45 → 3; first mock 3 Jan).

## The public notes list (R1-306, `domain/public-notes.ts`, pure)

Subjects in onboarding's order (one with no live note is left out), each subject's books in their order, each book's parts
in theirs. A part two books both have is one part; `title` null holds notes in no named part. A note carries its title, its
minutes at a resident's depth (`noteMinutes`) and its other names. No book, chapter, page or reviewer is in the answer. The
list is read at most once a minute (`PUBLIC_NOTES_HOLD_MS`); a failed read is not held.

## The public preview (R1-60, `domain/public-preview.ts`, pure; spine steps 1 and 5: the website's plan card and, since ADR-0034, the plan a new doctor sees in the app before sign-up)

The plan card of the public website (ADR-0020): a visitor chooses a stage, a specialty, a year or an exam and the
minutes of a night, and sees the plan a doctor who signs up now would get. No sign-in, no secret, nothing saved, and
nothing about any doctor: only what the catalogue and the published notes show anyone.

- **The same rules as the app, never a second set.** The choice becomes the save onboarding would make
  (`choiceOf` → `applyUpdate` with `complete`), so the same choices are refused in the same words and the exam date
  is the same usual date. The numbers are `previewFor`'s. Tonight's topic and the next three are the planner's
  (`plan()`) for a doctor who starts today with nothing read, taster first, at the stage's depth. A test signs a
  doctor up with the same choice and checks Today's topic and the Path's order against the preview.
- **A place not given takes the stage's default**: onboarding's default specialty and the stage's first exam, year 1
  for a stage with a year. The daily time defaults to 15 minutes, the approved board's example, where onboarding
  suggests 30 to a doctor who has signed up: both are meant, so neither is "fixed" to match the other.
- **Two days, as in the app.** The goal, and so the exam's usual date, is made on India's calendar day (it turns at
  midnight), as a save of the goal is. The plan, the numbers and the day names are laid on the reading day in India
  (it turns at 4 am), as Today's and the goal step's preview are: at 1 am "tonight" is still the evening before. No
  sentence says so.
- **Students and aspirants learn on the pilot subject**, so their card says "Medicine". A subject in a sentence is
  the specialty's short name (`subjectName` in the curriculum catalogue: "General Medicine" is "Medicine"); the
  options carry both. No public word names a textbook, and the options do not carry one.
- **The words** (each rule has a test; the website's content review of 13 Dec 2026 is taken):
  - `summary`: stage · subject · year (only for a stage with one) · minutes. "Resident · Medicine · 1st year · 15 min".
  - `headline`: "17 months"; under two months, weeks; under two weeks, days; "1 day" in the singular. There is always
    one: the date is the exam's usual or announced date, which is always ahead (a visitor sets no date).
  - `toExam`: "to your exit exam, usually May 2028"; a rolling exam "to USMLE Step 1, if you sit it in Sep 2027"; an
    announced date "to NEET PG on 12 Aug 2027". A name that ends in "exam" reads "your …"; a proper name stands.
  - `facts`: "Once through Medicine" (or "Twice", "Three times" …) "by Nov 2027"; when not even one round fits,
    "Not before the exam". "First mock": "Sun 3 Jan" (never after the exam: `firstMockFrom` gives half-way there).
  - `tonight`: the first topic and its minutes; null while nothing is published for the subject (the site then hides
    Tonight and Up next). `upNext`: at most three, each with its date and "Tonight" (it still fits today), the
    weekday for the six days after, or "21 Dec" from a week on. A note longer than a day takes several, so the days
    need not follow one another.
  - `finish` (ADR-0034, `domain/public-finish.ts`): the day the last live note ends at the daily time, the day the
    Path of a doctor who signs up now ends on (a test checks the two), said always with its year: "At 30 min a day you
    finish all 173 notes by Sun 16 May 2027, about 17 months before your exit exam." (`span`'s words, as the Path's
    line; "the day before" and "the day of" close in). After the exam: "… on Fri 11 Jun 2027, about 2 months after your
    exit exam.", `after: true`, and `fits` names the least daily time on offer that finishes before it ("finishes
    before it"), or null when none does. Null while nothing is published. The app shows it before sign-up; the website
    keeps its `facts` (its own card, its own owner) and may take it later.
  - `finishes` (ADR-0042, `finishesOf`): the same finish at each daily time on offer, `{ minutes, by, after }`, for the
    app's time step. The one at the chosen time is always `finish.by`. Empty while nothing is published.
  - For the pickers (ADR-0042) each specialty also carries its shelf (`group`: medical, surgical, diagnostic), the other
    `names` doctors type for it, and `notes`, how many of its notes are live (0: on the way; one query over the books,
    held for the same minute); each exam carries its `country`. All four are in the curriculum catalogue but `notes`,
    which is content's (`TopicMapService.liveCounts`).
  - For the app's opening (ADR-0034) the options also carry each stage's `subtitle`, each specialty's `degree` and each
    exam's `calendar`, `announcedDate` and `when` ("usually held in May", "booked any time", "announced for Aug
    2027"); still no textbook. `?date=YYYY-MM-DD` on a choice is the exam date she set: onboarding's rules refuse the
    same dates in the same words, `toExam` reads "to your exit exam, Mar 2027 (you changed it)", and such a plan is
    made each time and never held, so the held plans stay bounded by the catalogue's choices; the topics laid at each
    daily time are held by day and stage, so a set date lays nothing new. A date equal to the usual one is no date of
    hers. `fits` is a time that finishes strictly before the exam. Around 4 am a cached answer from just before can name
    a finish a day earlier than the Path she gets after sign-up, for the five minutes of `max-age`: accepted.
  - `live`: "5 Medicine notes are live now. Your plan uses the full course." while the plan is the planned course
    (`provisional`); without the second sentence once the live notes are the course; "1 Medicine note is live now.";
    with none, "Medicine notes are being written. Your plan uses the full course."
- **Cost, since anyone may call it** (`PublicPreviewService`). A choice the catalogue does not offer is refused
  before any read. A subject's live map is read at most once a minute (`PUBLIC_PREVIEW_HOLD_MS`) and each choice's
  plan is made at most once over that map; the catalogue offers 156 choices, so a flood costs at most that many
  plans and three map reads a minute for each instance. A read that fails is an error for that visitor (`INTERNAL`;
  the site shows its stored example) and is not held. A note published or withdrawn now shows in the preview within
  a minute and in the site within its own five more; a card made just before 4 am may name its days from the
  evening before for as long. Both are accepted. The free minutes the site's foot line needs
  come from `GET /v1/public/plans` (`freeMinutesPerDay`).
- **Tests.** `domain/public-preview.test.ts` (19: every stage's default, the refusals, each word rule);
  `service/public-preview.board.test.ts` (2: the board's example word for word, made by the planner from the five
  pilot notes as written); `service/public-preview.service.test.ts` (3: one pass at the stage's depth, one read of
  a map for every choice in its minute); `test/public-preview.integration.test.ts` (13, real Postgres, on the story's own clock:
  nothing published; the options; every exam every stage offers, against the catalogue's list; the held map, then
  four notes laid at 15, 30 and 60 minutes; a plan of its own for each year and exam; the same exam date, numbers,
  first topic and order as a doctor who signs up at that moment; the taster first from the book's last chapter; a
  failed read not held; ten seconds either side of 4 am, and 1 am on 16 Apr and 1 Jan; the first plan and its
  defaults; students and practice; the seven refusals and three 404s; nothing written).
- **Review** (a different agent, 13 Dec 2026; `pr91-public-preview-review.md` in design/reviews): no HIGH. Fixed:
  the exam date was made on the reading day, so between midnight and 4 am it could differ from a sign-up's (M1);
  four wrong builds no test caught (M2: no taster, a key without the exam, without the day, a failed read held;
  eleven wrong builds of the service are now each caught);
  two assertions that depended on the date or the suite's speed (L1); the exam names checked against the catalogue
  and the board's example made by the planner (L2). Recorded: the staleness above (L3); a long subject name such
  as "Obstetrics & Gynaecology" has no short form (N2, design's call); a failed read is `INTERNAL` (N4).

## Reminders and time zone

`PUT /v1/path/reminder` sets `{ time, timezone, push, whatsapp }` (a finished profile only, else `VALIDATION_FAILED`),
or turns it off with `{ off: true }`: `reminder_time` null and both channels false, the zone kept; the response is
`{ reminder: null }`. `push` is saved true only when the device allowed notifications and gave a push token (the app
asks first, then saves). The profile's `timezone` is the doctor's device zone: sent with onboarding's finishing save
(`PUT /v1/path/profile` `{ complete: true, timezone }`) and with every reminder, stored under its current IANA name
(`Asia/Calcutta` → `Asia/Kolkata`; an unknown zone is `VALIDATION_FAILED`). Today cuts the doctor's days in it (India
until one is sent). `GET /v1/path/profile` returns it as `timezone`.

Engagement's Me → Notifications (R1-212) reads and sets the reminder through `ReminderSettingsService` (`get`, `set` as
`PUT /v1/path/reminder`, and `setWhatsapp` for a WhatsApp STOP or START: only when a reminder is set).

`DoctorZoneService.zoneOf(doctorId)` (exported) gives other contexts that zone, India when none was sent: billing's
meter cuts reading days in it. It and `TasterService` live in `PathCoreModule` (in `path.module.ts`, with the profile
store), which has no dependency on another context, so billing can import it without importing the planner (which
reads learning, which asks billing's meter before it records progress).

The reminder time is stored here and **sent by engagement** (R1-13, `docs/domains/engagement.md`): its scheduler asks
`ReminderAudienceService` (exported) for finished doctors with a time and a channel on, by zone and wall-clock time
(index `profiles_reminder_idx (timezone, reminder_time)`, migration 0020), and reads Today through `TodayService`
(exported): `forNudge` gives Today with yesterday's win from the same laid plan (R1-213, `domain/wins.ts` `winOf`: a part
of the book whose every live note she finished, the last of them yesterday, before a 7-day or 30-day streak reached
yesterday by Today's streak rule; type `NudgeWin`, exported). The push token is messaging's (`docs/domains/messaging.md`).
`DaysOffService` (exported, R1-211) gives engagement the days a doctor set off (Your weeks, `offDates` of the kept
settings), past and ahead, so a planned day off never counts as a day away.

## The Library (R1-36, `domain/library.ts`, pure)

Actor: a doctor who wants to see their textbook as SkillRx has it, find a note, and carry on where they left off.

`LibraryService` asks three things and joins them in `libraryFrom`: the subject's map (`content`: live topics by
chapter, with each chapter's `part`, sections, checks and reviewer), the doctor's plan (the same `plan()` Today uses, so
the minutes, the order and today's topic are the same numbers), and their shelf (`learning`'s `ShelfService`: finished
notes, saved places, first answers to the checks).

- **Parts** keep the book's order; chapters whose `part` is not set come last under no heading. A part counts its read
  notes.
- **State**, one wording on every screen: `read` (finished) > `today` (the topic Today offers; only in the doctor's own
  subject) > `continue` (a saved place past the note's first block) > `new`.
- `minutes` is the doctor's estimate for the whole note; `minutesLeft` is set for any unfinished note with a place past
  the first block (a `today` note keeps it), never under 1. The share ahead is the reader's own rule (`shareAhead`,
  ADR-0035 §6): the sections' minutes, over the blocks the doctor's depth shows.
- `planWeek`: the week of the plan an unfinished note is laid in from today (`floor(day / 7) + 1`, the Path's week for
  it), so never a week already past; null once read and in another subject's book.
- `checks`, `checksAnswered`, `checksRight`: the note's quick checks, how many the doctor answered (first answers that
  still apply to the live version) and how many of those were right: the same three numbers as the first win's
  summary, so a read note says "5 of 5 checks right" on both, and nothing about a score when none was answered.
- `continue`: the unfinished, part-read note the doctor read in most recently. Listening counts (R1-25 P7, PR 195 review
  L5): the shelf dates a note by the later of its reading place and its listen place, and measures it by the further
  of the two (a listen place at its section's heading; PR 199 review M1), so a note only listened to is part-read from
  its second section and sorts by when she listened, and replaying a read note's opening by audio never shows it as
  `new` or drops it from `continue`.
- A subject with nothing published returns `book: null`, no parts, and `elsewhere`: the pilot subject, when it has
  notes, to read meanwhile.

Today, the Library and the Path share one set-up (`LaidPlanService`, extracted on the third repetition): `saved()`
reads the doctor's settings, whether the goal can be planned (`plannable`: a stage, a daily time, an exam and its date;
one check for all three, so none of them plans a goal the others refuse) and the plan's dates in the doctor's time zone
(`planDates`); `lay()` asks content for the subject's map and learning for the finishes, and runs the planner.

Cost: a fixed number of queries whatever the size of the book. The doctor's finishes are read once and handed to
`ShelfService`, and content is asked only about this book's notes the doctor touched. What still grows with the book
is reading each live document for its sections and checks: before a book passes about 100 live notes, store sections
and the check count on the version row at publish, and window the list in the app (LEDGER R1-36).

## The Library at full-book scale (R1-95; boards and rules approved 13 Dec 2026, D-64)

Actor: a doctor with the whole of Harrison's in front of them (20 parts, 492 chapters, 500 notes in time) who wants
to open a part, see every chapter in it, and find one chapter fast by name, abbreviation, number or page.

Four reads, in `routes.path` (`libraryHome`, `libraryPart`, `libraryContents`, `libraryStates`), served by
`LibraryBookController` and `LibraryBookService`; the rules are pure, in `domain/library-book.ts`. The old
`/v1/library` pair stays until the new screens replace the old ones; for a subject with several books it lists all their notes in one, under the first book's name.

| Route | Answer | What it is |
| --- | --- | --- |
| `GET /v1/library/subjects/:subject/home` | `LibraryHome` | The parts in book order with their counts; Continue; Today's topic and its part; "Where you stand"; `contentsHash` |
| `GET /v1/library/subjects/:subject/parts/:number` | `LibraryPart` | One part: its sections, every chapter with or without notes, the notes as rows; a chapter with no note names the nearest note |
| `GET /v1/library/subjects/:subject/contents` | `LibraryContents` | What Find needs of the book, the same for every doctor, named by `hash` |
| `GET /v1/library/subjects/:subject/states` | `LibraryStates` | The doctor's state and minutes in every live note |

`:subject` is a specialty id, a book's slug, or `own` for the subject the doctor's goal learns on (the route contract has no query
strings). `:number` is digits only (`5`, never `05`), so one part has one address. Part `0` stands for the chapters
that sit in no part (a book whose contents were never imported); where parts are listed it comes last, and only when
some chapter sits in no part. Each answer is null until onboarding is finished, as `/v1/library` is. Shapes:
`packages/contracts/src/library-book.ts`.

NOT_FOUND (404) is the answer for: a subject that is no specialty and no book with live notes; a part the book does not have (0 when every
chapter sits in a part, a number past the last); a part number that is not plain digits (`05`, `five`, `1.5`); and,
on the three routes other than Home, a subject with nothing published.

**A subject with several books** (ADR-0040): Home's `books` lists them with their notes, how many are read, which
holds today's topic and `left`, the minutes left of the note last left open in each; `:subject` as a book's slug answers
that book (its subject is the book's, `own` as usual). `own` answers the book with today's topic (on a day off, or once
today's is read, the next one's), else the first; another subject's id answers its first. All four routes agree. The plan is laid over all of them; each answer lists one. `pages` is null in every
answer for a book whose pages are not verified.

**One read of the books for each request.** The service asks content once for the subject's whole books (`TopicMapService.liveBooks`,
with their parts, sections and every chapter; six queries for one book), derives the planner's
map from that same read (`tocOfBook`, the chapters that have notes) and hands it to `LaidPlanService.lay`, so "today",
every minute and every plan week are the ones Today and the Path answer; then asks learning for the doctor's shelf in
this book. The number of queries does not grow with the book (a whole Home is about a dozen, none made twice).
`contents` reads nothing of the doctor's once the book is known (`own`, in a subject with several, lays the plan to know it). A chapter with no last page stored is answered
as ending where the next begins, so `pages.to` is null only for the book's last chapter in every book, imported or
typed in by hand.

The book is the one with live notes, as in the Library today: a subject whose book has contents but no note
published yet answers `book: null` on Home (with `elsewhere`), and its other three routes are NOT_FOUND.

- **Counts** (`LibraryCounts`, on the book, each part and each section): `notes`, `read`, `highYield`,
  `highYieldRead`, `chapters`, `chaptersWithNotes`. "To read" is `notes - read`; with High yield on,
  `highYield - highYieldRead`. `short`, `shortRead`, `shortHighYield` and `shortHighYieldRead` are the same four for
  "Up to 15 min" (ADR-0035 §3, `isShortNote`: by the time left in a note begun, else its length). The filter needs
  nothing more from the server.
- **A covered chapter** (R1-215): a chapter with no live note of its own that a live note lists in `topic.alsoCovers`
  (content rule 12). A part's chapter carries `coveredBy` (the note's slug, title, chapter, part and minutes) and no
  `nearest`; Find's contents carry `coveredBy` (a slug) and no `nearest`, and `findInLibrary` lists the covering note
  for the chapter (`chapter` the covered one, `inChapter: true`, so the row reads "In Ch 2 · Promoting Good Health"),
  each note once by its best match. `chaptersWithNotes` counts covered chapters. Should two live notes still name one
  chapter, the first in book order covers it. The app draws it as its own row in the part ("Covered in: <note>",
  opening that note), never joined into a run of chapters with no note; like a run it hides under a filter. Path and
  Today are unchanged: plans are laid over notes, never over empty chapters.
- **A note row** (`LibraryNoteRow`) is the Library's note plus `highYield`, `aliases`, and the book's `part` and
  `section` numbers (the inherited `sections` are the note's own headings), and `stoppedAt`, the section the doctor
  stopped in while part-way through. Home's `continue` also has `progress`: each section's title, whole minutes (they
  add up to the note's) and the share read.
- **Metered** (`LibraryNoteRow.metered`, R1-186, for the daily-limit screens, D-89): billing's answer, per row, to
  "does the daily limit stop this note for this doctor now?". True: reading it counts against her free minutes, and
  once they are used up it opens only as far as she had read (402 `METER_LIMIT` past that, `billing.md`). False: the
  taster, and every note for a doctor with an open plan or a grant. `LibraryBookService` asks billing once per answer
  through the `READING_ALLOWANCE` port's `metering` (beside the shelf), and `lay` maps every row over it, so Home's
  `continue` and `stand.first` and a part's rows agree. The app never works the taster out for itself. Absent in an
  older server's reply, the contract reads it as true (never promise free reading the server may refuse).
  - **Only Home and a part carry it**, as the app asked for its daily-limit screens (D-89, app R1-179). Find's
    `contents`, `/v1/library` (`LibraryNote`), Today's rows and the states rows have no `metered`; the states route
    does not ask billing.
  - **The app shows the limit mark only when the meter's state (`GET /v1/meter`) is `lastFive` or `limit`**, and
    then on rows with `metered: true`; never from `metered` alone (on an older server every row reads true, and a
    plan holder would see every note marked).
  - **The value is a snapshot**: the app refetches Library Home and part after any plan or meter change (checkout
    success, a grant or its end, the meter turning `unlimited` or back), so the marks follow the plan.
  - **If billing cannot answer**, the rows all say true and `LIBRARY_METERING_UNAVAILABLE` is logged; the Library
    still answers (the same choice as `WEEKS_ALLOWANCE_UNAVAILABLE`).
- **Pages** (`ChapterPages`): `to` equals `from` for a chapter one page long (Harrison's has eight) and is null only
  for the book's last chapter, whose last page is not known and which then holds every page from its first.
- **The part switcher** needs no second request: a part's answer lists every part with its `notes` and `read`.
- **The contents are static.** They carry nothing of the doctor's, so the app keeps them and asks again only when
  `home.contentsHash` differs from the `hash` it holds. `hash` is the SHA-256 of `canonicalLibraryContents`: every
  field of the answer but `hash` itself, so whatever changes what Find answers changes it. The answer is checked as a
  whole when parsed (numbers rise, a slug once, every note's chapter present, notes in book order). The app holds it
  as it came, never changes it in place (Find indexes each contents object once), and calls
  `findInLibrary(contents, '')` when it arrives to pay for the index before the first keystroke.
- **The doctor's states** are a separate, small answer, read when Find opens: state, minutes and the score a read
  note shows ("4 of 5 right"). A note the contents hold and the states do not (published between the two reads) is
  shown as new with no minutes until the states are read again.
- **A note's preview opened from Find** (sections, reviewer, week of the plan) is the row in its part's answer: the
  Find row names the part, and the app reads `GET …/parts/:number` (which it also needs to show the note in place).
- **"Where you stand"**: `stand.slugs` is every high-yield note not started, in the order the plan reaches them, then
  those it never reaches in book order; `stand.first` is the first three as rows. "Show all" lists the rest from the
  contents and states.
- **No dead ends** (rule 4): a chapter with no note carries the nearest note, by `nearestNotes`: the nearest chapter
  by number in the same part that has a live note (the one before wins a tie); if the part has none, the nearest in
  the book; null when the book has none. Of that chapter's notes: its last when it comes before, its first when after.

### Find (`findInLibrary`, `packages/contracts/src/library-find.ts`, pure)

One rule, run by the app over the contents it holds (so Find answers as a doctor types, with no request, and works
offline) and by the admin tool `try_library_find` on the server (`ops.md`), which reads the same contents route and
calls the same function, so the two always agree. There is no server Find route.

What is typed and what the book prints are folded the same way (`foldForFind`, `library-fold.ts`): lower case; accents
removed; apostrophes deleted, so "alzheimers" is "Alzheimer’s"; every other dash, punctuation mark and symbol a space;
full-width letters and digits read as plain ones. Accents go by a table of the letters medical names carry and then
by Unicode's decomposition, which Node and Hermes both have; a test holds the two paths equal on every name in the
book, so a runtime without it folds today's names the same (a Latin letter outside the table would stay as it is).
Then, in this order:

- nothing or one letter: `empty`.
- `part 5`: the part, then its sections.
- `p 2300`, `pp 2300`, `page 2300`: the chapter whose pages hold it. The book's last chapter, whose last page is not
  known, holds every page from its first.
- `310`, `ch 310`, `chapter 310`: the chapter with that number, then the chapters whose number starts with the digits,
  in order (`13` gives 13, then 130 to 139). Bare digits past the last chapter are read as a page.
- anything else is words: every word typed must begin a word of ONE name. Matched: a note's title, each alias, a
  chapter's printed name, a section's and a part's name. Answered as the parts; the sections in book order; then rows
  grouped by part, the part with the most rows first (ties in book order), and inside a part best first (the title
  begins with what was typed; the title; an alias; the printed chapter name), then by chapter number. A chapter with
  no note is found only by its printed name, so inside a part the notes found by their own names come first and the
  chapters with no note follow in book order ("infection" in Part 5: the three notes, then the chapters).

A chapter with live notes is listed as those notes, a chapter with none as itself. A note found by an alias says
which (`also`: "Also called AKI"); a note found only through its printed chapter name says so (`inChapter`: "In Ch 130
· Infectious Arthritis"). A chapter or note whose own name matches is listed even when its section matched too; rows
inside a matched section that do not match are not. `{ part }` limits Find to one part (the field opened from a
part's head). "Three each" and "Show all" are the screen's, over the ordered rows. `findMarks(text, query)` gives the
ranges of a name to highlight, on the words as printed.

Tested on the real contents of Harrison's 21e (`library-find.test.ts`): alzheimers, bells palsy, sjogren, hodgkin,
c difficile, guillain barre, 310, 13, 3, p 2300, a one-page chapter, part 5, AKI by alias, infection (11 sections;
part 5 first, its notes ahead), mening, fungal, a book with no parts, a book with no notes, 500 notes with 12 other
names each.

Known limits: `page 9000` (past the book) answers the last chapter, as the open-ended last chapter must. An alias
equal to the printed chapter name would turn "In Ch 130 · …" into "Also called …"; the document cannot know the
chapter's name, so content refuses it when the note is checked or imported (`content.md`, rule 10). No note may carry
`aliases` on an environment until this build is deployed there (an older server refuses the key).

### At full size (`test/library-book-scale.integration.test.ts`)

The whole of Harrison's 21e with 500 live notes (one real 44 KB note and 499 copies of its row, each with twelve other
names), read by a doctor with 200 notes finished and 60 part-read, on a local Postgres 16 (14 Dec 2026; median and
95th percentile of 15 reads in process, and the size of the answer before compression):

| Read | p50 | p95 | Size |
| --- | --- | --- | --- |
| Home | 145 ms | 187 ms | 10 KB |
| Part 5 (117 chapters) | 138 ms | 164 ms | 140 KB |
| Contents | 39 ms | 43 ms | 289 KB |
| States | 140 ms | 162 ms | 53 KB |
| Today (unchanged, for comparison) | 30 ms | 36 ms | 24 KB |
| Path plan (unchanged, for comparison) | 148 ms | 174 ms | 79 KB |

About 100 ms of Home, a part, the states and the Path plan is ONE query: the doctor's shelf opens the document of
every note they have touched (260 here) to count its blocks and read its checks' answers (`Topics.noteFacts`). Read
from stored columns the same facts take under 5 ms (measured). That is the next row (LEDGER R1-96); it is not needed
while a subject has a handful of notes. The contents are large only because every note here has twelve other names;
the app fetches them once for each `contentsHash`.

### The Library's screens (R1-144; redrawn by ADR-0035, R1-264 and R1-265; `apps/learner/src/library/`)

- **Panes.** `useLibraryLayout` (`packages/ui/src/libraryLayout.ts`) is the one place that says how many panes a window
  has: one on a phone, two on an upright tablet, three on its side and on the web. One pane is `AppScreen` with `edge`
  (rows run to the screen's edges); two and three are `PaneScreen` (each pane scrolls apart, its head stays, the island
  floats over them all).
- **One pane.** Home (`LibraryPhone`): Find and Saved, the note to go on with (`leadOf`: the one left open, else today's
  on a first visit), the filter, then the parts with "2 of 118" once one is begun, else how many notes. Scrolled, the
  note folds to a Resume bar held with the filter. A part (`/library/part/5`, `PartPhone`) is its own page; past its
  name the bar takes the name and stays with the filter.
- **Two and three panes** (`LibraryPanes`, both addresses): the parts, then the open part's notes. Upright, the note to go
  on with leads over both and a row opens its note. With three, the third pane is a note, open where the doctor stopped
  (`OpenPage`): a row shows its note there, pressed again it opens. It is a look (six blocks) and sends no reading time.
  On `/library` the part and the note are `?part=` and `?note=`; on `/library/part/N` the part is the address. Without
  them it starts at the part of the note to go on with, with that note lit. Changing them replaces the address in place.
- **The filter** is All, To read or Read, with High yield and Up to 15 min (`isShortNote`) which combine with each and
  with each other. It is the URL (`?show=to-read&hy=1&short=1`), re-counts the parts, and on one pane hides those left
  with none; a filter with nothing in it says why and offers the one way back (`empty.ts`).
- **A part's list** (`part.ts`): sections head their notes; chapters with no note are one quiet run ("List them") whose
  chapters each open a chapter card with the nearest note. A row leads with the topic, the rest of the title under it
  (`titleParts`), or where she stopped, or her checks. Sections is a drawer on one pane, a card beside the parts, with
  "You're here", Today and the part switcher; `?at=12` opens at section 12. A part opens again where it was left,
  kept as a share of its section (`place.ts`) so it stands when a turn changes the rows' heights, and through a Find.
- **At the daily limit** the rows carry the time notes open again, a part has the panel over its filter, and the open
  page keeps its name and sections and never the text. Until the meter has answered, neither the list nor the open page draws.
- **Find** runs `findInLibrary` on the device over the contents, kept per subject for the run and fetched again only
  when Home's `contentsHash` moves; the states are read when the page opens. Groups of three with "Show all" when
  words reach several parts; Enter opens the first result. "Inside the notes" is the first three hits of Search
  (`POST /v1/search`, scope notes, 350 ms after the last key; offline says it needs a connection). On one pane a part's
  magnifier finds in that part, with "Search all of Harrison's" handing the words to Home (`?q=`). "See all" and
  "Ask Rx about …" hand the words to the Search results screen once it is built (src/search, next).
- Every number is the server's; the app only filters and groups what it was sent.

**The names of a subject's books (R1-274, ADR-0040; boards approved 25 Dec 2026).** Only in a subject with several.
`BookNames` (one row: two share a phone's width, three or more slide; upright on a tablet across the page) and `BookRail`
(top of the parts pane, beside the open note; three or more are rows). Under the open book's name, how much of it is read;
under another's, the minutes left of a note begun there, else "Today", else its count (`shelf.ts`).

- **Which book is open** (`place.ts`, `useLibraryPlace`): the address's `?book=<slug>`, else the one last chosen in this run
  of the app, else the one this page was already on (so it never changes by itself when today's note moves), else the
  server's. A goal switch, another subject and sign-out forget all of it, and a page left open behind the switch drops its
  address's book. A slug that answers NOT_FOUND (withdrawn, an old link) is dropped and the page opens as if none was named.
- **Addresses:** a part's links carry its book (`/library/part/5?book=williams-gynecology-4e`), as do Back, Sections,
  "Search all of …" and every way out of Find. A subject with one book has no `book` in any address.
- **The names stay** while another book loads and when it does not load ("Couldn't load Williams Gynecology"). On tablets
  and the web the panes stay too, and the notes' pane says it.
- **Find** answers from the open book, then each other book under its name with how many it holds (`FindOther`), then
  "Inside the notes", which already covers the subject. Enter opens the open book's first result, else the next book's. In
  another book a note opens in the reader (never beside the results, which belong to the open book); a part or section
  opens there, in place on tablets and the web. Another book's contents are read again after an hour.

## The Path (R1-37, `domain/path-plan.ts`, pure)

Actor: a doctor who wants to see the whole of their plan: how far along they are, what this week holds, what is coming,
and when they finish.

`PathPlanService` takes the laid plan (`LaidPlanService`), the doctor's shelf for this book's notes, and joins them in
`pathPlanFrom`. Nothing is stored: the plan is laid on every read, so a note published an hour ago is on it.

- **Weeks.** Week 1 starts the day the plan started; `week` is the one today falls in.
  - A week holds the topics whose `day` falls in it: the ones the doctor read that week (by the date they finished
    them) and the unread ones laid there from today. So a `past` week is what was read in it, `ahead` is what is
    still to read there, and `here` is both: what was read this week and what is left of it at the daily time. A
    doctor back after a gap sees a week they can do and real weeks after it, not every missed topic in this one
    (before D-46 the rail counted them as "+48 more from earlier weeks"; that line and `earlier` are gone).
  - Reading ahead pulls the weeks in: a note read early counts in the week it was read, and what follows moves up.
  - An empty week is a step only when something was owed in it: a past week at whose end the doctor was behind
    (`behindAt` on its last day) and in which nothing was read ("Nothing read"). A note published later never reaches
    back, so a week the doctor had nothing to read in does not turn into "Nothing read", and reading one note later
    does not take the line off the weeks that were missed. (A change of daily time can still move an empty week on or
    off the rail: every day is judged at today's daily time.) A week that asked nothing (the
    doctor was ahead, or had read everything) is left out, as is an empty week ahead, and this week once everything
    is read. So after the last note the rail ends at the week it was read in, and does not grow by a "Nothing read"
    line each week.
- `before`: topics read on an earlier plan (before the last switch of stage or goal). Read, counted in `topicsRead`,
  and in no week of this plan.
- A note carries the Library's standing (`standing`: `state`, `minutes`, `minutesLeft`, the three check numbers), so a
  note reads the same on Today, the Library and the Path.
- `finishBy`: the day the reading ends when what is unread is laid from today (the planner's `finishDay`: the same
  schedule the rail's weeks come from, so Rx's line and the rail agree). `line` is Rx's one sentence on it, built by the server from those numbers ("At 30 min a day you
  finish all 5 by Mon 21 Dec, 2 weeks before your first mock."; led by "You are 2 topics behind the plan." when behind;
  it closes on the first mock while that is ahead, else the exam). A gap under two weeks is said in weeks only within
  a day of a whole one (13 days is "two weeks", 11 days is "11 days"). No model writes it.
- `parts`: the path's topics by the book's part, in book order, chapters with no part last (`title: null`).
- `status` is Today's. `noTopics`: no weeks. `pathDone`: the weeks are the ones the doctor read in.

## Clients

- The opening (ADR-0034, ADR-0042; `apps/learner/app/(open)`, `src/open`, `src/start`, `src/sign-in`) is one stack of
  see-through steps over one moving scene, drawn once in the layout: stage, exam (with specialty and year), time, plan,
  save, then the code. Every step reads the public preview; the answers stay on the device until the code is right, then
  one save sends them all and the first note opens. A signed-in doctor at `/` goes to `/today`, or to the opening while
  their plan is not saved. The old setup pages (`/onboarding/...`) only redirect there.
  A full list and Change my goal have no address: on the web they add one history entry, so the browser's Back closes
  them (`src/nav/useHistoryCloses`). On the web this tab keeps her answers for an hour from the last one, and the number waiting for its
  code for the ten minutes a code works (`src/session/tabKeep.ts`, sessionStorage; R1-282), so a reload, or a phone's
  browser that drops the page while she reads the code in WhatsApp, opens the step she was on. Both go once she is
  signed in and saved, signs in to an account that has its plan, or signs out on any page. A new tab does not see them. The apps keep them in memory only.
- The pickers (`src/pickers`) are shared by the opening and Change my goal: the specialty line and its list (search and
  shelves only past eight), the exams as chips up to four and then a list by country, the year, and the month rail,
  which names the server's usual month and never works one out.
- Search is the island's fifth button (ADR-0032): after a divider, a magnifier labelled "Search", never current; it
  opens Search (which has no island) and "g" then "s" does the same on the web, at every width (a narrow browser window
  has no Search button but keeps the key, as it keeps the tabs'). On a phone Search is the
  bar's third tab (ADR-0036; `src/search/useSearchTab.tsx`): no back arrow, the field waits for a tap, the bar hides while
  the keyboard is up, and Android's Back goes to Today, or to the Library when Find opened it. While Today loads, the shapes of the whole page stand in the page's own grid at the cards' usual
  heights (premium pass SH9, `TodayLoading`): the session in ink, the week as a white card, so little
  jumps when it fills (a day off or a book with nothing published still moves, as the loader cannot know).
- Motion on Today and the Library (premium pass SH3, R1-255 part 1): a progress bar fills from where it was in 400 ms
  (never from zero: on arrival it is simply there); when today turns read while the week is on screen, today's dot
  pulses once (600 ms) and its tick comes in. With reduced motion both are the end state at once.
- Today's week card: "This week on Today" above. With every note read it keeps the seven days and offers the Library; set
  days are then seen and cleared in Me → Your weeks only (board StAll). The week marks the days before the path began
  (`week.days[].before`): no ring, a short dash, and "Your path began on Friday." under it ("begins today" on its first day, "Your new path began …" when she read
  before a goal switch laid it). The
  countdown's number is in Inter with digits of one width, its word in the display face; the streak is sent and not drawn (ADR-0036).
- `/today` is home: header with the countdown, the session card, the week card (phone stacked with a bottom
  bar; tablet and web the floating tab island below the page, two columns only when wider than tall; ADR-0013). On the
  web at every width: "Skip to content" first, then the tabs, the shortcuts g then t, l, m, s, and the focus moving to
  the page when a tab opens. The shortcuts have a switch, "Keyboard shortcuts" in Me (on by default, kept on the
  browser, also after signing out; off, no keys are read), and while they are on each island tab shows its keys in a
  tip (after half a second under a mouse, at once from the keyboard; board WebIslandKeys) and a screen reader hears
  them as the tab's description; from 600 wide the island, held at the foot of the page's scroller, and in a window under
  520 tall ending the page instead; from 1200 wide one shell 1200 wide (ADR-0017). Loading, offline, error and retry states; it reloads quietly
  each time it comes back into focus. Me is a tab and a page of its own (`/me`, "Me", below).
  From tablet width the tabs share one head (`src/nav/TabHead.tsx`): the title block starts at the page's top,
  the stage chip sits at the same height on Today and the Library, and the first card starts at the same height on
  Today and the Library, with the offline strip too, so nothing moves when the doctor changes tab. Two limits:
  a line that wraps makes that tab's head taller (Today's countdown line wraps between 600 and about 760 wide with
  the longer exam names; the chip keeps its place), and Today's failure and
  "goal needs an update" cards have no head.
  On the web the pane beside the list (`AppScreen` `aside`) is never taller than the room it has once it sticks at
  the page's top. In a window too short for the Library's preview, the preview gives way in its middle (sections,
  reviewer and Rx's line scroll by themselves, fading at the cut, a named keyboard stop) and keeps its button in
  view. With the page at its top in a window under about 610 tall, the
  preview's bottom edge sits under the island's fade until the page scrolls (design pass on PR 61, W4: left as it
  is, because a pane whose height follows the scroll trembled and lost its place across tabs).
- `/library` (boards Library*, `src/library/*`): the Library tab. Header ("Harrison's 21e · your General Medicine
  textbook · 5 notes"; on a phone "Harrison's 21e · 5 notes", one line), the Continue card, then the parts with their
  notes (mark, title, "Today · about 12 min · 6 checks", "Ch 128 · pp 1027–1040"; a read note "Read · 5 of 5 checks
  right", or "Read" when no check was answered). One column (phone, an upright tablet): a tap opens the note. Two
  columns (a tablet on its side, the web): the frame's two panes (`AppScreen` `header` and `aside`): the preview of
  the chosen note stays in view beside the list (its place in the book, time, sections as a numbered list, reviewer
  and date in India time, Rx's line when it is today's topic). In the apps the head stays and the list scrolls in its
  own column; on the web the page scrolls as one and the pane sticks. The
  pane's one button opens the note, and so does pressing the chosen row again; choosing a row is read out (a live
  title on the web, spoken in the apps). The pane opens on today's topic, else the note to continue, else the first
  unread. States: loading shapes; a strip over the last list when offline ("Offline. Showing your last list.") or when a reload
  failed ("Couldn't refresh. Showing your last list."); "Couldn't load the library" with Try again; and "Your notes are on the way"
  with "Open <subject>" (`GET /v1/library/:subject`) when the doctor's subject has none yet. The subject opened
  meanwhile is remembered for this run of the app (`useMeanwhileSubject`), so the tab returns to it, with "Back to
  your subject" under the header. State cards are at most 560 wide, centred (`STATE_PANEL_WIDTH`). It loads again on
  focus, on pull to refresh and when the network returns.
- `/path`: the Path tab's old address. It goes to Today, with Plan with Rx's query kept (ADR-0036).
- The tabs (Today, Library, a phone's Search; `AppNav`): in the apps a tab replaces the page it leaves, and any behind it,
  with no slide (`app/_layout.tsx`, `src/nav/tabMove.ts`), so tabs do not pile up behind Back; Android's Back on the Library goes to Today. On the web
  each tab is a real link, the current one `aria-current="page"`. Opening a tab adds to the browser's history, so
  Back returns to the page before; clicking a tab that is already behind the page goes back to it
  (`src/nav/useTabLink.ts`), so no tab is mounted twice, and a second Back then leaves that page as it would have
  before the visit (Today → Library → Today → Back leaves Today; a tab navigator would be the full fix). Each tab names the page in the browser ("Library · SkillRx", `usePageTitle`). A tab opened again in
  the same run of the app paints what it last showed and refreshes quietly (`src/states/lastLoad.ts`: in memory, per
  doctor, never stored; forgotten at sign-out and when a goal switch is saved). A Library part opened again paints its
  kept page at once too when the shared last meter still holds (`meter/lastMeter.ts`, `meterHolds`), because the daily
  limit is then known in the first frame, panel and chips included. When that meter has expired (a free or lastFive
  meter older than its time left) or was never read, the part holds its loading shapes until the meter answers, or for
  at most `LIMIT_HOLD_MS` (4 s), as for a first open (`holdsForLimit`): drawn early, its rows would move down by the
  limit panel's height when the answer is "limit" (RCA build 4 review, HIGH-1). The doctor's states for Find are read
  once per open, shared by every ask while a read is out; a screen coming back into focus starts a fresh read rather
  than joining one begun before the doctor left (`library/book/statesRead.ts`; RCA build 4). In the apps the offline
  strip follows a whole call, after its retries (api-client `onNetwork`, the last try's outcome), never one failed try.
  So it comes later than it did per try: about 2 s on a device with no connection (the 0.5 s and 1.5 s retry waits,
  each try failing at once), and up to the read's 30 s deadline on a link where fetch hangs (captive Wi-Fi: the first
  try waits up to 15 s, the retry fills the rest). A try that fails fast with NETWORK is not reported early: those are
  exactly the drops on a weak line that the next try recovers, the offline flash this change removed.
- Change my goal (ADR-0042 point 8; `src/switch`): Today's stage chip ("Resident ▾") and Me open a full screen over the
  page they are on, in the opening's look: the open stages as tiles (and her own, if it has closed), the opening's pickers, the daily time as four chips.
  The catalogue comes from the public preview's options. Each change asks the server's preview, and the yellow box over
  the button shows "Weeks left" and "Notes done by", the old value struck through only where it differs (the old finish
  is Today's `finishBy`), and that finished notes, cards and answers stay. While a preview loads, the last one stays,
  quieter; after a refusal the choices keep the last goal the server accepted, so the doctor can fix the one it refused.
  A new stage keeps the daily time and a specialty already named; a specialty or a year not yet given is asked for,
  never chosen. "Re-plan my path" ("Save my daily time" for a time change alone) is enabled only for a change the server
  accepted; it saves the change and the page behind reloads. ← saves nothing. The newest switch shows as "Earlier: …".
  Escape and Android's Back close an open list first. On the web a page change that
  follows a save waits until the screen's own history entry is gone (`useHistoryCloses`).
- **Me** (`/me`, R1-280, ADR-0042 point 6; `src/me/page`): one white panel over a band of the opening's moving notes, in
  one column on a phone, two on a tablet, three from 1100 wide (`meLayoutFor` in `packages/ui`). Who she is (initials,
  her name with a pencil, `PATCH /v1/me`; stage, year and specialty). Where the plan stands: "On track", "A little
  behind" (`onPace` false, the finish still before the exam), "Behind" in amber (the finish after it), "Starting soon"
  (no notes out yet), "All read", and "Date passed" once an exam date she set herself has gone by; under it the server's `line` from `GET /v1/path/plan`, and the road from today to the
  exam with the finish on it. This week: Today's seven days ticked, with how many notes were read on a day of more than
  one (`readOn` on the plan's notes; a note read before the last change of goal is in no week of this plan, so its day
  is ticked and not counted). What she kept: saved, marks, cards due today, got wrong; the last two of
  `GET /v1/learning/kept` open a list of the notes that hold them. By part: the plan's `parts`, the furthest first, and
  "See all" with a search past eight and three orders; a row opens the part in the Library (its number from the
  Library's Home, by name; a part of a subject's second book opens the Library itself). Settings with what each is set
  to; Updates to check only for an admin. The plan, the profile and the account must load; the rest may fail alone, and
  when the page cannot load the settings still stand, so she can always sign out.
- `/first-win` follows the finish the server marks `firstFinish`. It is read only: it shows the reader's answer, or
  after a reload `GET /v1/learning/topics/:slug/summary` (a topic not finished goes to Today). It stands over the
  opening's notes (ADR-0042) with her exam pinned to them and the sky at the hour she picks: sections, checks and cards,
  then "When should I call you back?": 6:30 am, 1 pm or 9 pm (to start), or any other time. Choosing app notifications asks for permission first;
  the reminder is then saved with `push` as the answer allows; a refusal shows the notifications-off state. The web
  offers no push and no browser prompt: it says reminders come by WhatsApp.
- `/notifications` (Me → Notifications, engagement.md) changes the time and channels with the same picker, or turns the reminder off; `/reminder` redirects there.
