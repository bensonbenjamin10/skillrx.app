# ADR-0030 — Rx writes the nudge's line; the server writes every fact in it

- **Status:** Accepted (Benson, 17 Dec 2026, 21:07 IST: lean engagement plan approved on its card, "Approve", which
  names this rule and asks for this ADR; built as R1-214)
- **Date:** 2026-12-19
- **Deciders:** Benson (product), claude (main build)

## Context

The lean engagement plan (17 Dec, approved) says Rx's AI writes the one line of the daily reminder and of the
comeback push from the doctor's own facts, that the server fills every number and title, that a checker refuses
anything not in her data and any guilt phrase, and that the fixed words go out otherwise. ADR-0018 kept the model out
of Plan with Rx's sentences: every sentence a doctor reads about her plan is built by the server. A nudge line is a
sentence she reads, so the boundary needs its own record.

Two facts shape the design. The reminders cluster: most doctors in India pick 9 pm, and one tick sends up to 3000
inside a 45-second budget (ADR-0006), so a model call per doctor cannot sit in the tick. And a doctor's name, topic
and numbers are hers: nothing about her needs to reach the vendor for a friendly sentence.

## Decision

1. **The model writes templates, not lines.** For each kind of day (a *shape*: reminder or comeback; whether she has
   a name, a topic, cards to recall, a streak of 2 days or more; never their values; 24 shapes in all) the model
   writes up to 8 one-line templates with slots (`{name}`, `{topic}`, `{time}`, `{cards}`, `{streak}`), once a UTC
   day per process, through the ai context's `AiService` (`nudge.line.reminder` / `nudge.line.comeback`, logged as
   `AI_CALL`). The model never sees a doctor. This departs from the plan's words ("writes one line from her facts"):
   the facts still come from her day, but the server places them, so nothing about her goes to the vendor.
2. **The server writes every fact.** Each slot is filled with a whole phrase from her real Today ("Diabetic
   ketoacidosis", "14 min", "6 cards", "9-day streak", "Dr Asha"). The model writes no number, name or title, and no
   unit word around a slot (the phrase carries its own).
3. **A checker keeps only plain, kind words** (`domain/line.ts` `checkTemplate`): an allowlist. Every word of a
   template must be on a short list of calm, everyday words (`WORDS`); anything else (blame, hurry, fear, exams,
   ranks, scores, claims about her plan or her time away) is refused because it is not on the list, not because a
   list of bad words names it. Also: only the shape's slots, each exactly once, every fact of her day named (topic
   and time, cards), no singular verb after `{cards}`, plain letters and punctuation only (no digits, "!", "?",
   emoji, links or other scripts), at most 110 characters. A filled line longer than 160, or a push body (with a
   win in front) longer than 178, is not sent.
4. **Writing never sits in the tick.** Each tick starts the day's writing in the background (`RxLines.warm`) and
   never waits for it; the send only reads templates already written. A shape not written yet, a failed ask (20 s
   limit) or one that kept nothing gives the fixed words, and that shape is asked again after 30 minutes.
5. **It starts in shadow.** `NUDGE_AI_LINES`: `shadow` (the default) writes, checks and logs every template with its
   words and id (`NUDGE_LINE_TEMPLATE`, `NUDGE_LINES_WRITTEN`) but sends the fixed words; `on` sends the lines; `off`
   asks nothing. Benson reads a day's templates in the logs before it is turned on. Each sent push logs the id of the
   template it came from (`line`), or `fixed`.
6. **The fixed words are the fallback, always,** as before R1-214: no key, the switch off or in shadow, nothing
   written yet, nothing kept, or a line too long.
7. **What the line covers.** The reminder push body and the comeback push body only. A win stays the server's own
   words (in front of the line, or alone); a streak win in front means the line leaves the streak out. WhatsApp keeps
   the approved template, whose words the line never changes.

## Consequences

- The 9 pm cluster costs about 24 model calls a day per process, not thousands, and the tick never waits on them.
- Every number, name and title a doctor reads is still the server's (hard rule 7, ADR-0018's spirit kept).
- Lines vary by day and doctor (one template per doctor per day), so the reminder does not read the same every day.
- The allowlist makes the voice narrow on purpose; a new word is a one-line change reviewed like code.
- The first tick of a day after a restart sends fixed words until that day's templates are written.
- A new kind of fact means a new slot and a checker rule, in one place.

## Alternatives considered

- **One model call per doctor at send time:** too slow for the 9 pm cluster, sends her facts to the vendor, and a
  bad line can only be caught after it is written for her.
- **Precomputing each doctor's line an hour before:** the same vendor exposure and cost, and a job to schedule.
- **No AI line (fixed words only):** the plan asked for Rx's voice; the fixed words stay as the fallback.
