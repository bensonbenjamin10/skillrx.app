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
   a name, a topic, cards to recall, a streak of 2 days or more; never their values) the model writes a few one-line
   templates with slots (`{name}`, `{topic}`, `{time}`, `{cards}`, `{streak}`), once a reading day per process,
   through the ai context's `AiService` (`nudge.line.reminder` / `nudge.line.comeback`, logged as `AI_CALL`). The
   model never sees a doctor.
2. **The server writes every fact.** Each slot is filled with a whole phrase from her real Today ("Diabetic
   ketoacidosis", "14 min", "6 cards", "9-day streak", "Dr Asha"). The model writes no number, name or title.
3. **A checker refuses before anything is used** (`domain/line.ts` `checkTemplate`): only the shape's slots, each at
   most once, every fact of her day named (topic and time, cards); no digits, no "!" or "?", no emoji, links or other
   scripts; no words that blame, rush or frighten, and none about exams, ranks, scores or the plan; at most 110
   characters. A filled line longer than 160 is not sent.
4. **The fixed words are the fallback, always.** No key, the switch off (`NUDGE_AI_LINES=false`), a failed or slow
   ask (8 s), or nothing kept: the fixed reminder and comeback words go out, as before R1-214. A failed shape is asked
   again after 10 minutes, not per doctor.
5. **What the line covers.** The reminder push body and the comeback push body only. A win stays the server's own
   words (in front of the line, or alone). WhatsApp keeps the approved template, whose words the line never changes.

## Consequences

- The 9 pm cluster costs a handful of model calls a day, not thousands; the tick waits for a shape at most once.
- Every number, name and title a doctor reads is still the server's (hard rule 7, ADR-0018's spirit kept).
- Lines vary by day and doctor (one template per doctor per day), so the reminder does not read the same every day.
- A new kind of fact means a new slot and a checker rule, in one place.

## Alternatives considered

- **One model call per doctor at send time:** too slow for the 9 pm cluster, sends her facts to the vendor, and a
  bad line can only be caught after it is written for her.
- **Precomputing each doctor's line an hour before:** the same vendor exposure and cost, and a job to schedule.
- **No AI line (fixed words only):** the plan asked for Rx's voice; the fixed words stay as the fallback.
