# ADR-0018 — Rx proposes a change to a doctor's weeks; the doctor applies it

- **Status:** Accepted (Benson, 13 Dec 2026, 19:22 IST, on a decision card: "Accept both" to "Accept how Plan with Rx
  changes a doctor's plan, and allow its admin test tool?"; Decision Log D-57). The same tap allows `try_plan_with_rx`
  under ADR-0015 §5.
- **Date:** 2026-12-13
- **Deciders:** Benson (product), claude (server stream)

## Context

The planner (R1-06) laid every day at the daily time chosen in onboarding. A doctor's weeks are not like that: nights,
a posting, leave, an exam of their own. Plan with Rx (boards approved 13 Dec; missing states D-53) lets a doctor say
what is coming up and see their plan move. Three things had to be decided before any of it could write to a plan:
who changes the plan, what a changed day means for "behind", and which day a set day is.

## Decision

1. **"Your weeks" are structured settings owned by `path`** (`path.plan_settings`): days with their own minutes
   (0 is a day off), and what to read first. No free text is stored.
2. **Rx only proposes.** The model turns the doctor's words into a proposed setting and nothing else: its reply has no
   free-text field, every value is checked by the server, and every sentence the doctor reads about their plan is
   built by the server from the planner's own numbers.
3. **The doctor applies.** Nothing changes until the doctor taps Apply on a preview the server computed with the
   planner. A change can be undone, and each row cleared, by the doctor, in the product. A write names the version
   of the settings it was shown; one shown an older version is refused, so a proposal never lands on a plan that
   has changed under it (another device, a new daily time, a switch of goal).
4. **A set day is the bar for that day.** A day set shorter, longer or off is a reading day of its own size: the
   plan is laid by it, and the count of topics behind judges that day by what Today showed on it. So a doctor who
   does what Today asks is never behind, on a set day as on any other. A planned day off does not end the streak
   (D-53); reading or recall on it counts.
5. **Today belongs to the server.** A day can be written from tomorrow on only; when its date comes it is today's
   size. A day gone by is never rewritten, whatever is applied, undone or bought later. A body that names today or
   a day gone by is not refused: those dates are left as they are and named back, so Undo always goes through.
6. **A set day is a reading day**: it turns when the plan's day turns (`DAY_START_HOUR`, 4 am in the doctor's zone,
   D-56), not at midnight.
7. **Free reading.** A doctor who is not entitled may lower a day or set it off freely, and raise one to at most the
   larger of the free daily minutes and their daily time. The server decides (hard rule 7); the preview says what
   needs a subscription and the write refuses it. When an entitlement lapses, a day set above the limit is laid at
   the limit and the setting is kept, so a renewal brings it back. A longer day is fixed when Today first lays it
   (rule 5): at the limit if the doctor is not entitled then, at its set minutes if they are, whatever is bought or
   lapses later that day. A longer day gone by that no screen laid is judged as an ordinary day.
8. **The admin test tool** `try_plan_with_rx` is an ADR-0015 tool: marked `spends`, neither listed nor callable while
   connector writes are off, and it uses the admin's own daily count of plan readings.

## Consequences

- Canon 07's "planned minutes always equal the daily time chosen in onboarding" becomes "…unless the doctor set that
  day".
- The planner takes the minutes of each day and the history of "read first" as inputs (R1-47); it knows nothing of
  entitlement or the exam.
- Days gone by are kept in the settings for as long as the plan in force and the streak look back, and the daily
  time is kept as it was before each change of it, so a past day is judged at the minutes it had.
- A switch of stage or goal keeps the set days (up to the new exam date) and drops what was first.
- Reading the doctor's words costs a model call, so it has its own daily cap per doctor and does not use the day's
  Ask Rx answers.

## Alternatives considered

- **Rx changes the plan itself.** Fewer taps, but a misheard sentence moves a doctor's weeks, and no one could say
  which number came from where.
- **A set day counts against the daily time.** A doctor on nights would be "behind" for doing what they planned; the
  count would stop meaning what Today asked.
- **A set day is a calendar date.** Reading at 1 am would belong to a different day for the plan than for the meter
  and recall.
